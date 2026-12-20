"use client";

import { useEffect, useState } from "react";
import { Button, useAuth } from "@payloadcms/ui";

/**
 * Dashboard card shown to admins: loads the prototype's text and photos
 * into an empty CMS in one click. The server ignores it once content exists.
 */
export function StarterContent() {
  const { user } = useAuth<{ role?: string }>();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [empty, setEmpty] = useState(false);

  // Only offer starter content while the CMS has no solutions yet.
  useEffect(() => {
    if (user?.role !== "admin") return;
    fetch("/api/solutions?limit=1&depth=0", { credentials: "include" })
      .then((r) => r.json())
      .then((d: { totalDocs?: number }) => setEmpty(d.totalDocs === 0))
      .catch(() => setEmpty(false));
  }, [user?.role]);

  if (user?.role !== "admin" || (!empty && state !== "done") || state === "done") {
    return state === "done" ? <p style={{ marginBottom: "2rem" }}>{message}</p> : null;
  }

  const run = async () => {
    setState("loading");
    try {
      const res = await fetch("/api/seed", { method: "POST", credentials: "include" });
      const text = await res.text();
      let json: { seeded?: boolean; reason?: string; error?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        /* not JSON, e.g. a platform timeout page */
      }
      if (!res.ok) throw new Error(json.error || `Request failed (${res.status}): ${text.slice(0, 200)}`);
      setMessage(json.seeded ? "Starter content loaded. Refresh to see it." : json.reason || "Nothing to do.");
      setState("done");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong.");
      setState("error");
    }
  };

  return (
    <div style={{ marginBottom: "2rem", padding: "1.25rem 1.5rem", border: "1px solid var(--theme-elevation-150)", borderRadius: 4 }}>
      <h4 style={{ margin: 0 }}>New site?</h4>
      <p style={{ margin: "0.5rem 0 1rem" }}>
        Load the prototype&apos;s text and photos as a starting point. This only runs if no solutions exist yet.
      </p>
      <Button onClick={run} disabled={state === "loading"} buttonStyle="secondary" size="small">
        {state === "loading" ? "Loading…" : "Load starter content"}
      </Button>
      {state === "error" && <p style={{ color: "var(--theme-error-500)" }}>{message}</p>}
    </div>
  );
}
