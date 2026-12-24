"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

type Kind = "question" | "quote" | "monthly" | "business";

export function ContactForm({ kind = "question", placeholder, button = "Send" }: { kind?: Kind; placeholder?: string; button?: string }) {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          message: fd.get("message"),
          website: fd.get("website") ?? "",
          page: path,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong. Try again.");
      setState("sent");
      window.va?.("event", { name: "Lead sent", data: { kind } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <div className="rounded-lg border border-pine/30 bg-pine-tint p-5">
        <p className="font-display text-[19px] font-semibold text-pine">Got it, thanks</p>
        <p className="mt-1 text-[15px] text-ink-soft">We reply the same day, usually within a few hours.</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div>
        <label htmlFor={`c-name-${kind}`} className="label">Name</label>
        <input id={`c-name-${kind}`} name="name" className="field" autoComplete="name" required minLength={2} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`c-email-${kind}`} className="label">Email</label>
          <input id={`c-email-${kind}`} name="email" type="email" className="field" autoComplete="email" />
        </div>
        <div>
          <label htmlFor={`c-phone-${kind}`} className="label">Phone (optional)</label>
          <input id={`c-phone-${kind}`} name="phone" type="tel" className="field" autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor={`c-msg-${kind}`} className="label">Message</label>
        <textarea id={`c-msg-${kind}`} name="message" rows={4} className="field" required minLength={5} placeholder={placeholder ?? "Dates, where you're headed, how many people…"} />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`c-web-${kind}`}>Leave this empty</label>
        <input id={`c-web-${kind}`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state === "error" && <p className="rounded-md bg-rust-tint px-3 py-2 text-[14px] text-rust">{error}</p>}
      <button type="submit" className="btn-brand py-3" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : button}
      </button>
    </form>
  );
}
