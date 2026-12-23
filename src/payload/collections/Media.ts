import path from "node:path";
import sharp from "sharp";
import type { CollectionConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { keepMediaInUse } from "../guards";
import { revalidateAfterChange, revalidateAfterDelete } from "../revalidate";

/**
 * Photos and videos used on the website.
 * Click the image in the editor to set its focal point: the website
 * keeps that point in view when it crops for desktop and mobile.
 */
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Media", plural: "Media" },
  admin: {
    group: "Content",
    defaultColumns: ["filename", "alt", "updatedAt"],
    description:
      "Photos: JPG, PNG, WebP or AVIF. Videos: MP4 or WebM. iPhone HEIC photos and MOV videos do not work in most browsers: export them as JPG or MP4 first.",
  },
  access: { read: publicRead, create: signedIn, update: signedIn, delete: signedIn },
  upload: {
    // Local disk in development. Production needs cloud storage (see README).
    staticDir: path.resolve(process.cwd(), "media"),
    // Only formats every browser and the image optimiser can show (not HEIC).
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm"],
    focalPoint: true,
    crop: false,
  },
  hooks: {
    beforeChange: [
      // Tiny blurred preview shown while the full photo loads.
      async ({ data, req }) => {
        const file = req.file;
        if (!file || !file.mimetype?.startsWith("image/")) return data;
        // Browser uploads to Blob (production) arrive as a temp file with an
        // empty buffer; server-side uploads arrive in memory.
        const input = file.data?.length ? file.data : file.tempFilePath;
        if (!input) return data;
        try {
          const tiny = await sharp(input).rotate().resize(16).jpeg({ quality: 50 }).toBuffer();
          data.blurDataURL = `data:image/jpeg;base64,${tiny.toString("base64")}`;
        } catch (error) {
          // A missing preview must never block the upload itself.
          req.payload.logger.warn({ err: error, msg: "Could not create blur preview" });
        }
        return data;
      },
    ],
    beforeDelete: [keepMediaInUse],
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
