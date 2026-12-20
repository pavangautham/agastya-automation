"use server";

import { getPayload } from "payload";
import config from "@payload-config";
import { validateEnquiry, type EnquiryErrors, type EnquiryFields } from "./enquiry";

export type EnquiryResult =
  | { ok: true; demo?: boolean }
  | { ok: false; errors?: EnquiryErrors; message?: string };

/**
 * Saves a website enquiry in the CMS (Enquiries). `website` is a hidden
 * honeypot field: real visitors leave it empty, simple bots fill it in.
 * TODO: also email the team once an email provider (e.g. Resend) is set up.
 */
export async function submitEnquiry(input: EnquiryFields & { website?: string }): Promise<EnquiryResult> {
  const fields: EnquiryFields = {
    name: String(input.name ?? "").trim(),
    email: String(input.email ?? "").trim(),
    phone: String(input.phone ?? "").trim(),
    topic: String(input.topic ?? "").trim(),
    message: String(input.message ?? "").trim(),
  };

  // Pretend success to bots so they don't retry.
  if (input.website) return { ok: true };

  const errors = validateEnquiry(fields);
  if (Object.keys(errors).length) return { ok: false, errors };

  // CMS not set up on this deployment yet (no PAYLOAD_SECRET): keep the
  // prototype's demo behaviour instead of showing visitors an error.
  if (!process.env.PAYLOAD_SECRET) return { ok: true, demo: true };

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "enquiries",
      overrideAccess: true, // visitors can't create enquiries through the API directly
      data: { ...fields, status: "new" },
    });
    return { ok: true };
  } catch (error) {
    console.error("[enquiry] could not save:", error);
    return { ok: false, message: "Sorry, we couldn't send your enquiry just now. Please try again or message us on WhatsApp." };
  }
}
