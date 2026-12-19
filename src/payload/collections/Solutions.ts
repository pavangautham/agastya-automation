import type { CollectionConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { image, textList } from "../fields";
import { revalidateAfterChange, revalidateAfterDelete } from "../revalidate";

export const Solutions: CollectionConfig = {
  slug: "solutions",
  labels: { singular: "Solution", plural: "Solutions" },
  orderable: true,
  admin: {
    group: "Content",
    useAsTitle: "title",
    defaultColumns: ["title", "summary"],
    description: "The homepage shows these in the order listed here (drag to reorder). Designed for four.",
  },
  access: { read: publicRead, create: signedIn, update: signedIn, delete: signedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "Short id used in links, e.g. residential" },
    },
    { name: "summary", type: "textarea", required: true, admin: { description: "One sentence shown on the homepage tile." } },
    { name: "detail", type: "textarea", required: true, admin: { description: "Longer text shown when the tile is opened." } },
    textList("capabilities", "Capabilities"),
    image("image", "Image"),
  ],
};
