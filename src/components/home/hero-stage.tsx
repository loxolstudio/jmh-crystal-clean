import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

/**
 * The hero stage: panes of refractive glass floating in midnight light, with beads of pure
 * water drifting past. The panes lean toward the pointer, a sideways drag spins them, and a
 * tap scatters the water. Pauses when scrolled out of view.
 */

// Feel, as named constants.
const TILT_FOLLOW = 3.2; // how quickly the panes lean toward the pointer
const DRAG_SPIN = 0.012; // radians per second added per dragged pixel
const SPIN_DRAG = 2.2; // how quickly a spin dies away
const SPIN_RETURN = 0.55; // how quickly the panes settle back square
const DROP_COUNT = 48;
const REPEL_RADIUS = 1.15;
const REPEL_FORCE = 7;
const BURST_RADIUS = 2.6;
const BURST_FORCE = 4.5;
const CAMERA_Z = 9;

type StageInput = {
  /** Pointer in the stage, -1..1 on both axes, y up. */
  x: number;
  y: number;
  /** Eased copies the scene draws from. */
  sx: number;
  sy: number;
  near: boolean;
  yaw: number;
  yawVel: number;
  bursts: { x: number; y: number }[];
};

type PaneSpec = {
  /** Position as a fraction of the half-view (x, y) plus depth, for wide and tall screens. */
  wide: [number, number, number];
  tall: [number, number, number];
  size: [number, number];
  turn: number;
  lean: number;
  phase: number;
};

