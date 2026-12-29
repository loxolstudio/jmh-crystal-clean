import type { ComponentProps, ReactNode } from "react";
import { Phone } from "lucide-react";

import { business, quoteMessage, whatsappLink } from "@/lib/business";
import { cn } from "@/lib/utils";

/** A window pane holding one drop of pure water. Also the favicon. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-9", className)}>
      <rect x="9" y="5" width="46" height="54" rx="9" fill="none" strokeWidth="3.5" className="stroke-current opacity-90" />
      <path
        d="M32 17c7.6 8.700 11.500 14.900 11.500 19.500a11.500 11.500 0 0 1-23 0C20.500 31.900 24.400 25.700 32 17z"
        className="fill-aqua"
      />
      <path d="M26.500 37.500a5.500 5.500 0 0 0 4.300 5.200" fill="none" strokeWidth="2.400" strokeLinecap="round" className="stroke-midnight-foreground" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.021 10.125 11.927v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.931-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.099 24 12.073z" />
    </svg>
  );
}

const ctaBase =
  "inline-flex items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap transition duration-200 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-aqua active:scale-[0.98]";

const sizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5 text-sm",
  lg: "h-14 px-7 text-base",
} as const;

type CtaProps = Omit<ComponentProps<"a">, "href" | "children"> & {
  size?: keyof typeof sizes;
  children?: ReactNode;
  /** The message WhatsApp opens with. */
  message?: string;
};

/** Emerald is reserved for this button. */
export function WhatsAppButton({ size = "lg", className, children, message = quoteMessage, ...props }: CtaProps) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        ctaBase,
        sizes[size],
        "bg-whatsapp text-whatsapp-foreground shadow-(--shadow-whatsapp) hover:brightness-110",
        className,
      )}
      {...props}
    >
      <WhatsAppIcon />
      {children ?? "Free quote on WhatsApp"}
    </a>
  );
}

const callTones = {
  onDark:
    "border border-midnight-foreground/30 text-midnight-foreground hover:border-midnight-foreground hover:bg-midnight-foreground hover:text-midnight",
  onLight: "border border-foreground/25 text-foreground hover:bg-foreground hover:text-background",
} as const;

export function CallButton({
  size = "lg",
  tone = "onDark",
  className,
  children,
  ...props
}: Omit<CtaProps, "message"> & { tone?: keyof typeof callTones }) {
  return (
    <a href={business.mobileTel} className={cn(ctaBase, sizes[size], callTones[tone], className)} {...props}>
      <Phone className="size-4 shrink-0" aria-hidden="true" />
      {children ?? `Call ${business.mobileDisplay}`}
    </a>
  );
}
