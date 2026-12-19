import path from "node:path";
import { revalidateTag } from "next/cache";
import type { Payload } from "payload";
import { images, type ImageAsset } from "@/data/images";
import * as site from "@/data/site";
import { solutions, solutionsIntro } from "@/data/solutions";
import { projects, projectsIntro } from "@/data/projects";
import { CMS_TAG } from "./revalidate";

const context = { skipRevalidate: true };
const rows = (list: string[]) => list.map((text) => ({ text }));

/**
 * Copies the prototype content (src/data/*) and photos (src/assets/images)
 * into an empty CMS. Does nothing if content already exists.
 */
export async function seed(payload: Payload) {
  const existing = await payload.count({ collection: "solutions" });
  if (existing.totalDocs > 0) return { seeded: false, reason: "Content already exists." };

  // Upload each photo once and remember its media id.
  const mediaIds = new Map<string, number>();
  const upload = async (img: ImageAsset) => {
    if (!img.file) throw new Error(`Image "${img.alt}" has no source file.`);
    const cached = mediaIds.get(img.file);
    if (cached) return cached;
    const [fx, fy] = (img.focus ?? "50% 50%").split(" ").map((v) => parseFloat(v));
    const doc = await payload.create({
      collection: "media",
      context,
      data: { alt: img.alt, focalX: fx, focalY: fy },
      filePath: path.resolve(process.cwd(), "src/assets/images", img.file),
    });
    mediaIds.set(img.file, doc.id);
    return doc.id;
  };
  for (const img of Object.values(images)) await upload(img);

  for (const s of solutions) {
    await payload.create({
      collection: "solutions",
      context,
      data: {
        title: s.title,
        slug: s.id,
        summary: s.summary,
        detail: s.detail,
        capabilities: rows(s.capabilities),
        image: await upload(s.image),
      },
    });
  }

  for (const p of projects) {
    await payload.create({
      collection: "projects",
      context,
      data: {
        title: p.title,
        slug: p.id,
        category: p.category,
        location: p.location,
        summary: p.summary,
        scope: rows(p.scope),
        image: await upload(p.image),
        featured: true,
        isDemo: p.isDemo,
      },
    });
  }

  await payload.updateGlobal({
    slug: "site-settings",
    context,
    data: {
      name: site.brand.name,
      tagline: site.brand.tagline,
      description: site.brand.description,
      contact: site.contact,
      whatsapp: site.whatsapp,
      social: site.social,
      enquiryTopics: rows(site.enquiryTopics),
      defaultTheme: site.themePreview.defaultTheme,
      showThemeSwitch: site.themePreview.showSwitch,
    },
  });

  const { hero, introduction, approach, audience, partners, finalCta } = site;
  await payload.updateGlobal({
    slug: "homepage",
    context,
    data: {
      hero: {
        eyebrow: hero.eyebrow,
        headlineLine1: hero.headline[0],
        headlineLine2: hero.headline[1],
        body: hero.body,
        primaryCta: hero.primaryCta.label,
        secondaryCta: hero.secondaryCta.label,
        image: await upload(hero.image),
      },
      introduction: {
        label: introduction.label,
        heading: introduction.heading,
        paragraphs: rows(introduction.paragraphs),
        linkLabel: introduction.link.label,
        caption: introduction.caption,
        primaryImage: await upload(introduction.primaryImage),
        detailImage: await upload(introduction.detailImage),
      },
      solutionsIntro,
      projectsIntro,
      approach: {
        eyebrow: approach.eyebrow,
        heading: approach.heading,
        image: await upload(approach.image),
        steps: approach.steps.map(({ title, body }) => ({ title, body })),
      },
      audience: {
        eyebrow: audience.eyebrow,
        heading: audience.heading,
        cta: audience.cta,
        groups: await Promise.all(
          audience.groups.map(async (g) => ({ title: g.title, body: g.body, image: await upload(g.image) })),
        ),
      },
      partners,
      finalCta: {
        eyebrow: finalCta.eyebrow,
        heading: finalCta.heading,
        body: finalCta.body,
        cta: finalCta.cta,
        image: await upload(finalCta.image),
      },
    },
  });

  try {
    revalidateTag(CMS_TAG, { expire: 0 });
  } catch {
    /* outside a request */
  }
  return { seeded: true, media: mediaIds.size, solutions: solutions.length, projects: projects.length };
}
