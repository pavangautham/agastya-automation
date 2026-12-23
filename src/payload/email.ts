import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import type { Payload } from "payload";
import { brand } from "@/data/brand";
import type { EnquiryFields } from "@/lib/enquiry";

/**
 * Email is sent through any SMTP account. Gmail needs only SMTP_USER (the
 * address) and SMTP_PASS (a Google "app password"); for a domain mailbox or a
 * service such as Resend, also set SMTP_HOST, SMTP_PORT and EMAIL_FROM.
 */
const { SMTP_USER, SMTP_PASS, SMTP_HOST = "smtp.gmail.com", EMAIL_FROM } = process.env;
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);

export const emailEnabled = Boolean(SMTP_USER && SMTP_PASS);

/** Undefined when not configured: Payload then only logs emails. */
export const emailAdapter = emailEnabled
  ? nodemailerAdapter({
      defaultFromAddress: EMAIL_FROM || SMTP_USER!,
      defaultFromName: brand.fullName,
      skipVerify: true, // do not contact the mail server on every cold start
      transportOptions: {
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        // Google shows app passwords in groups of four; the spaces are not part of it.
        auth: { user: SMTP_USER, pass: SMTP_HOST === "smtp.gmail.com" ? SMTP_PASS!.replace(/\s/g, "") : SMTP_PASS },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      },
    })
  : undefined;

/** Public address of the site, for links in emails. Follows the domain set in Vercel. */
export function siteUrl() {
  const { NEXT_PUBLIC_SERVER_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (NEXT_PUBLIC_SERVER_URL) return NEXT_PUBLIC_SERVER_URL.replace(/\/$/, "");
  return VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const layout = (title: string, body: string, link: { href: string; label: string }) => `
<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#1a1916;line-height:1.6;font-size:15px">
  <p style="letter-spacing:.35em;font-size:13px;margin:0 0 28px">${escape(brand.name)}</p>
  <h1 style="font-weight:400;font-size:22px;margin:0 0 20px">${escape(title)}</h1>
  ${body}
  <p style="margin:28px 0 0"><a href="${escape(link.href)}" style="display:inline-block;background:#0b0b0a;color:#f3f0e9;text-decoration:none;padding:12px 22px">${escape(link.label)}</a></p>
</div>`;

export function resetPasswordEmail(token: string) {
  return layout(
    "Reset your password",
    "<p>Someone asked to reset the password for your website admin account. The link works for one hour. If it wasn't you, ignore this email.</p>",
    { href: `${siteUrl()}/admin/reset/${token}`, label: "Choose a new password" },
  );
}

/**
 * Tells the team about a new enquiry, at the email address shown on the
 * website (Site settings → Contact) or ENQUIRY_TO if set.
 */
export async function notifyEnquiry(payload: Payload, id: string | number, enquiry: EnquiryFields) {
  if (!emailEnabled) return;
  const to = process.env.ENQUIRY_TO || (await payload.findGlobal({ slug: "site-settings", depth: 0 })).contact.email;
  const rows = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || "Not given"],
    ["Interested in", enquiry.topic],
  ];
  const link = `${siteUrl()}/admin/collections/enquiries/${id}`;
  const oneLine = (text: string) => text.replace(/\s+/g, " ");
  await payload.sendEmail({
    to,
    replyTo: enquiry.email, // "Reply" goes straight to the visitor
    subject: `New enquiry from ${oneLine(enquiry.name)}: ${oneLine(enquiry.topic)}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${enquiry.message}\n\nOpen in the admin: ${link}`,
    html: layout(
      "New website enquiry",
      `<table style="border-collapse:collapse;font-size:15px">${rows
        .map(([k, v]) => `<tr><td style="padding:4px 20px 4px 0;color:#777">${k}</td><td>${escape(v)}</td></tr>`)
        .join("")}</table>
  <p style="white-space:pre-wrap;border-left:2px solid #b69a70;padding-left:16px;margin:24px 0 0">${escape(enquiry.message)}</p>
  <p style="color:#777;font-size:13px;margin:24px 0 0">Reply to this email to answer ${escape(enquiry.name)} directly.</p>`,
      { href: link, label: "Open in the admin" },
    ),
  });
}
