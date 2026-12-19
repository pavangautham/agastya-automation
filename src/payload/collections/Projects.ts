import type { CollectionConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { image, textList } from "../fields";
import { revalidateAfterChange, revalidateAfterDelete } from "../revalidate";

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Projects" },
  orderable: true,
  admin: {
    group: "Content",
    useAsTitle: "title",
    defaultColumns: ["title", "category", "location", "featured", "isDemo"],
    description:
      "The homepage features the first three projects marked Featured, in the order listed here (drag to reorder).",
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
      admin: { position: "sidebar", description: "Short id used in links, e.g. modern-residence" },
    },
    {
      name: "category",
      type: "select",
      required: true,
      options: ["Residential", "Commercial", "Home Theatre"],
    },
    { name: "location", type: "text", required: true },
    { name: "summary", type: "textarea", required: true },
    textList("scope", "Scope of work"),
    image("image", "Main image"),
    {
      name: "featured",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Show on the homepage." },
    },
    {
      name: "isDemo",
      label: "Demo content",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar", description: "Shows a 'Demo project' tag. Untick for real projects." },
    },
  ],
};
