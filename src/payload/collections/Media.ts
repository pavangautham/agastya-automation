import path from "node:path";
import sharp from "sharp";
import type { CollectionConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { revalidateAfterChange, revalidateAfterDelete } from "../revalidate";

/**
 * Photos and videos used on the website.
 * Click the image in the editor to set its focal point: the website
 * keeps that point in view when it crops for desktop and mobile.
 */
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Media", plural: "Media" },
  admin: { group: "Content", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: publicRead, create: signedIn, update: signedIn, delete: signedIn },
  upload: {
    // Local disk in development. Production needs cloud storage (see README).
    staticDir: path.resolve(process.cwd(), "media"),
    mimeTypes: ["image/*", "video/mp4", "video/webm"],
    focalPoint: true,
    crop: false,
  },
  hooks: {
    beforeChange: [
      // Tiny blurred preview shown while the full photo loads.
      async ({ data, req }) => {
        const file = req.file;
        if (file?.data && file.mimetype?.startsWith("image/")) {
          const tiny = await sharp(file.data).resize(16).jpeg({ quality: 50 }).toBuffer();
          data.blurDataURL = `data:image/jpeg;base64,${tiny.toString("base64")}`;
        }
        return data;
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: "alt",
      label: "Description (alt text)",
      type: "text",
      required: true,
      admin: { description: "Describe the photo for screen readers and search engines." },
    },
    { name: "blurDataURL", type: "text", admin: { hidden: true } },
  ],
};
