import type { CollectionSlug, Field } from "payload";

/** Helper text shown under headings that support the *emphasis* convention. */
export const EMPHASIS_HINT =
  "Wrap words in *asterisks* to show them in the italic bronze style, e.g. Technology should feel *effortless.*";

export const heading = (name = "heading", label = "Heading"): Field => ({
  name,
  label,
  type: "text",
  required: true,
  admin: { description: EMPHASIS_HINT },
});

export const image = (name: string, label: string, required = true): Field => ({
  name,
  label,
  type: "upload",
  relationTo: "media",
  required,
  filterOptions: { mimeType: { contains: "image" } },
});

/** A list of short text rows (editors find this clearer than one long field). */
export const textList = (name: string, label: string, textarea = false): Field => ({
  name,
  label,
  type: "array",
  labels: { singular: "Item", plural: "Items" },
  fields: [
    textarea
      ? { name: "text", label: "Text", type: "textarea", required: true }
      : { name: "text", label: "Text", type: "text", required: true },
  ],
});

const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/**
 * Internal id, made from the title and kept unique automatically. Hidden:
 * editors never need it, and a repeated title must not block saving.
 */
export const slug = (collection: Extract<CollectionSlug, "projects" | "solutions">): Field => ({
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  index: true,
  validate: () => true as const, // always filled by the hook below
  admin: { hidden: true },
  hooks: {
    beforeValidate: [
      async ({ value, data, originalDoc, req }) => {
        if (originalDoc?.slug && (!value || value === originalDoc.slug)) return originalDoc.slug;
        const base = slugify(String(value || data?.title || "")) || "item";
        for (let n = 1; ; n++) {
          const candidate = n === 1 ? base : `${base}-${n}`;
          const { totalDocs } = await req.payload.count({ collection, where: { slug: { equals: candidate } }, req });
          if (totalDocs === 0) return candidate;
        }
      },
    ],
  },
});
