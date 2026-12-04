"use client";

import { useEffect, useState } from "react";

import { publishForm } from "@/lib/forms-api";
import type { Form } from "@/types/form";

export type ShareLinkStatus = "loading" | "ready" | "error";

/**
 * The public link for a published form (/f/{slug}) plus a copy action.
 * Used by the "Your form is live" page and the results header.
 *
 * Pass enabled=false for drafts/closed forms: they have no link to share,
 * and we must not call publish on them.
 */
export function useShareLink(form: Form, enabled = true) {
  // The slug comes from publishing (POST /forms/{id}/publish). Forms that
  // were published some other way (e.g. seeded) can have none yet.
  const [slug, setSlug] = useState(form.share_slug);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!enabled || slug) return;
    let cancelled = false;
    // Publish is idempotent ("repeated calls keep the same slug"), so
    // calling it on a published form just hands back its share slug.
    publishForm(form.form_id)
      .then((published) => {
        if (!cancelled) setSlug(published.share_slug);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, slug, form.form_id]);

  // Only used in client components after data has loaded, so window exists
  const shareLink = slug ? `${window.location.origin}/f/${slug}` : "";
  const status: ShareLinkStatus = slug ? "ready" : failed ? "error" : "loading";

  /** Resolves true if the link reached the clipboard. */
  async function copy(): Promise<boolean> {
    if (!shareLink) return false;
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch {
      // Clipboard blocked (permissions, or a non-HTTPS page)
      return false;
    }
  }

  return { shareLink, status, copied, copy };
}
