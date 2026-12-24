"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { callAccounts, rememberMember, sendSigned, useMemberName } from "@/lib/member";
import type { Registration } from "@/lib/registration";
import styles from "./OpenComicBookModal.module.css";

export function RegisterButton({ slug }: { slug: string }) {
  const member = useMemberName();
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  useEffect(() => {
    if (!member) return;
    let current = true;
    callAccounts<{ items: Registration[] }>("site/registrations/mine").then((answer) => {
      if (!current) return;
      if (answer.ok) setJoined(answer.data.items.some((item) => item.slug === slug));
      else if (answer.status === 401) rememberMember(null);
    });
    return () => { current = false; };
  }, [member, slug]);

  if (!member) return <Link className={styles.register} href={`/login?event=${encodeURIComponent(slug)}`}>Log in to register</Link>;
  if (joined) return <p className={styles.joined} role="status">You are registered</p>;
  return (
    <>
      <button type="button" className={styles.register} disabled={busy} onClick={() => start(async () => {
        setError("");
        const answer = await sendSigned<Registration>("site/registrations", { slug });
        if (answer.ok || answer.error.startsWith("You are already registered")) setJoined(true);
        else if (answer.status === 401) rememberMember(null);
        else setError(answer.error);
      })}>{busy ? "Registering…" : "Register"}</button>
      {error && <p className={styles.registerError} role="alert">{error}</p>}
    </>
  );
}
