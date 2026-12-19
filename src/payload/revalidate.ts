import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/** Cache tag for everything the public website reads from the CMS. */
export const CMS_TAG = "cms";

function refreshSite(context: Record<string, unknown>) {
  // The first-run seed writes content outside a request; nothing to refresh then.
  if (context.skipRevalidate) return;
  try {
    revalidateTag(CMS_TAG, { expire: 0 });
  } catch {
    // Called outside a Next.js request scope (e.g. a CLI script).
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  refreshSite(req.context);
  return doc;
};

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  refreshSite(req.context);
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  refreshSite(req.context);
  return doc;
};
