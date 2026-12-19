/** Contact form fields and validation, shared by the browser and the server. */
export type EnquiryFields = { name: string; email: string; phone: string; topic: string; message: string };
export type EnquiryErrors = Partial<Record<keyof EnquiryFields, string>>;

export const EMPTY_ENQUIRY: EnquiryFields = { name: "", email: "", phone: "", topic: "", message: "" };

/** Upper bounds keep stored enquiries reasonable. */
const MAX = { name: 120, email: 200, phone: 40, topic: 120, message: 5000 } as const;

export function validateEnquiry(f: EnquiryFields): EnquiryErrors {
  const e: EnquiryErrors = {};
  if (f.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.trim() && !/^[+()\d\s-]{7,}$/.test(f.phone.trim())) e.phone = "Please enter a valid phone number.";
  if (!f.topic) e.topic = "Please choose an area of interest.";
  if (f.message.trim().length < 10) e.message = "A sentence or two about your space helps us prepare.";
  for (const key of Object.keys(MAX) as (keyof EnquiryFields)[]) {
    if (!e[key] && f[key].length > MAX[key]) e[key] = "This is a little too long.";
  }
  return e;
}
