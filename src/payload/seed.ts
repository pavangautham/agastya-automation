import fs from "node:fs";
import path from "node:path";
import type { Payload } from "payload";
import { images, type ImageAsset } from "@/data/images";
import * as site from "@/data/site";
import { solutions, solutionsIntro } from "@/data/solutions";
import { projects, projectsIntro } from "@/data/projects";

/**
 * A fresh context object for every write. Plugins add flags to the context
 * (the Blob storage plugin sets "skipCloudStorage" during its own update), so
 * sharing one object across writes made later uploads skip storage entirely.
 */
const ctx = () => ({ skipRevalidate: true });
const STARTER_DIR = () => path.resolve(process.cwd(), "src/assets/images");
const rows = (list: string[]) => list.map((text) => ({ text }));

/**
 * Never set up. Checks the homepage too: an editor who deletes every solution
 * must not be offered a button that overwrites the rest of the content.
 */
async function isEmpty(payload: Payload) {
  const [{ totalDocs }, homepage] = await Promise.all([
    payload.count({ collection: "solutions" }),
    payload.findGlobal({ slug: "homepage", depth: 0 }),
  ]);
  return totalDocs === 0 && !homepage.hero?.eyebrow;
}

/**
 * Copies the prototype content (src/data/*) and photos (src/assets/images)
 * into an empty CMS. Does nothing if content already exists.
 */
export async function seed(payload: Payload) {
  if (!(await isEmpty(payload))) return { seeded: false, reason: "Content already exists." };

  // Upload each photo once and remember its media id.
  const mediaIds = new Map<string, number>();
  const upload = async (img: ImageAsset) => {
    if (!img.file) throw new Error(`Image "${img.alt}" has no source file.`);
    const cached = mediaIds.get(img.file);
    if (cached) return cached;
    const [fx, fy] = (img.focus ?? "50% 50%").split(" ").map((v) => parseFloat(v));
    const doc = await payload.create({
      collection: "media",
      context: ctx(),
      data: { alt: img.alt, focalX: fx, focalY: fy },
      filePath: path.join(STARTER_DIR(), img.file),
    });
    mediaIds.set(img.file, doc.id);
    return doc.id;
  };
  for (const img of Object.values(images)) await upload(img);

  for (const s of solutions) {
    await payload.create({
      collection: "solutions",
      context: ctx(),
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
      context: ctx(),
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
    context: ctx(),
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
  // Saved last and without skipRevalidate: its hook refreshes the live site.
  await payload.updateGlobal({
    slug: "homepage",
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

  return { seeded: true, media: mediaIds.size, solutions: solutions.length, projects: projects.length };
}

/** Starter photos whose CMS entry exists but whose file is missing from storage. */
async function missingStarterPhotos(payload: Payload) {
  const starterFiles = new Set(Object.values(images).map((img) => img.file).filter(Boolean) as string[]);
  const { docs } = await payload.find({ collection: "media", limit: 200, depth: 0 });
  const missing: { id: number; filename: string }[] = [];
  for (const doc of docs) {
    if (!doc.filename || !starterFiles.has(doc.filename) || !doc.url) continue;
    let exists: boolean;
    if (/^https?:/.test(doc.url)) {
      const res = await fetch(doc.url, { method: "HEAD", cache: "no-store" }).catch(() => null);
      exists = Boolean(res?.ok);
    } else {
      exists = fs.existsSync(path.resolve(process.cwd(), "media", doc.filename));
    }
    if (!exists) missing.push({ id: doc.id, filename: doc.filename });
  }
  return missing;
}

/** For the dashboard card: is the CMS empty, and are any starter photos missing? */
export async function starterStatus(payload: Payload) {
  const empty = await isEmpty(payload);
  const missing = empty ? [] : await missingStarterPhotos(payload);
  return { empty, missingPhotos: missing.length };
}

/** Re-uploads any starter photo whose file is missing, keeping its CMS entry. */
export async function repairStarterPhotos(payload: Payload) {
  const missing = await missingStarterPhotos(payload);
  for (const { id, filename } of missing) {
    await payload.update({
      collection: "media",
      id,
      data: {},
      filePath: path.join(STARTER_DIR(), filename),
      overwriteExistingFiles: true,
      context: { skipRevalidate: false },
    });
  }
  return { repaired: missing.length };
}
