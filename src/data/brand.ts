/**
 * Brand details. Kept apart from site.ts, which imports photos: the CMS config
 * uses this file, and Payload's command-line tool (database migrations on every
 * deploy) cannot load images.
 */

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
