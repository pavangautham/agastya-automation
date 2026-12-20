"use client";

import { useEffect, useState } from "react";
import { Button, useAuth } from "@payloadcms/ui";

type Status = { empty: boolean; missingPhotos: number };

/**
 * Dashboard card for admins:
 * - empty CMS      → load the prototype's text and photos
 * - missing photos → re-upload starter photos whose files are not in storage
 * Hidden otherwise.
 */
export function StarterContent() {
  const { user } = useAuth<{ role?: string }>();
  const [status, setStatus] = useState<Status | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    fetch("/api/seed", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: Status | null) => setStatus(s))
      .catch(() => setStatus(null));
  }, [user?.role]);

  if (user?.role !== "admin") return null;
  if (state === "done") return <p style={{ marginBottom: "2rem" }}>{message}</p>;
  if (!status || (!status.empty && status.missingPhotos === 0)) return null;

  const repair = !status.empty;

  const run = async () => {
    setState("loading");
    try {
      const res = await fetch("/api/seed", { method: "POST", credentials: "include" });
      const text = await res.text();
      let json: { seeded?: boolean; repaired?: number; reason?: string; error?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        /* not JSON, e.g. a platform timeout page */
      }
      if (!res.ok) throw new Error(json.error || `Request failed (${res.status}): ${text.slice(0, 200)}`);
      setMessage(
        json.seeded
          ? "Starter content loaded. Refresh to see it."
          : json.repaired
            ? `${json.repaired} photo${json.repaired === 1 ? "" : "s"} re-uploaded. Refresh the website to see them.`
            : json.reason || "Nothing to do.",
      );
      setState("done");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong.");
      setState("error");
    }
  };

  return (
    <div style={{ marginBottom: "2rem", padding: "1.25rem 1.5rem", border: "1px solid var(--theme-elevation-150)", borderRadius: 4 }}>
      <h4 style={{ margin: 0 }}>{repair ? "Some photos are missing" : "New site?"}</h4>
      <p style={{ margin: "0.5rem 0 1rem" }}>
        {repair
          ? `${status.missingPhotos} starter photo${status.missingPhotos === 1 ? " is" : "s are"} listed in Media but missing from storage. Re-upload them from the prototype.`
          : "Load the prototype's text and photos as a starting point. This only runs if no solutions exist yet."}
      </p>
      <Button onClick={run} disabled={state === "loading"} buttonStyle="secondary" size="small">
        {state === "loading" ? "Working…" : repair ? "Repair starter photos" : "Load starter content"}
      </Button>
      {state === "error" && <p style={{ color: "var(--theme-error-500)" }}>{message}</p>}
    </div>
  );
}
