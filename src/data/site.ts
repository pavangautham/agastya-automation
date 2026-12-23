/**
 * ─────────────────────────────────────────────────────────────
 *  AGASTYA — SITE CONFIGURATION
 * ─────────────────────────────────────────────────────────────
 *  Brand, navigation, contact, hero media, social links and the
 *  copy for the smaller homepage sections live here.
 *
 *  Anything marked PLACEHOLDER must be confirmed by Agastya
 *  before launch.
 * ─────────────────────────────────────────────────────────────
 */
import { images, type ImageAsset } from "./images";

/**
 * Theme preview for client presentations.
 * - defaultTheme: shown on first visit ("dark" or "light" / Ivory)
 * - showSwitch:   floating Dark / Ivory control. Set to false once the
 *                 client has chosen, and set defaultTheme to their choice.
 * A direct link also works: /?theme=light or /?theme=dark
 */
export const themePreview: { defaultTheme: "dark" | "light"; showSwitch: boolean } = {
  defaultTheme: "dark",
  showSwitch: true,
};

/*
 * Headings use an emphasis convention: words wrapped in *asterisks*
 * render as the italic bronze phrase (see src/lib/text.ts).
 */
export const brand = {
  /** Wordmark, as shown in the navigation and footer. */
  name: "AGASTYA",
  /** Full business name, confirmed by the client. Page title and copyright line. */
  fullName: "Agastya Audioz And Automation",
  tagline: "Intelligent Spaces. *Exceptional Experiences.*",
  description:
    "AGASTYA is a premium smart living and integrated technology solutions company that transforms residential and commercial spaces through thoughtfully designed automation, audio-visual integration and intelligent control systems.",
};

export type NavItem = { label: string; href: `#${string}` };

/** Each href maps to a section id on the homepage. */
export const navigation: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Solutions", href: "#solutions" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

/** Confirmed by the client. Separate several phone numbers with "/". */
export const contact = {
  phone: "81976 55888 / 81978 41793",
  email: "agastyaaudioz@gmail.com",
  address: "No 27/1/18, 2nd Floor, S Square Arcade, Malathalli, Nagarbhavi Ring Road, Bangalore 560072",
  hours: "Consultations by appointment",
};

/**
 * WhatsApp business number — international format, digits only
 * (country code 91 + 10-digit mobile number). Used by the floating
 * button and the final call to action: https://wa.me/<number>.
 */
export const whatsapp = {
  number: "918197655888",
  message: "Hello Agastya, I'd like to discuss a project.",
};

/** PLACEHOLDER — replace with Agastya's profile URLs. */
export const social = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
];

/**
 * Hero media. Set `videoUrl` to a self-hosted MP4/WebM (e.g. "/video/hero.mp4")
 * to enable a background film. When empty or if the video fails to load,
 * the poster image is shown automatically.
 */
export const hero: {
  eyebrow: string;
  headline: [string, string];
  body: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  videoUrl: string;
  image: ImageAsset;
} = {
  eyebrow: "AGASTYA | INTELLIGENT LIVING",
  headline: ["Intelligent Spaces.", "*Exceptional* Experiences."],
  body: "Where thoughtful design meets intelligent technology. We bring automation, entertainment and integrated control together to create spaces that respond to you.",
  primaryCta: { label: "Explore Our Solutions", href: "#solutions" },
  secondaryCta: { label: "Discover Our Projects", href: "#projects" },
  videoUrl: "",
  image: images.hero,
};

export const introduction = {
  label: "THE AGASTYA EXPERIENCE",
  heading: "Technology should feel *effortless.*",
  paragraphs: [
    "Great technology is not about adding complexity. It is about creating experiences that feel natural.",
    "At Agastya, we bring together automation, lighting, entertainment and integrated technology to transform the way people interact with their spaces.",
    "From thoughtfully designed residences to modern commercial environments, we create intelligent spaces where everything works together seamlessly.",
  ],
  link: { label: "Discover Agastya", href: "#approach" },
  caption: "Light · Sound · Comfort · Control",
  primaryImage: images.introPrimary,
  detailImage: images.introDetail,
};

export const approach = {
  eyebrow: "HOW WE WORK",
  heading: "From vision to *intelligent experience.*",
  image: images.approach,
  steps: [
    {
      number: "01",
      title: "Understand",
      body: "We begin by understanding your space, requirements, lifestyle and vision.",
    },
    {
      number: "02",
      title: "Design",
      body: "We develop a considered technology approach that complements the architecture and intended experience of your space.",
    },
    {
      number: "03",
      title: "Integrate",
      body: "We bring together automation, lighting, audio-visual and control systems into a unified experience.",
    },
    {
      number: "04",
      title: "Deliver",
      body: "We implement, configure and test the integrated solutions to ensure they work as intended.",
    },
  ],
};

export const audience = {
  eyebrow: "WHO WE WORK WITH",
  heading: "Creating better spaces, *together.*",
  cta: "Begin a collaboration",
  groups: [
    {
      title: "Homeowners",
      body: "Bring your vision of intelligent living to life with technology that complements your home and lifestyle.",
      image: images.audienceHomeowners,
    },
    {
      title: "Architects & Interior Designers",
      body: "Collaborate with a technology integration partner to incorporate intelligent systems into your design vision.",
      image: images.audienceArchitects,
    },
    {
      title: "Businesses",
      body: "Create connected, functional and intelligent commercial environments through integrated technology.",
      image: images.audienceBusiness,
    },
  ],
};

/**
 * PLACEHOLDER partner slots. Categories only — no brand names.
 * Replace `name` with an approved brand name or swap the slot
 * for an approved logo asset.
 */
export const partners = {
  eyebrow: "TECHNOLOGY PARTNERS",
  heading: "Powered by *trusted technology.*",
  body: "We work with technology platforms and brands to create integrated solutions tailored to each space.",
  slots: [
    { category: "Control Platform", name: "Partner Brand" },
    { category: "Lighting Control", name: "Partner Brand" },
    { category: "Multi-Room Audio", name: "Partner Brand" },
    { category: "Video & Projection", name: "Partner Brand" },
    { category: "Motorised Shading", name: "Partner Brand" },
    { category: "Climate", name: "Partner Brand" },
    { category: "Security & Surveillance", name: "Partner Brand" },
    { category: "Networking", name: "Partner Brand" },
  ],
};

export const finalCta = {
  eyebrow: "Begin your project",
  heading: "Let's create something *intelligent.*",
  body: "Have a space in mind? Let's explore how the right technology can transform the way you experience it.",
  cta: "Start a Conversation",
  image: images.cta,
};

/** Options for the "Area of interest" field of the contact form. */
export const enquiryTopics = [
  "Residential Automation",
  "Commercial Solutions",
  "Home Theatre & Audio-Visual",
  "Automation & Integration",
  "Something else",
];
