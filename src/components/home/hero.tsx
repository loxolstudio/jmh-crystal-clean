import { ClientOnly } from "@tanstack/react-router";
import { Pointer } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

import { CallButton, LogoMark, WhatsAppButton } from "./brand";

const HeroStage = lazy(() => import("./hero-stage"));

const nav = [
  { href: "#services", label: "Services" },
  { href: "#difference", label: "Why JMH" },
  { href: "#community", label: "Community" },
  { href: "#areas", label: "Areas" },
] as const;

export function SiteHeader() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 text-midnight-foreground lg:px-6 lg:pt-4">
      <div
        className={cn(
          "mx-auto flex h-14 max-w-[96rem] items-center justify-between gap-3 rounded-full border px-3 pl-4 transition-[background-color,border-color,backdrop-filter] duration-500 lg:h-16 lg:px-4 lg:pl-6",
          solid
            ? "border-midnight-line bg-midnight/75 backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5"
          aria-label={`${business.name} home`}
        >
          <LogoMark className="size-8 shrink-0" />
          <span className="truncate font-display text-[1.05rem] font-bold tracking-tight lg:text-lg">
            {business.name}
          </span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-midnight-muted transition-colors hover:text-midnight-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-4">
          <a
            href={business.mobileTel}
            className="tech rounded-full px-2 py-2 text-[0.75rem] tracking-[0.08em] transition-colors hover:text-aqua"
          >
            {business.mobileDisplay}
          </a>
          <WhatsAppButton size="sm" className="hidden md:inline-flex">
            Free quote
          </WhatsAppButton>
        </div>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex h-svh min-h-[40rem] touch-pan-y flex-col justify-end overflow-hidden bg-midnight text-midnight-foreground select-none lg:justify-center"
    >
      <div className="absolute inset-0 -z-10">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ backgroundImage: "var(--gradient-hero-fallback)" }}
        />
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <HeroStage />
          </Suspense>
        </ClientOnly>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{ backgroundImage: "var(--gradient-hero-scrim)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{ backgroundImage: "var(--gradient-hero-scrim-wide)" }}
        />
      </div>

      <div className="mx-auto w-full max-w-[96rem] px-5 pb-9 lg:px-10 lg:pt-16 lg:pb-0">
        <p className="tech fade-up glass-dark inline-flex items-center gap-2.5 rounded-full px-3.5 py-2">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-aqua shadow-[0_0_10px_2px_var(--aqua)]"
          />
          Pelsall · Walsall · {business.postcode}
        </p>
        <h1
          className="display fade-up mt-5 text-[clamp(2.75rem,12.4vw,5.5rem)] lg:mt-7 lg:max-w-[62%] lg:text-[clamp(5rem,7.6vw,9rem)]"
          style={{ animationDelay: "120ms" }}
        >
          Glass so clear <br className="hidden lg:block" />
          it <span className="text-aqua-gradient">disappears.</span>
        </h1>
        <p
          className="fade-up mt-5 max-w-md leading-relaxed text-midnight-muted sm:text-lg lg:mt-8 lg:max-w-lg"
          style={{ animationDelay: "240ms" }}
        >
          Pure-water window, gutter and solar panel cleaning across Pelsall, Walsall and Cannock.
          Punctual, friendly and fairly priced.
        </p>
        <div
          className="fade-up mt-7 flex flex-col gap-3 sm:flex-row lg:mt-10"
          style={{ animationDelay: "360ms" }}
        >
          <WhatsAppButton data-hero-cta />
          <CallButton />
        </div>
      </div>

      <p className="tech glass-dark pointer-events-none absolute top-22 right-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-midnight-muted lg:top-auto lg:right-10 lg:bottom-10">
        <Pointer className="size-3.5 text-aqua" aria-hidden="true" />
        <span className="fine:hidden">Swipe the glass · tap for rain</span>
        <span className="hidden fine:inline">Drag the glass · click for rain</span>
      </p>
    </section>
  );
}
