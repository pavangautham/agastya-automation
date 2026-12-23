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

## Production (Vercel)

Set in Vercel → Project → Settings → Environment Variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | PostgreSQL URL (added automatically when a Neon database is connected) |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when a Vercel Blob store is connected |
| `PAYLOAD_SECRET` | Long random string (`openssl rand -hex 32`) |
| `SMTP_USER` | Gmail address that sends the website's emails |
| `SMTP_PASS` | Google app password for that address (not its normal password) |
| `SMTP_HOST`, `SMTP_PORT`, `EMAIL_FROM` | Only for a mail service other than Gmail |
| `ENQUIRY_TO` | Optional: send enquiries here instead of the email in Site settings |

- `npm run build` applies database migrations first when `DATABASE_URL` is PostgreSQL.
- After changing collections or fields, create a migration against a PostgreSQL
  database (`npm run migrate:create <name>`) and commit `src/migrations/`.
- Uploads go straight from the browser to Vercel Blob, so large photos and
  videos are fine. Locally (no Blob token) they are saved in `./media`.
- Until `PAYLOAD_SECRET` is set, the site shows the prototype content and the
  contact form stays in demo mode.

## Still to do before launch

- **Email:** move from Gmail to an address on the client's own domain.
- **Search engines:** remove the `robots` noindex in `src/app/(frontend)/layout.tsx`.
