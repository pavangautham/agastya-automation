import type { GlobalConfig } from "payload";
import { publicRead, signedIn } from "../access";
import { EMPHASIS_HINT, textList } from "../fields";
import { revalidateGlobal } from "../revalidate";
import { addHttps, validEmail, validUrl, validWhatsapp } from "../validate";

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
                { name: "phone", label: "Phone", type: "text", required: true, admin: { description: "Separate several numbers with a slash, e.g. 98765 43210 / 98765 43211. Visitors can tap each one to call." } },
                // Unused: links are made from the phone and email above. Kept to avoid a migration.
                { name: "phoneHref", type: "text", admin: { hidden: true } },
                { name: "email", label: "Email", type: "text", required: true, validate: validEmail },
                { name: "emailHref", type: "text", admin: { hidden: true } },
                { name: "address", label: "Office address", type: "textarea", required: true },
                { name: "hours", label: "Hours / availability", type: "text" },
              ],
            },
            {
              name: "whatsapp",
              label: "WhatsApp",
              type: "group",
              fields: [
                { name: "number", type: "text", required: true, validate: validWhatsapp, admin: { description: "With country code, e.g. 918197655888. 91 is added automatically to 10-digit numbers." } },
                { name: "message", label: "Pre-filled message", type: "text" },
              ],
            },
            {
              name: "social",
              label: "Social links",
              type: "array",
              fields: [
                { name: "label", type: "text", required: true },
                { name: "href", label: "Link", type: "text", required: true, validate: validUrl, hooks: { beforeValidate: [addHttps] } },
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
