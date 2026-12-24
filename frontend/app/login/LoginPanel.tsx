"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountShell } from "@/components/account/AccountShell";
import { AccountForm, Field } from "@/components/account/Form";
import styles from "@/components/account/Account.module.css";
import { callAccounts, rememberMember, type Member } from "@/lib/member";

type View = "login" | "signup" | "forgot" | "sent";
const titles: Record<View, string> = { login: "Log in", signup: "Sign up", forgot: "Reset password", sent: "Check your email" };

export function LoginPanel() {
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [sent, setSent] = useState({ email: "", message: "", path: "" });
  const [closed, setClosed] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    callAccounts("health").then((answer) => { if (current && !answer.ok && answer.status >= 500) setClosed(answer.error); });
    return () => { current = false; };
  }, []);

  async function logIn({ email, password }: Record<string, string>) {
    const answer = await callAccounts<{ user: Member }>("auth/login", { email, password });
    if (!answer.ok) return answer.status === 401 ? "That email and password do not match, or the email is not confirmed yet." : answer.error;
    rememberMember(answer.data.user.name);
    const event = new URLSearchParams(window.location.search).get("event");
    router.push(event ? `/events?event=${encodeURIComponent(event)}` : "/account");
    return null;
  }

  const mail = (path: string) => async (values: Record<string, string>) => {
    const answer = await callAccounts(path, values);
    if (!answer.ok) return answer.error;
    setSent({ email: values.email, message: answer.data.message ?? "", path: path === "auth/register" ? "auth/resend-verification" : path });
    setView("sent");
    return null;
  };

  return (
    <AccountShell title={titles[view]} key={view}>
      {closed && <p className={styles.closed} role="status">{closed}</p>}
      {(view === "login" || view === "signup") && (
        <div className={styles.tabs}>
          <button type="button" aria-pressed={view === "login"} onClick={() => setView("login")}>Log in</button>
          <button type="button" aria-pressed={view === "signup"} onClick={() => setView("signup")}>Create account</button>
        </div>
      )}
      {view === "login" && (
        <AccountForm action={logIn} submit="Log in">
          <Field name="email" label="Email" type="email" auto="username" />
          <Field name="password" label="Password" type="password" auto="current-password" max={128} />
          <button type="button" className={styles.link} onClick={() => setView("forgot")}>Forgot your password?</button>
        </AccountForm>
      )}
      {view === "signup" && (
        <AccountForm action={mail("auth/register")} submit="Create account">
          <Field name="name" label="Name" auto="name" min={2} max={80} />
          <Field name="email" label="Email" type="email" auto="email" />
          <Field name="password" label="Password" type="password" auto="new-password" min={12} max={128} hint="At least 12 characters." />
        </AccountForm>
      )}
      {view === "forgot" && (
        <>
          <p className={styles.text}>Enter your email and we will send you a link to choose a new password.</p>
          <AccountForm action={mail("auth/forgot-password")} submit="Send link">
            <Field name="email" label="Email" type="email" auto="username" />
          </AccountForm>
        </>
      )}
      {view === "sent" && (
        <>
          <p className={styles.text}>{sent.message}</p>
          <p className={styles.text}>Sent to <b>{sent.email}</b>. The link works for 30 minutes. Look in spam if it is not there.</p>
          <AccountForm action={async () => {
            const answer = await callAccounts(sent.path, { email: sent.email });
            return answer.ok ? "Sent again." : answer.error;
          }} submit="Send again" />
        </>
      )}
      {(view === "forgot" || view === "sent") && (
        <button type="button" className={styles.link} onClick={() => setView("login")}>Back to log in</button>
      )}
    </AccountShell>
  );
}
