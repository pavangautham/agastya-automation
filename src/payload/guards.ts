import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeDeleteHook, type PayloadRequest } from "payload";

/** Shown to the person in the admin instead of "Something went wrong". */
const refuse = (message: string) => new APIError(message, 400, null, true);

/** True if `id` is stored under any image or video field of the homepage. */
function usesMedia(value: unknown, id: string): boolean {
  if (Array.isArray(value)) return value.some((v) => usesMedia(v, id));
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(([key, v]) =>
    /image|video/i.test(key) && v !== null && typeof v !== "object" ? String(v) === id : usesMedia(v, id),
  );
}

/**
 * Photos in use cannot be deleted. Payload removes the file before the
 * database refuses the delete, which would leave a broken photo on the site.
 */
export const keepMediaInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const where = { image: { equals: id } };
  const [projects, solutions, homepage] = await Promise.all([
    req.payload.find({ collection: "projects", where, depth: 0, limit: 5, req }),
    req.payload.find({ collection: "solutions", where, depth: 0, limit: 5, req }),
    req.payload.findGlobal({ slug: "homepage", depth: 0, req }),
  ]);
  const places = [
    ...projects.docs.map((d) => `the project "${d.title}"`),
    ...solutions.docs.map((d) => `the solution "${d.title}"`),
    ...(usesMedia(homepage, String(id)) ? ["the Homepage"] : []),
  ];
  if (places.length) {
    throw refuse(`This file is used by ${places.join(", ")}. Choose a different one there first, then delete it.`);
  }
};

async function isLastAdmin(id: string | number, req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: "users",
    where: { role: { equals: "admin" } },
    depth: 0,
    limit: 2,
    req,
  });
  return docs.length === 1 && String(docs[0].id) === String(id);
}

const LAST_ADMIN = "This is the only Admin. Make someone else an Admin first, or nobody could manage users.";

export const keepLastAdmin: CollectionBeforeDeleteHook = async ({ id, req }) => {
  if (await isLastAdmin(id, req)) throw refuse(LAST_ADMIN);
};

export const keepLastAdminRole: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === "update" && originalDoc?.role === "admin" && data.role && data.role !== "admin") {
    if (await isLastAdmin(originalDoc.id, req)) throw refuse(LAST_ADMIN);
  }
  return data;
};
