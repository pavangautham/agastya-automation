# AGASTYA website

Next.js 16 site with a Payload CMS admin panel at `/admin`.

## Run locally

```bash
cp .env.example .env        # then set PAYLOAD_SECRET (openssl rand -hex 32)
npm install
npm run dev                 # http://localhost:3000 and http://localhost:3000/admin
```

On a new database:

1. Open `/admin` and create the first account. It is always an **Admin**.
2. On the dashboard, click **Load starter content** to copy the prototype's
   text and photos into the CMS.

## What editors can change (`/admin`)

| Section | Contents |
|---|---|
| Content → Homepage | Every homepage heading, paragraph, button label and section photo; optional hero video |
| Content → Solutions | The four solutions (drag to reorder) |
| Content → Projects | Projects; the first three marked **Featured** appear on the homepage |
| Content → Media | All photos and videos; click a photo to set its focal point for cropping |
| Enquiries | Messages from the contact form, with a status and internal notes |
| Settings → Site settings | Brand, contact details, WhatsApp, social links, contact-form topics, theme |
| Settings → Users | Admin accounts (Admins manage users; Editors edit content) |

Headings support `*asterisks*` for the italic bronze emphasis.

Saving in the admin refreshes the public site immediately. If the CMS is empty
or unreachable, the site falls back to the prototype content in `src/data/`.

## Where things live

- `src/payload.config.ts`: CMS config (database, collections, seed endpoint)
- `src/payload/`: collections, globals, access rules, starter content
- `src/lib/content.ts`: reads the CMS for the homepage (cached, tag `cms`)
- `src/lib/submitEnquiry.ts`: contact form server action
- `src/data/`: prototype content, used as starter content and fallback

## Before going live

- **Database:** set `DATABASE_URL` to a PostgreSQL URL (e.g. Neon) and generate
  migrations (`npx payload migrate:create`). SQLite is for local development only.
- **Media storage:** uploads are saved to `./media` locally. On Vercel, add a
  storage adapter such as `@payloadcms/storage-vercel-blob`.
- **Email:** enquiries are saved in the admin but not yet emailed (see the TODO
  in `src/lib/submitEnquiry.ts`).
- **Search engines:** remove the `robots` noindex in `src/app/(frontend)/layout.tsx`.
