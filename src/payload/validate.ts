import type { FieldHook, TextFieldValidation } from "payload";

/** Plain-language checks for fields the client's team fills in by hand. */

export const validEmail: TextFieldValidation = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value ?? "").trim()) || "Enter a full email address, e.g. name@gmail.com";

export const validWhatsapp: TextFieldValidation = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  return (digits.length >= 10 && digits.length <= 15) || "Enter the full mobile number, e.g. 918197655888";
};

export const validUrl: TextFieldValidation = (value) => {
  try {
    const url = new URL(String(value ?? ""));
    if (/^https?:$/.test(url.protocol) && url.hostname.includes(".")) return true;
  } catch {
    /* falls through to the message */
  }
  return "Paste the full link, e.g. https://www.instagram.com/yourpage";
};

/** "instagram.com/page" → "https://instagram.com/page" */
export const addHttps: FieldHook = ({ value }) => {
  if (typeof value !== "string") return value;
  const text = value.trim();
  return text && !/^[a-z][a-z\d+.-]*:/i.test(text) && !/\s/.test(text) ? `https://${text}` : text;
};
