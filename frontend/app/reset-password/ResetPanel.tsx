"use client";

import Link from "next/link";
import { useState } from "react";
import { AccountShell } from "@/components/account/AccountShell";
import { AccountForm, Field } from "@/components/account/Form";
import styles from "@/components/account/Account.module.css";
import { callAccounts, rememberMember } from "@/lib/member";

export function ResetPanel() {
  const [done, setDone] = useState(false);
  return (
    <AccountShell title={done ? "All set" : "New password"}>
      {done ? (
        <>
          <p className={styles.text}>Your password has been changed. Log in with the new one.</p>
          <Link className={styles.submit} href="/login">Log in</Link>
        </>
      ) : (
        <AccountForm submit="Save password" action={async ({ password }) => {
          const token = new URLSearchParams(location.search).get("token") ?? "";
          const answer = await callAccounts("auth/reset-password", { token, password });
          if (!answer.ok) return answer.error;
          history.replaceState(null, "", "/reset-password");
          rememberMember(null);
          setDone(true);
          return null;
        }}>
          <Field name="password" label="New password" type="password" auto="new-password" min={12} max={128} hint="At least 12 characters." />
        </AccountForm>
      )}
    </AccountShell>
  );
}
