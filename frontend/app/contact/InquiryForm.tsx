"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { CONTACT_LIST, TOPIC_LIST } from "@/lib/data/contact";
import { sendInquiry } from "./actions";
import { TopicIcon } from "./TopicIcon";
import s from "./contact.module.css";

const EMPTY = { name: "", email: "", college: "", category: "GENERAL", message: "" };

export function InquiryForm() {
  const text = usePage("contact");
  const edited = useItems("topics", TOPIC_LIST);
  const topics = edited.length ? edited : TOPIC_LIST;
  const inbox = useItems("contacts", CONTACT_LIST)[0]?.emails[0];
  const attempt = useRef<{ body: string; id: string } | null>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const topic = topics.find((item) => item.id === form.category) ?? topics[topics.length - 1];
  const sending = state === "sending";

  useEffect(() => {
    if (state === "sent") thanks.current?.focus();
  }, [state]);

  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setState("sending");
    setError("");
    const draft = { ...form, category: topic.id };
    const body = JSON.stringify(draft);
    if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() };
    try {
      const result = await sendInquiry(attempt.current.id, draft);
      if (result.ok) {
        attempt.current = null;
        setForm(EMPTY);
        setState("sent");
        return;
      }
      setError(result.error);
    } catch {
      setError("Your message could not be sent. It is still here, so please try again.");
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div className={s.thanks} data-open="title">
        <h3 ref={thanks} tabIndex={-1}>{text.thanksTitle}</h3>
        <p>{text.thanksText}</p>
        <button type="button" onClick={() => setState("idle")}>Write another</button>
      </div>
    );
  }

  const mail = `mailto:${inbox}?subject=${encodeURIComponent("Yuvaan inquiry")}&body=${encodeURIComponent(form.message)}`;
  return (
    <form className={s.form} onSubmit={submit} aria-busy={sending}>
      <fieldset disabled={sending}>
        <label>Full name
          <input name="name" type="text" required maxLength={100} autoComplete="name" value={form.name} onChange={change} />
        </label>
        <label>Email address
          <input name="email" type="email" required maxLength={254} autoComplete="email" value={form.email} onChange={change} />
        </label>
        <label className={s.full}><span>College or organization <small>(optional)</small></span>
          <input name="college" type="text" maxLength={200} autoComplete="organization" value={form.college} onChange={change} />
        </label>
        <div className={s.topics} role="radiogroup" aria-labelledby="topic-label">
          <span id="topic-label">What is it about?</span>
          <div>
            {topics.map((item) => (
              <label key={item.id}>
                <input type="radio" name="category" value={item.id} checked={item.id === topic.id} onChange={change} />
                <TopicIcon type={item.icon} className={item.color} />
                {item.label}
              </label>
            ))}
          </div>
        </div>
        <label className={s.full}>Message
          <textarea name="message" rows={5} required maxLength={5000} value={form.message} onChange={change} />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className={s.error}>
          {error}{inbox && <> You can also <a href={mail}>email us</a>.</>}
        </p>
      )}
      <div className={s.send}>
        <button type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
        <p>{text.formNote}</p>
      </div>
    </form>
  );
}
