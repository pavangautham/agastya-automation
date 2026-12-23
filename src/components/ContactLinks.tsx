/**
 * Contact details as entered in the CMS, made tappable.
 * Text that is not a real number or address yet (e.g. "to be confirmed")
 * is shown as plain text.
 */
const linkClass = "link-line transition-colors hover:text-bone";

/** Indian numbers may be entered with or without the country code. */
function telHref(text: string) {
  const digits = text.replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (text.trim().startsWith("+")) return `tel:+${digits}`;
  return digits.length === 10 ? `tel:+91${digits}` : `tel:${digits}`;
}

/** One or more phone numbers, separated by "/" or ",". */
export function PhoneLinks({ value }: { value: string }) {
  const numbers = value.split(/[/,]/).map((n) => n.trim()).filter(Boolean);
  return numbers.map((number) => {
    const href = telHref(number);
    return (
      <span key={number} className="block">
        {href ? (
          <a href={href} className={linkClass}>
            {number}
          </a>
        ) : (
          number
        )}
      </span>
    );
  });
}

export function EmailLink({ value }: { value: string }) {
  if (!/^\S+@\S+\.\S+$/.test(value)) return value;
  return (
    <a href={`mailto:${value}`} className={`${linkClass} [overflow-wrap:anywhere]`}>
      {value}
    </a>
  );
}
