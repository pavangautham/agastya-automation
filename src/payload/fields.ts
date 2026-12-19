import type { Field } from "payload";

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
