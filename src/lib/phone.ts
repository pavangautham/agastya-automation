/**
 * WhatsApp links need digits only, starting with the country code.
 * Indian numbers entered without it (81976 55888 or 081976 55888) get 91.
 */
export function whatsappNumber(input: string) {
  const digits = input.replace(/\D/g, "");
  if (input.trim().startsWith("+")) return digits;
  const local = digits.replace(/^0+/, "");
  return local.length === 10 ? `91${local}` : local;
}
