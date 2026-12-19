import type { Access, FieldAccess } from "payload";

type Role = "admin" | "editor";
type WithRole = { role?: Role | null } | null | undefined;

/** Any signed-in admin-panel user. */
export const signedIn: Access = ({ req }) => Boolean(req.user);

/** Only users with the Admin role. */
export const adminOnly: Access = ({ req }) => (req.user as WithRole)?.role === "admin";
export const adminOnlyField: FieldAccess = ({ req }) => (req.user as WithRole)?.role === "admin";

/** Public website content: anyone can read, signed-in users edit. */
export const publicRead: Access = () => true;
