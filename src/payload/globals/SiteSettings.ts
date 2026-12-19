import type { GlobalConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { EMPHASIS_HINT, textList } from "../fields";
import { revalidateGlobal } from "../revalidate";

/** Brand, contact details, WhatsApp, social links and theme. */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings",
  admin: { group: "Settings" },
  access: { read: publicRead, update: signedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Brand",
          fields: [
            { name: "name", label: "Brand name", type: "text", required: true },
            { name: "tagline", type: "text", required: true, admin: { description: EMPHASIS_HINT } },
            {
              name: "description",
              type: "textarea",
              required: true,
              admin: { description: "Used for search engines and link previews." },
            },
          ],
        },
        {
          label: "Contact",
          fields: [
            {
              name: "contact",
              type: "group",
              fields: [
                { name: "phone", label: "Phone (as displayed)", type: "text", required: true },
                { name: "phoneHref", label: "Phone link", type: "text", admin: { description: "e.g. tel:+919876543210. Leave empty to show the phone as plain text." } },
                { name: "email", label: "Email (as displayed)", type: "text", required: true },
                { name: "emailHref", label: "Email link", type: "text", admin: { description: "e.g. mailto:hello@agastya.in" } },
                { name: "address", label: "Office address", type: "textarea", required: true },
                { name: "hours", label: "Hours / availability", type: "text" },
              ],
            },
            {
              name: "whatsapp",
              label: "WhatsApp",
              type: "group",
              fields: [
                { name: "number", type: "text", required: true, admin: { description: "Digits only with country code, e.g. 919741735682" } },
                { name: "message", label: "Pre-filled message", type: "text" },
              ],
            },
            {
              name: "social",
              label: "Social links",
              type: "array",
              fields: [
                { name: "label", type: "text", required: true },
                { name: "href", label: "URL", type: "text", required: true },
              ],
            },
            {
              ...textList("enquiryTopics", "Contact form: areas of interest"),
            },
          ],
        },
        {
          label: "Theme",
          fields: [
            {
              name: "defaultTheme",
              type: "select",
              required: true,
              defaultValue: "dark",
              options: [
                { label: "Dark", value: "dark" },
                { label: "Ivory", value: "light" },
              ],
              admin: { description: "The theme new visitors see first." },
            },
            {
              name: "showThemeSwitch",
              label: "Show the Dark / Ivory switch",
              type: "checkbox",
              defaultValue: true,
            },
          ],
        },
      ],
    },
  ],
};
