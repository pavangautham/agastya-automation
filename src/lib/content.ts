/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONTENT — read from the CMS, with the prototype as fallback
 * ─────────────────────────────────────────────────────────────
 *  getSiteContent() returns everything the homepage renders, in the
 *  same shape the components have always used. It reads the Payload
 *  CMS and is cached until an editor saves a change (the CMS hooks
 *  expire the "cms" tag). If the CMS is empty or unreachable, the
 *  prototype content in src/data/* is used instead, so the site
 *  always renders.
 * ─────────────────────────────────────────────────────────────
 */
import { cacheLife, cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Media } from "@/payload-types";
import type { ImageAsset } from "@/data/images";
import * as site from "@/data/site";
import { solutions as fallbackSolutions, solutionsIntro as fallbackSolutionsIntro, type Solution } from "@/data/solutions";
import { projects as fallbackProjects, projectsIntro as fallbackProjectsIntro, type Project } from "@/data/projects";
import { CMS_TAG } from "@/payload/revalidate";
import { whatsappNumber } from "./phone";

export type SiteContent = {
  themePreview: typeof site.themePreview;
  brand: typeof site.brand;
  contact: typeof site.contact;
  whatsapp: typeof site.whatsapp;
  social: typeof site.social;
  enquiryTopics: string[];
  hero: typeof site.hero;
  introduction: typeof site.introduction;
  solutionsIntro: typeof fallbackSolutionsIntro;
  solutions: Solution[];
  projectsIntro: typeof fallbackProjectsIntro;
  /** Featured projects first. */
  projects: Project[];
  /** How many of them are featured (the homepage shows up to three). */
  featuredCount: number;
  approach: typeof site.approach;
  audience: typeof site.audience;
  partners: typeof site.partners;
  finalCta: typeof site.finalCta;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const fallbackContent: SiteContent = {
  themePreview: site.themePreview,
  brand: site.brand,
  contact: site.contact,
  whatsapp: site.whatsapp,
  social: site.social,
  enquiryTopics: site.enquiryTopics,
  hero: site.hero,
  introduction: site.introduction,
  solutionsIntro: fallbackSolutionsIntro,
  solutions: fallbackSolutions,
  projectsIntro: fallbackProjectsIntro,
  projects: fallbackProjects,
  featuredCount: fallbackProjects.length,
  approach: site.approach,
  audience: site.audience,
  partners: site.partners,
  finalCta: site.finalCta,
};

/** CMS media → the ImageAsset shape; falls back if the photo was removed. */
function toImage(media: number | Media | null | undefined, fallback: ImageAsset): ImageAsset {
  if (!media || typeof media !== "object" || !media.url) return fallback;
  return {
    src: media.url,
    alt: media.alt,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    blurDataURL: media.blurDataURL ?? undefined,
    // 50/50 is the default, meaning nobody chose a point: keep the design's own crop.
    focus:
      media.focalX != null && media.focalY != null && (media.focalX !== 50 || media.focalY !== 50)
        ? `${media.focalX}% ${media.focalY}%`
        : undefined,
  };
}

const texts = (rows: { text: string }[] | null | undefined) => (rows ?? []).map((r) => r.text);

async function loadFromCms(): Promise<SiteContent | null> {
  const payload = await getPayload({ config });
  const [solutionDocs, projectDocs, settings, home] = await Promise.all([
    payload.find({ collection: "solutions", sort: "_order", limit: 50, depth: 1 }),
    payload.find({ collection: "projects", sort: "_order", limit: 100, depth: 1 }),
    payload.findGlobal({ slug: "site-settings", depth: 0 }),
    payload.findGlobal({ slug: "homepage", depth: 1 }),
  ]);

  // Not set up yet (no starter content loaded): use the prototype content.
  if (!home.hero?.eyebrow || !settings.name) return null;

  const fb = fallbackContent;
  const fbImg = site.hero.image;

  const solutions: Solution[] = solutionDocs.docs.map((s, i) => ({
    id: s.slug,
    number: pad(i + 1),
    title: s.title,
    summary: s.summary,
    detail: s.detail,
    capabilities: texts(s.capabilities),
    image: toImage(s.image, fb.solutions[i % fb.solutions.length]?.image ?? fbImg),
  }));

  const mapped: (Project & { featured: boolean })[] = projectDocs.docs.map((p, i) => ({
    id: p.slug,
    title: p.title,
    category: p.category,
    location: p.location,
    summary: p.summary,
    scope: texts(p.scope),
    image: toImage(p.image, fb.projects[i % fb.projects.length]?.image ?? fbImg),
    isDemo: Boolean(p.isDemo),
    featured: Boolean(p.featured),
  }));
  const projects: Project[] = [...mapped.filter((p) => p.featured), ...mapped.filter((p) => !p.featured)].map(
    (p) => ({ id: p.id, title: p.title, category: p.category, location: p.location, summary: p.summary, scope: p.scope, image: p.image, isDemo: p.isDemo }),
  );

  const h = home;
  const video = h.hero.video && typeof h.hero.video === "object" ? h.hero.video.url ?? "" : "";

  return {
    themePreview: { defaultTheme: settings.defaultTheme ?? "dark", showSwitch: settings.showThemeSwitch ?? true },
    brand: { ...site.brand, name: settings.name, tagline: settings.tagline, description: settings.description },
    contact: {
      phone: settings.contact.phone,
      email: settings.contact.email,
      address: settings.contact.address,
      hours: settings.contact.hours ?? "",
    },
    whatsapp: { number: whatsappNumber(settings.whatsapp.number), message: settings.whatsapp.message ?? "" },
    social: (settings.social ?? []).map(({ label, href }) => ({ label, href })),
    enquiryTopics: texts(settings.enquiryTopics).length ? texts(settings.enquiryTopics) : fb.enquiryTopics,
    hero: {
      ...fb.hero,
      eyebrow: h.hero.eyebrow,
      headline: [h.hero.headlineLine1, h.hero.headlineLine2],
      body: h.hero.body,
      primaryCta: { ...fb.hero.primaryCta, label: h.hero.primaryCta },
      secondaryCta: { ...fb.hero.secondaryCta, label: h.hero.secondaryCta },
      videoUrl: video,
      image: toImage(h.hero.image, fb.hero.image),
    },
    introduction: {
      ...fb.introduction,
      label: h.introduction.label,
      heading: h.introduction.heading,
      paragraphs: texts(h.introduction.paragraphs),
      link: { ...fb.introduction.link, label: h.introduction.linkLabel },
      caption: h.introduction.caption ?? "",
      primaryImage: toImage(h.introduction.primaryImage, fb.introduction.primaryImage),
      detailImage: toImage(h.introduction.detailImage, fb.introduction.detailImage),
    },
    solutionsIntro: { eyebrow: h.solutionsIntro.eyebrow, heading: h.solutionsIntro.heading, body: h.solutionsIntro.body },
    solutions,
    projectsIntro: {
      eyebrow: h.projectsIntro.eyebrow,
      heading: h.projectsIntro.heading,
      body: h.projectsIntro.body,
      cta: h.projectsIntro.cta,
      viewerCta: h.projectsIntro.viewerCta,
    },
    projects,
    featuredCount: mapped.filter((p) => p.featured).length,
    approach: {
      eyebrow: h.approach.eyebrow,
      heading: h.approach.heading,
      image: toImage(h.approach.image, fb.approach.image),
      steps: (h.approach.steps ?? []).map((s, i) => ({ number: pad(i + 1), title: s.title, body: s.body })),
    },
    audience: {
      eyebrow: h.audience.eyebrow,
      heading: h.audience.heading,
      cta: h.audience.cta,
      groups: !h.audience.groups?.length ? fb.audience.groups : h.audience.groups.map((g, i) => ({
        title: g.title,
        body: g.body,
        image: toImage(g.image, fb.audience.groups[i % fb.audience.groups.length].image),
      })),
    },
    partners: {
      eyebrow: h.partners.eyebrow,
      heading: h.partners.heading,
      body: h.partners.body,
      slots: (h.partners.slots ?? []).map(({ category, name }) => ({ category, name })),
    },
    finalCta: {
      eyebrow: h.finalCta.eyebrow,
      heading: h.finalCta.heading,
      body: h.finalCta.body,
      cta: h.finalCta.cta,
      image: toImage(h.finalCta.image, fb.finalCta.image),
    },
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CMS_TAG);
  try {
    const content = (await loadFromCms()) ?? fallbackContent;
    cacheLife("max");
    return content;
  } catch (error) {
    // Retry soon: a brief database hiccup must not leave old text up for good.
    cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`[content] CMS not available (${reason}); showing the prototype content.`);
    return fallbackContent;
  }
}
