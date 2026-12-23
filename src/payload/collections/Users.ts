import type { CollectionConfig } from "payload";
import { adminOnly, adminOnlyField } from "../access";
import { resetPasswordEmail } from "../email";
import { keepLastAdmin, keepLastAdminRole } from "../guards";

/**
 * Admin-panel accounts (2–3 people at Agastya).
 * - Admin:  everything, including managing users.
 * - Editor: website content and enquiries; cannot manage users.
 * The very first account created is always an Admin.
 */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "User", plural: "Users" },
  auth: {
    forgotPassword: {
      generateEmailSubject: () => "Reset your website admin password",
      generateEmailHTML: (args) => resetPasswordEmail(args?.token ?? ""),
    },
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role"],
    group: "Settings",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: adminOnly,
    delete: adminOnly,
    // Admins can edit anyone; everyone else only their own account.
    update: ({ req }) => {
      const user = req.user as { id: string | number; role?: string } | null;
      if (!user) return false;
      if (user.role === "admin") return true;
      return { id: { equals: user.id } };
    },
  },
  hooks: {
    beforeDelete: [keepLastAdmin],
    beforeChange: [
      keepLastAdminRole,
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", req });
          if (totalDocs === 0) data.role = "admin";
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      saveToJWT: true,
      access: { create: adminOnlyField, update: adminOnlyField },
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
      ],
      admin: {
        description: "Admins can also add and remove users.",
        // Hidden on the "create first user" screen: that account is always an Admin.
        condition: (_data, _sibling, { user }) => Boolean(user),
      },
    },
  ],
};
