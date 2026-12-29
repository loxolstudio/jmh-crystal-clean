import { ChevronsLeftRight } from "lucide-react";
import { useState } from "react";

type BeforeAfterProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
};

/** Drag anywhere on the photo (or use the arrow keys) to slide between before and after. */
export function BeforeAfter({ beforeSrc, afterSrc, beforeAlt, afterAlt }: BeforeAfterProps) {
  const [split, setSplit] = useState(48);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-midnight select-none has-focus-visible:ring-3 has-focus-visible:ring-aqua sm:aspect-[3/2]">
      <img
        src={afterSrc}
        alt={afterAlt}
        width={1536}
        height={1024}
        loading="lazy"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <img
        src={beforeSrc}
        alt={beforeAlt}
        width={1536}
        height={1024}
        loading="lazy"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <p className="tech glass-dark absolute top-4 left-4 rounded-full bg-midnight/60 px-3 py-1.5 text-midnight-foreground">
        Before
      </p>
      <p className="tech absolute top-4 right-4 rounded-full bg-aqua px-3 py-1.5 text-aqua-foreground">After</p>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-midnight-foreground shadow-[0_0_24px_2px_var(--aqua)]"
        style={{ left: `${split}%` }}
      >
        <span className="absolute top-1/2 left-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-midnight-foreground/60 bg-midnight/70 text-midnight-foreground shadow-(--shadow-float) backdrop-blur-md">
          <ChevronsLeftRight className="size-6" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={split}
        onChange={(event) => setSplit(Number(event.target.value))}
        aria-label="Slide between the before and after photo"
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
