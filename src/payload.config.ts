import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import sharp from "sharp";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";

import { emailAdapter } from "./payload/email";
import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { Solutions } from "./payload/collections/Solutions";
import { Projects } from "./payload/collections/Projects";
import { Enquiries } from "./payload/collections/Enquiries";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { Homepage } from "./payload/globals/Homepage";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Database: PostgreSQL when DATABASE_URL is a postgres:// URL (production,
 * e.g. Neon); otherwise a local SQLite file for development.
 */
const databaseUrl = process.env.DATABASE_URL || "file:./agastya.db";
const db = databaseUrl.startsWith("postgres")
  ? postgresAdapter({ pool: { connectionString: databaseUrl } })
  : sqliteAdapter({ client: { url: databaseUrl } });

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
  secret: process.env.PAYLOAD_SECRET || "",
  admin: {
    user: Users.slug,
    meta: { titleSuffix: " · AGASTYA Admin" },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeDashboard: ["/payload/components/StarterContent#StarterContent"],
    },
  },
  collections: [Solutions, Projects, Media, Enquiries, Users],
  globals: [Homepage, SiteSettings],
  db,
  email: emailAdapter,
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  plugins: [
    // Production: photos and videos go to Vercel Blob (Vercel's file storage).
    // Without BLOB_READ_WRITE_TOKEN (local development) they stay in ./media.
    vercelBlobStorage({
      token: process.env.BLOB_READ_WRITE_TOKEN,
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Same database columns whether or not Blob is enabled, so one set of
      // migrations works everywhere.
      alwaysInsertFields: true,
      // Upload straight from the browser to Blob: avoids Vercel's 4.5 MB
      // request limit, so full-size photos and videos can be uploaded.
      clientUploads: true,
      collections: {
        // Serve files from Blob's CDN URL directly (media is public anyway).
        media: { disablePayloadAccessControl: true },
      },
    }),
  ],
  endpoints: [
    {
      // Dashboard card status: is the CMS empty, are starter photos missing?
      path: "/seed",
      method: "get",
      handler: async (req) => {
        if ((req.user as { role?: string } | null)?.role !== "admin") {
          return Response.json({ error: "Admins only." }, { status: 403 });
        }
        const { starterStatus } = await import("./payload/seed");
        return Response.json(await starterStatus(req.payload));
      },
    },
    {
      // Loads the prototype's text and photos into an empty CMS, or re-uploads
      // starter photos whose files are missing from storage. Admins only.
      path: "/seed",
      method: "post",
      handler: async (req) => {
        if ((req.user as { role?: string } | null)?.role !== "admin") {
          return Response.json({ error: "Only admins can load starter content." }, { status: 403 });
        }
        try {
          const { seed, repairStarterPhotos } = await import("./payload/seed");
          const result = await seed(req.payload);
          if (result.seeded) return Response.json(result);
          return Response.json({ ...result, ...(await repairStarterPhotos(req.payload)) });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          req.payload.logger.error({ err: error, msg: "Starter content failed" });
          return Response.json({ error: `Starter content failed: ${message}` }, { status: 500 });
        }
      },
    },
  ],
});
