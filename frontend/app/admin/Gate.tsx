"use client";

import { useActionState, type ReactNode } from "react";
import { createOwner, signIn, type Result } from "./actions";
import styles from "./admin.module.css";

function Door({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.door}>
      <div className={styles.doorCard}>
        <p className={styles.brand}>Yuvaan</p>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return <Door title={title}><p>{children}</p></Door>;
}

type InputProps = { name: string; label: string; type?: string; auto: string; min?: number; hint?: string; state: Result | null; value?: string };

export function Input({ name, label, type = "text", auto, min, hint, state, value }: InputProps) {
  const wrong = state && !state.ok && state.field === name;
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input name={name} type={type} autoComplete={auto} minLength={min} maxLength={254} required defaultValue={value} aria-invalid={wrong || undefined} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Problem({ state }: { state: Result | null }) {
  return state && !state.ok ? <p className={styles.problem} role="alert">{state.error}</p> : null;
}

type Form = { state: Result | null; email: string; name: string };
const begin: Form = { state: null, email: "", name: "" };
const remember = (action: (state: Result | null, form: FormData) => Promise<Result>) => async (_last: Form, form: FormData): Promise<Form> => ({
  state: await action(null, form).catch(() => ({ ok: false as const, error: "The site could not be reached. Check your connection and try again." })),
  email: String(form.get("email") ?? ""),
  name: String(form.get("name") ?? ""),
});

export function SignIn() {
  const [{ state, email }, action, busy] = useActionState(remember(signIn), begin);
  return (
    <Door title="Sign in">
      <form action={action}>
        <Input name="email" label="Email" type="email" auto="username" state={state} value={email} key={email} />
        <Input name="password" label="Password" type="password" auto="current-password" state={state} />
        <Problem state={state} />
        <button className={styles.primary} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </Door>
  );
}

export function SetUp({ needsCode }: { needsCode: boolean }) {
  const [{ state, email, name }, action, busy] = useActionState(remember(createOwner), begin);
  return (
    <Door title="Create the owner account">
      <p>This account can edit the website and add other staff.</p>
      <form action={action}>
        {needsCode && <Input name="code" label="Setup code" type="password" auto="off" state={state} hint="The ADMIN_SETUP_CODE set for this site" />}
        <Input name="name" label="Your name" auto="name" state={state} value={name} key={`name ${name}`} />
        <Input name="email" label="Email" type="email" auto="username" state={state} value={email} key={`email ${email}`} />
        <Input name="password" label="Password" type="password" auto="new-password" min={10} state={state} hint="At least 10 characters" />
        <Problem state={state} />
        <button className={styles.primary} disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
      </form>
    </Door>
  );
}