const PANES: PaneSpec[] = [
  { wide: [0.46, 0.04, 0.4], tall: [0.08, 0.44, 0.4], size: [1.9, 2.7], turn: -0.36, lean: 0.04, phase: 0 },
  { wide: [0.84, 0.4, -0.9], tall: [0.66, 0.74, -0.9], size: [1.35, 1.95], turn: 0.32, lean: -0.06, phase: 1.7 },
  { wide: [0.16, -0.36, -1.5], tall: [-0.64, 0.66, -1.5], size: [1.25, 1.75], turn: 0.5, lean: 0.07, phase: 3.1 },
  { wide: [0.8, -0.52, 0.9], tall: [0.62, 0.14, 0.9], size: [0.95, 1.35], turn: -0.18, lean: -0.03, phase: 4.4 },
  { wide: [0.1, 0.58, -2.3], tall: [-0.52, 0.16, -2.3], size: [1.05, 1.5], turn: -0.52, lean: 0.05, phase: 5.6 },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BACKDROP_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Midnight with two slow pools of light, a few soft shafts and a glow that follows the pointer.
const BACKDROP_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform vec3 uBase;
uniform vec3 uAqua;
uniform vec3 uBlue;

void main() {
  vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
  float t = uTime;
  vec2 c1 = vec2(0.2 * uAspect + 0.06 * sin(t * 0.21), 0.14 + 0.05 * cos(t * 0.17));
  vec2 c2 = vec2(-0.22 * uAspect + 0.05 * cos(t * 0.13), -0.2 + 0.06 * sin(t * 0.19));
  float pool1 = exp(-dot(p - c1, p - c1) * 5.5);
  float pool2 = exp(-dot(p - c2, p - c2) * 4.0);

  float d = p.x * 0.86 + p.y * 0.5;
  float shafts = exp(-pow((d - 0.18 - 0.03 * sin(t * 0.3)) * 9.0, 2.0));
  shafts += 0.6 * exp(-pow((d + 0.12 + 0.02 * cos(t * 0.23)) * 14.0, 2.0));
  shafts += 0.4 * exp(-pow((d - 0.42) * 18.0, 2.0));
  shafts *= smoothstep(-0.6, 0.5, p.y);

  vec2 pointer = vec2(uPointer.x * 0.5 * uAspect, uPointer.y * 0.5);
  float glow = exp(-dot(p - pointer, p - pointer) * 9.0);

  vec3 col = uBase
    + uAqua * (pool1 * 0.42 + shafts * 0.17 + glow * 0.22)
    + uBlue * (pool2 * 0.55 + pool1 * 0.2);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

type Drop = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
};

function Scene({
  input,
  reduced,
  onReady,
}: {
  input: StageInput;
  reduced: boolean;
  onReady: () => void;
}) {
  const panes = useRef<(THREE.Group | null)[]>([]);
  const backdrop = useRef<THREE.Mesh>(null);
  const drops = useRef<THREE.InstancedMesh>(null);
  const ready = useRef(false);
  const random = useMemo(() => seeded(20261230), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dropState = useRef<Drop[] | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uPointer: { value: new THREE.Vector2() },
      uBase: { value: new THREE.Color("#070D19") },
      uAqua: { value: new THREE.Color("#06B6D4") },
      uBlue: { value: new THREE.Color("#1D4ED8") },
    }),
    [],
  );

  // The one stepper: input easing, panes, water, backdrop, in that order.
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = reduced ? 0 : state.clock.elapsedTime;
    const { width, height } = state.viewport;
    const halfW = width / 2;
    const halfH = height / 2;
    const wide = width > height;
    const scroll = clamp(window.scrollY / Math.max(1, window.innerHeight), 0, 1);

    const follow = 1 - Math.exp(-TILT_FOLLOW * delta);
    input.sx += (input.x - input.sx) * follow;
    input.sy += (input.y - input.sy) * follow;
    input.yaw += input.yawVel * delta;
    input.yawVel *= Math.exp(-SPIN_DRAG * delta);
    input.yaw *= Math.exp(-SPIN_RETURN * delta);

    const paneScale = wide ? clamp(width / 9.5, 0.7, 1.2) : clamp(width / 3.4, 0.6, 1);
    PANES.forEach((spec, index) => {
      const pane = panes.current[index];
      if (!pane) return;
      const [nx, ny, z] = wide ? spec.wide : spec.tall;
      const depth = (z + 3) / 4; // nearer panes move more
      pane.position.set(
        nx * halfW * (1 + scroll * 0.25) + input.sx * 0.22 * depth,
        ny * halfH + Math.sin(t * 0.5 + spec.phase) * 0.09 + input.sy * 0.14 * depth + scroll * (0.6 + depth),
        z,
      );
      pane.rotation.set(
        -input.sy * 0.22 + Math.sin(t * 0.37 + spec.phase) * 0.05,
        spec.turn + input.sx * 0.34 + input.yaw * (1 + index * 0.18) + scroll * 0.7,
        spec.lean + Math.cos(t * 0.29 + spec.phase) * 0.025,
      );
      pane.scale.setScalar(paneScale);
    });

    const mesh = drops.current;
    if (mesh) {
      if (!dropState.current) {
        dropState.current = Array.from({ length: DROP_COUNT }, () => {
          const size = 0.035 + random() * random() * 0.1;
          return {
            x: (random() * 2 - 1) * halfW,
            y: (random() * 2 - 1) * halfH,
            z: 1.2 + random() * 2,
            vx: 0,
            vy: 0,
            size,
            phase: random() * Math.PI * 2,
            speed: 0.16 + size * 4.5 + random() * 0.15,
          };
        });
      }
      const bursts = input.bursts.splice(0);
      dropState.current.forEach((drop, index) => {
        const reach = (CAMERA_Z - drop.z) / CAMERA_Z; // the view narrows toward the camera
        if (!reduced) {
          const sway = Math.sin(t * 0.6 + drop.phase) * 0.05;
          drop.vx += (sway - drop.vx) * Math.min(1, delta * 2);
          drop.vy += (-drop.speed - drop.vy) * Math.min(1, delta * 1.4);
          if (input.near) {
            const dx = drop.x - input.sx * halfW * reach;
            const dy = drop.y - input.sy * halfH * reach;
            const dist = Math.hypot(dx, dy);
            if (dist < REPEL_RADIUS && dist > 0.0001) {
              const push = (1 - dist / REPEL_RADIUS) * REPEL_FORCE * delta;
              drop.vx += (dx / dist) * push;
              drop.vy += (dy / dist) * push;
            }
          }
          for (const burst of bursts) {
            const dx = drop.x - burst.x * halfW * reach;
            const dy = drop.y - burst.y * halfH * reach;
            const dist = Math.hypot(dx, dy);
            if (dist < BURST_RADIUS) {
              const push = (1 - dist / BURST_RADIUS) * BURST_FORCE;
              drop.vx += (dx / (dist + 0.05)) * push;
              drop.vy += (dy / (dist + 0.05)) * push + push * 0.4;
            }
          }
          drop.x += drop.vx * delta;
          drop.y += drop.vy * delta;
          const edgeX = halfW * reach + 0.4;
          const edgeY = halfH * reach + 0.4;
          if (drop.y < -edgeY) {
            drop.y = edgeY;
            drop.x = (random() * 2 - 1) * halfW * reach;
            drop.vx = 0;
            drop.vy = -drop.speed;
          } else if (drop.y > edgeY + 1) {
            drop.y = edgeY;
          }
          if (drop.x > edgeX) drop.x = -edgeX;
          else if (drop.x < -edgeX) drop.x = edgeX;
        }
        const stretch = 1 + Math.min(0.9, Math.abs(drop.vy) * 0.55);
        dummy.position.set(drop.x, drop.y, drop.z);
        dummy.scale.set(drop.size, drop.size * stretch, drop.size);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    const plane = backdrop.current;
    if (plane) {
      // Fill the view at the backdrop's depth, with a margin for the glass to bend.
      const distance = CAMERA_Z - plane.position.z;
      const planeH = (height / CAMERA_Z) * distance * 1.25;
      const planeW = (width / CAMERA_Z) * distance * 1.25;
      plane.scale.set(planeW, planeH, 1);
      uniforms.uAspect.value = planeW / planeH;
      uniforms.uTime.value = t;
      uniforms.uPointer.value.set(input.sx / 1.25, input.sy / 1.25);
    }

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <>
      <color attach="background" args={["#070D19"]} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={5} color="#22d3ee" position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#3b82f6" position={[7, -1, 3]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={6} color="#e0f7ff" position={[2, 2, 8]} scale={3} />
        <Lightformer form="rect" intensity={1.2} color="#0b1b3a" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[14, 14, 1]} />
      </Environment>
      <directionalLight position={[4, 6, 6]} intensity={1.4} color="#e6fbff" />

      <mesh ref={backdrop} position={[0, 0, -10]}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={BACKDROP_VERT}
          fragmentShader={BACKDROP_FRAG}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {PANES.map((spec, index) => {
        const [w, h] = spec.size;
        const bar = 0.045;
        return (
          <group
            key={spec.phase}
            ref={(node) => {
              panes.current[index] = node;
            }}
          >
            <RoundedBox args={[w, h, 0.1]} radius={0.04} smoothness={3}>
              <meshPhysicalMaterial
                transmission={1}
                thickness={0.55}
                roughness={0.04}
                ior={1.5}
                dispersion={5}
                clearcoat={1}
                clearcoatRoughness={0.05}
                attenuationColor="#8eeaf8"
                attenuationDistance={2.2}
                envMapIntensity={1.15}
                color="#ffffff"
              />
            </RoundedBox>
            {/* Slim frame: opaque, so a pane behind another still reads as a window. */}
            {(
              [
                [0, h / 2 + bar / 2, w + bar * 2, bar],
                [0, -h / 2 - bar / 2, w + bar * 2, bar],
                [-w / 2 - bar / 2, 0, bar, h],
                [w / 2 + bar / 2, 0, bar, h],
              ] as const
            ).map(([x, y, bw, bh]) => (
              <mesh key={`${x}-${y}`} position={[x, y, 0]}>
                <boxGeometry args={[bw, bh, 0.14]} />
                <meshStandardMaterial color="#d9f2fb" metalness={0.9} roughness={0.22} envMapIntensity={1.3} />
              </mesh>
            ))}
          </group>
        );
      })}

      <instancedMesh ref={drops} args={[undefined, undefined, DROP_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          transmission={1}
          thickness={1.4}
          roughness={0}
          ior={1.33}
          clearcoat={1}
          envMapIntensity={1.6}
          attenuationColor="#bff3fb"
          attenuationDistance={3}
          color="#ffffff"
        />
      </instancedMesh>
    </>
  );
}

/** Without WebGL the canvas fails quietly and the CSS gradient underneath stays. */
class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroStage() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const input = useMemo<StageInput>(
    () => ({ x: 0.3, y: 0.1, sx: 0, sy: 0, near: false, yaw: 0, yawVel: 0, bursts: [] }),
    [],
  );

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let press: { x: number; y: number; lastX: number; time: number; moved: number } | null = null;

    const locate = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      return { x, y, inside: Math.abs(x) <= 1.05 && Math.abs(y) <= 1.05 };
    };

    const onMove = (event: PointerEvent) => {
      const point = locate(event);
      input.near = point.inside;
      if (!point.inside) return;
      input.x = point.x;
      input.y = point.y;
      if (press) {
        const dx = event.clientX - press.lastX;
        press.lastX = event.clientX;
        press.moved += Math.abs(dx) + Math.abs(event.clientY - press.y);
        input.yawVel += dx * DRAG_SPIN;
      }
    };
    const onDown = (event: PointerEvent) => {
      const point = locate(event);
      if (!point.inside) return;
      if (event.target instanceof Element && event.target.closest("a, button, input")) return;
      input.near = true;
      input.x = point.x;
      input.y = point.y;
      press = { x: event.clientX, y: event.clientY, lastX: event.clientX, time: performance.now(), moved: 0 };
    };
    const onUp = (event: PointerEvent) => {
      if (press && press.moved < 10 && performance.now() - press.time < 400) {
        const point = locate(event);
        input.bursts.push({ x: point.x, y: point.y });
      }
      press = null;
      if (event.pointerType !== "mouse") input.near = false;
    };
    const onCancel = () => {
      press = null;
      input.near = false;
    };

    const observer = new IntersectionObserver((entries) => {
      setVisible(entries[0]?.isIntersecting ?? true);
    });
    observer.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, [input]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      data-scene-ready={ready ? "true" : undefined}
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
    >
      <StageBoundary>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={reduced ? "demand" : visible ? "always" : "never"}
          camera={{ fov: 35, position: [0, 0, CAMERA_Z], near: 0.5, far: 40 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.transmissionResolutionScale = 0.6;
          }}
          style={{ touchAction: "pan-y" }}
        >
          <Scene input={input} reduced={reduced} onReady={() => setReady(true)} />
        </Canvas>
      </StageBoundary>
    </div>
  );
}
