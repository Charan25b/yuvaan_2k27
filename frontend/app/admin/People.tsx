"use client";

import { useActionState, useState, useTransition } from "react";
import type { Admin } from "@/lib/server/auth";
import { addStaff, changePassword, removeStaff, setStaffPassword, type Result } from "./actions";
import styles from "./admin.module.css";
import { Input, Problem } from "./Gate";
import type { Staff } from "./page";
import { attempt, Head, useTools } from "./shared";

export function People({ admin, staff }: { admin: Admin; staff: Staff[] }) {
  const { toast, ask } = useTools();
  const [busy, start] = useTransition();
  const [resetting, setResetting] = useState("");
  const [problem, setProblem] = useState("");
  const [added, add, adding] = useActionState(async (_last: Result | null, form: FormData) => {
    const result = await attempt(addStaff(null, form));
    if (result.ok) toast(`${form.get("name")} can sign in now`);
    return result;
  }, null);
  const [changed, change, changing] = useActionState(async (_last: Result | null, form: FormData) => {
    const result = await attempt(changePassword(null, form));
    if (result.ok) toast("Your password is changed");
    return result;
  }, null);
  return (
    <>
      <Head title="Staff and account" />
      {admin.role === "owner" && (
        <>
          <section className={styles.block}>
            <h2>Staff</h2>
            <ul className={styles.lines}>
              {staff.map((person) => (
                <li key={person.id}>
                  <p><strong>{person.name}{person.id === admin.id && " (you)"}</strong><span>{person.email}, {person.role}</span></p>
                  {person.id !== admin.id && (
                    <>
                      <button type="button" className={styles.plain} aria-expanded={resetting === person.id} aria-label={`New password for ${person.name}`} onClick={() => { setResetting(resetting === person.id ? "" : person.id); setProblem(""); }}>New password</button>
                      <button type="button" className={styles.plain} disabled={busy} aria-label={`Remove ${person.name}`} onClick={async () => {
                        if (!await ask({ title: `Remove ${person.name}?`, text: "They are signed out and cannot get back in. Their edits stay on the website.", action: "Remove" })) return;
                        start(async () => { const result = await attempt(removeStaff(person.id)); toast(result.ok ? `${person.name} was removed` : result.error, !result.ok); });
                      }}>Remove</button>
                    </>
                  )}
                  {resetting === person.id && (
                    <form className={styles.inline} action={(form) => start(async () => {
                      const result = await attempt(setStaffPassword(person.id, String(form.get("password"))));
                      if (!result.ok) return setProblem(result.error);
                      setResetting("");
                      toast(`${person.name} has a new password`);
                    })}>
                      <Input name="password" label={`New password for ${person.name}`} type="password" auto="new-password" min={10} state={null} hint={problem || "At least 10 characters. Send it to them yourself."} />
                      <button className={styles.primary} disabled={busy}>Set password</button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.block}>
            <h2>Add someone</h2>
            <form className={styles.stack} action={add}>
              <Input name="name" label="Name" auto="off" state={added} />
              <Input name="email" label="Email" type="email" auto="off" state={added} />
              <Input name="password" label="Starting password" type="password" auto="new-password" min={10} state={added} hint="At least 10 characters. Send it to them yourself." />
              <label className={styles.field}><span>Role</span>
                <select name="role" defaultValue="editor"><option value="editor">Editor: edits the website and reads messages</option><option value="owner">Owner: also manages staff</option></select>
              </label>
              <Problem state={added} />
              <button className={styles.primary} disabled={adding}>{adding ? "Adding…" : "Add person"}</button>
            </form>
          </section>
        </>
      )}
      <section className={styles.block}>
        <h2>Your password</h2>
        <form className={styles.stack} action={change}>
          <Input name="current" label="Current password" type="password" auto="current-password" state={changed} />
          <Input name="password" label="New password" type="password" auto="new-password" min={10} state={changed} hint="At least 10 characters. Other devices are signed out." />
          <Problem state={changed} />
          <button className={styles.primary} disabled={changing}>{changing ? "Changing…" : "Change password"}</button>
        </form>
      </section>
    </>
  );
}
