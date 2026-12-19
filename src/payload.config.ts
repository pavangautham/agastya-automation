import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import sharp from "sharp";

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
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  endpoints: [
    {
      // Loads the prototype's text and photos into an empty CMS. Admins only.
      path: "/seed",
      method: "post",
      handler: async (req) => {
        if ((req.user as { role?: string } | null)?.role !== "admin") {
          return Response.json({ error: "Only admins can load starter content." }, { status: 403 });
        }
        const { seed } = await import("./payload/seed");
        const result = await seed(req.payload);
        return Response.json(result);
      },
    },
  ],
});
