"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useItems } from "@/components/content/ContentProvider";
import { CONTACT_LIST } from "@/lib/data/contact";
import { sendInquiry } from "./actions";

type Draft = { name: string; email: string; college: string; category: string; message: string };

export function InquiryForm({ draft, onAccepted, children }: {
  draft: Draft;
  onAccepted: () => void;
  children: ReactNode;
}) {
  const attempt = useRef<{ body: string; id: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const inbox = useItems("contacts", CONTACT_LIST)[0]?.emails[0];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const body = JSON.stringify(draft);
    if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() };
    try {
      const result = await sendInquiry(attempt.current.id, draft);
      if (result.ok) onAccepted();
      else setError(result.error);
    } catch {
      setError("Your message could not be sent. It is still here, so please try again.");
    } finally {
      setSending(false);
    }
  }

  const mail = `mailto:${inbox}?subject=${encodeURIComponent("Yuvaan inquiry")}&body=${encodeURIComponent(draft.message)}`;
  return (
    <form onSubmit={submit} aria-busy={sending}>
      <fieldset className="min-w-0 space-y-5" disabled={sending}>{children}</fieldset>
      {sending && <p role="status" className="mt-4 text-sm text-pink-100">Sending your message…</p>}
      {error && (
        <p role="alert" className="mt-4 border-2 border-[#facc15] bg-[#1f0d3d] p-4 text-sm leading-relaxed text-white">
          {error}{inbox && <> You can also <a className="font-bold text-[#facc15] underline underline-offset-4" href={mail}>email us</a>.</>}
        </p>
      )}
    </form>
  );
}
