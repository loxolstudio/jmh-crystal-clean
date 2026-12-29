// Single source for JMH Crystal Clean's real details. Nothing here is invented:
// no prices, ratings or awards have been supplied, so none are shown.
export const business = {
  name: "JMH Crystal Clean",
  tagline: "Pure-Water Window, Gutter & Solar Panel Cleaning Across Pelsall, Walsall & Cannock",
  base: "Pelsall, Walsall, West Midlands",
  postcode: "WS3",
  country: "UK",
  mobileDisplay: "07527 055540",
  mobileIntl: "+44 7527 055540",
  mobileTel: "tel:+447527055540",
  whatsappUrl: "https://wa.me/447527055540",
  email: "jmhcrystalclean@gmail.com",
  facebookUrl: "https://www.facebook.com/p/JMH-Crystal-Clean-61592833267403",
  facebookLabel: "facebook.com/p/JMH-Crystal-Clean",
} as const;

/** WhatsApp link that opens with a message already typed. */
export function whatsappLink(message: string): string {
  return `${business.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export const quoteMessage = "Hi JMH Crystal Clean, I'd like a free quote please.";

export const services = [
  {
    id: "windows",
    title: "Pure-water window cleaning",
    short: "Windows",
    text: "Glass, frames, sills and doors cleaned to a spotless, streak-free shine.",
  },
  {
    id: "gutters",
    title: "Gutter vacuuming",
    short: "Gutters",
    text: "Leaves, moss and debris safely removed to prevent overflowing water and damp.",
  },
  {
    id: "fascia",
    title: "Fascia & soffit cleaning",
    short: "Roofline",
    text: "Complete roofline restoration, from the fascia boards to the soffits.",
  },
  {
    id: "conservatory",
    title: "Conservatory roof & frames",
    short: "Conservatory",
    text: "A full roof and frame refresh for your conservatory.",
  },
  {
    id: "solar",
    title: "Solar panel cleaning",
    short: "Solar",
    text: "Pure-water care that keeps your panels working at their most efficient.",
  },
] as const;

export const promises = [
  {
    title: "Free quotes",
    text: "No obligation. Ask on WhatsApp, by phone or on Facebook.",
  },
  {
    title: "Punctual & friendly",
    text: "A local service that turns up on time and is fairly priced.",
  },
  {
    title: "Homes & businesses",
    text: "Domestic and commercial. One-off cleans or a regular round.",
  },
] as const;

export const review = {
  author: "Rachel",
  quote:
    "I received a good service, punctual, kind, good price and don't hesitate to call for another service.",
} as const;

export const areas = [
  { name: "Pelsall", note: "WS3 · Home base" },
  { name: "Brownhills", note: null },
  { name: "Aldridge", note: null },
  { name: "Cannock", note: null },
  { name: "Willenhall", note: null },
  { name: "Cheslyn Hay", note: null },
  { name: "Walsall", note: null },
] as const;
