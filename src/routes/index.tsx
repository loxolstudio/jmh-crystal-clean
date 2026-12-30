import { ArrowUpRight, Check, MapPin, Sparkles } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

import { CallButton, FacebookIcon, LogoMark, WhatsAppButton } from "@/components/home/brand";
import { Hero, SiteHeader } from "@/components/home/hero";
import { Reveal } from "@/components/home/reveal";
import { areas, business, promises, review, services } from "@/lib/business";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />

        <section id="services" className="scroll-mt-20 bg-background px-5 py-24 sm:py-32 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <p className="tech text-aqua-deep">A clearer kind of clean</p>
              <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
                <h2 className="display max-w-3xl text-4xl sm:text-6xl">
                  The details make all the difference.
                </h2>
                <p className="max-w-xl leading-relaxed text-muted-foreground lg:justify-self-end">
                  From glass and frames to gutters and solar panels, JMH Crystal Clean brings a
                  careful, pure-water finish to homes and businesses.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <Reveal key={service.id}>
                  <article className="glass-light h-full rounded-3xl p-6 sm:p-7">
                    <p className="tech text-aqua-deep">
                      0{index + 1} / {service.short}
                    </p>
                    <h3 className="mt-8 font-display text-xl font-bold tracking-tight">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {service.text}
                    </p>
                  </article>
                </Reveal>
              ))}
              <Reveal>
                <article className="flex h-full flex-col justify-between rounded-3xl bg-midnight p-6 text-midnight-foreground sm:p-7">
                  <Sparkles className="size-6 text-aqua" aria-hidden="true" />
                  <div className="mt-8">
                    <p className="tech text-midnight-muted">Made to fit your home</p>
                    <h3 className="mt-3 font-display text-xl font-bold tracking-tight">
                      One-off or regular cleans.
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-midnight-muted">
                      Domestic and commercial service, with a free, no-obligation quote.
                    </p>
                  </div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="difference" className="scroll-mt-20 bg-[#edf4f7] px-5 py-24 sm:py-32 lg:px-10">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <Reveal>
              <p className="tech text-aqua-deep">Good work. Good people.</p>
              <h2 className="display mt-5 max-w-2xl text-4xl sm:text-6xl">
                Local care, from first hello to final rinse.
              </h2>
              <div className="mt-9 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                {promises.map((promise) => (
                  <div key={promise.title} className="flex gap-3">
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-aqua/15 text-aqua-deep">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{promise.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {promise.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <figure className="glass-light rounded-3xl p-7 sm:p-10">
                <p className="tech text-aqua-deep">A customer’s words</p>
                <blockquote className="mt-6 font-display text-2xl leading-snug tracking-tight sm:text-3xl">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 text-sm font-semibold">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-midnight text-midnight-foreground">
                    {review.author[0]}
                  </span>
                  {review.author}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        <section
          id="community"
          className="scroll-mt-20 bg-midnight px-5 py-24 text-midnight-foreground sm:py-32 lg:px-10"
        >
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <Reveal>
              <p className="tech text-aqua">JMH Gives Back</p>
              <h2 className="display mt-5 max-w-3xl text-4xl sm:text-6xl">
                A little care goes a long way.
              </h2>
              <p className="mt-6 max-w-2xl leading-relaxed text-midnight-muted">
                Proudly local to Pelsall, this free community clean initiative supports elderly
                neighbours and local heroes.
              </p>
            </Reveal>
            <Reveal className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <WhatsAppButton size="md">Ask about a free quote</WhatsAppButton>
              <a
                href={business.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-midnight-foreground/30 px-5 text-sm font-semibold transition-colors hover:bg-midnight-foreground hover:text-midnight"
              >
                <FacebookIcon className="size-4" />
                Find us on Facebook
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
        </section>

        <section id="areas" className="scroll-mt-20 bg-background px-5 py-24 sm:py-32 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="flex items-center gap-2 text-aqua-deep">
                <MapPin className="size-4" aria-hidden="true" />
                <p className="tech">Based in {business.base}</p>
              </div>
              <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end">
                <h2 className="display max-w-3xl text-4xl sm:text-6xl">
                  Your local patch, covered.
                </h2>
                <p className="max-w-xl leading-relaxed text-muted-foreground lg:justify-self-end">
                  Serving Pelsall, Walsall, Cannock and surrounding West Midlands areas.
                </p>
              </div>
            </Reveal>
            <div className="mt-10 flex flex-wrap gap-3">
              {areas.map((area) => (
                <span
                  key={area.name}
                  className="glass-light rounded-full px-5 py-3 text-sm font-medium"
                >
                  {area.name}
                  {area.note && (
                    <span className="ml-2 tech text-aqua-deep">{area.note.split(" · ")[0]}</span>
                  )}
                </span>
              ))}
            </div>
            <Reveal className="mt-14 flex flex-col gap-5 rounded-3xl bg-[#e7f2f5] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="tech text-aqua-deep">Want a clearer view?</p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">
                  Get your free, no-obligation quote.
                </h3>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton size="md">Message on WhatsApp</WhatsAppButton>
                <CallButton size="md" tone="onLight">
                  Call {business.mobileDisplay}
                </CallButton>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="bg-midnight px-5 pt-8 pb-24 text-midnight-foreground lg:px-10 md:py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <a href="#top" className="flex items-center gap-3 font-display font-bold">
            <LogoMark className="size-8" />
            {business.name}
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-midnight-muted">
            <a
              className="transition-colors hover:text-midnight-foreground"
              href={business.mobileTel}
            >
              {business.mobileDisplay}
            </a>
            <a
              className="transition-colors hover:text-midnight-foreground"
              href={`mailto:${business.email}`}
            >
              {business.email}
            </a>
            <a
              className="inline-flex items-center gap-1 transition-colors hover:text-midnight-foreground"
              href={business.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="tech text-midnight-muted">Pelsall · {business.postcode}</p>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-midnight-line bg-midnight/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <WhatsAppButton size="md">Free quote</WhatsAppButton>
        <CallButton size="md">Call us</CallButton>
      </div>
    </>
  );
}
