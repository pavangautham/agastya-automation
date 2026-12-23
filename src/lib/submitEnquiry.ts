"use server";

import { after } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { notifyEnquiry } from "@/payload/email";
import { validateEnquiry, type EnquiryErrors, type EnquiryFields } from "./enquiry";

export type EnquiryResult =
  | { ok: true; demo?: boolean }
  | { ok: false; errors?: EnquiryErrors; message?: string };

/**
 * Saves a website enquiry in the CMS (Enquiries), then emails the team if
 * email is set up. `website` is a hidden
 * honeypot field: real visitors leave it empty, simple bots fill it in.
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
    const saved = await payload.create({
      collection: "enquiries",
      overrideAccess: true, // visitors can't create enquiries through the API directly
      data: { ...fields, status: "new" },
    });
    // After the response: the visitor never waits for, or sees, a mail problem.
    after(() =>
      notifyEnquiry(payload, saved.id, fields).catch((error) => {
        console.error(`[enquiry] saved as ${saved.id}, but the email could not be sent:`, error);
      }),
    );
    return { ok: true };
  } catch (error) {
    console.error("[enquiry] could not save:", error);
    return { ok: false, message: "Sorry, we couldn't send your enquiry just now. Please try again or message us on WhatsApp." };
  }
}
