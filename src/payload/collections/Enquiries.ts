import type { CollectionConfig } from "payload";
import { adminOnly, signedIn } from "../access";

/**
 * Messages sent through the website's contact form.
 * Created by the website itself (server action), never by visitors directly.
 */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  labels: { singular: "Enquiry", plural: "Enquiries" },
  admin: {
    group: "Enquiries",
    useAsTitle: "name",
    defaultColumns: ["name", "topic", "status", "createdAt"],
    listSearchableFields: ["name", "email", "phone", "message"],
  },
  defaultSort: "-createdAt",
  access: { read: signedIn, create: () => false, update: signedIn, delete: adminOnly },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Closed", value: "closed" },
      ],
      admin: { position: "sidebar" },
    },
    { name: "name", type: "text", required: true, admin: { readOnly: true } },
    { name: "email", type: "email", required: true, admin: { readOnly: true } },
    { name: "phone", type: "text", admin: { readOnly: true } },
    { name: "topic", label: "Area of interest", type: "text", admin: { readOnly: true } },
    { name: "message", type: "textarea", required: true, admin: { readOnly: true } },
    { name: "notes", label: "Internal notes", type: "textarea", admin: { description: "Only visible in the admin panel." } },
  ],
};
