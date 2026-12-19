import type { GlobalConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { EMPHASIS_HINT, heading, image, textList } from "../fields";
import { revalidateGlobal } from "../revalidate";

const eyebrow = (name = "eyebrow") => ({ name, label: "Small label above the heading", type: "text" as const, required: true });

/** Text and images for each homepage section. Solutions and projects have their own lists. */
export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: "Homepage",
  admin: { group: "Content" },
  access: { read: publicRead, update: signedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: "Hero",
          fields: [
            eyebrow(),
            { name: "headlineLine1", label: "Headline, line 1", type: "text", required: true, admin: { description: EMPHASIS_HINT } },
            { name: "headlineLine2", label: "Headline, line 2", type: "text", required: true, admin: { description: EMPHASIS_HINT } },
            { name: "body", type: "textarea", required: true },
            { name: "primaryCta", label: "Primary button", type: "text", required: true },
            { name: "secondaryCta", label: "Secondary button", type: "text", required: true },
            image("image", "Background image"),
            {
              name: "video",
              label: "Background video (optional)",
              type: "upload",
              relationTo: "media",
              filterOptions: { mimeType: { contains: "video" } },
              admin: { description: "MP4 or WebM, 15–30 s, no sound needed. The image shows if no video is set." },
            },
          ],
        },
        {
          name: "introduction",
          label: "Introduction",
          fields: [
            eyebrow("label"),
            heading(),
            textList("paragraphs", "Paragraphs", true),
            { name: "linkLabel", type: "text", required: true },
            { name: "caption", type: "text" },
            image("primaryImage", "Main image"),
            image("detailImage", "Detail image"),
          ],
        },
        {
          name: "solutionsIntro",
          label: "Solutions",
          fields: [eyebrow(), heading(), { name: "body", type: "textarea", required: true }],
        },
        {
          name: "projectsIntro",
          label: "Projects",
          fields: [
            eyebrow(),
            heading(),
            { name: "body", type: "textarea", required: true },
            { name: "cta", label: "Button", type: "text", required: true },
            { name: "viewerCta", label: "Button inside project view", type: "text", required: true },
          ],
        },
        {
          name: "approach",
          label: "How we work",
          fields: [
            eyebrow(),
            heading(),
            image("image", "Image"),
            {
              name: "steps",
              type: "array",
              minRows: 1,
              maxRows: 6,
              fields: [
                { name: "title", type: "text", required: true },
                { name: "body", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          name: "audience",
          label: "Who we work with",
          fields: [
            eyebrow(),
            heading(),
            { name: "cta", label: "Button", type: "text", required: true },
            {
              name: "groups",
              type: "array",
              minRows: 3,
              maxRows: 3,
              admin: { description: "The layout is designed for exactly three groups." },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "body", type: "textarea", required: true },
                image("image", "Image"),
              ],
            },
          ],
        },
        {
          name: "partners",
          label: "Partners",
          fields: [
            eyebrow(),
            heading(),
            { name: "body", type: "textarea", required: true },
            {
              name: "slots",
              label: "Partner slots",
              type: "array",
              fields: [
                { name: "category", type: "text", required: true },
                { name: "name", label: "Brand name", type: "text", required: true },
              ],
            },
          ],
        },
        {
          name: "finalCta",
          label: "Final call to action",
          fields: [
            eyebrow(),
            heading(),
            { name: "body", type: "textarea", required: true },
            { name: "cta", label: "Button", type: "text", required: true },
            image("image", "Background image"),
          ],
        },
      ],
    },
  ],
};
