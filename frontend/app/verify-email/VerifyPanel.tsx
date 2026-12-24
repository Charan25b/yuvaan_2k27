"use client";

import Link from "next/link";
import { useState } from "react";
import { AccountShell } from "@/components/account/AccountShell";
import { AccountForm } from "@/components/account/Form";
import styles from "@/components/account/Account.module.css";
import { callAccounts } from "@/lib/member";

export function VerifyPanel() {
  const [done, setDone] = useState(false);
  return (
    <AccountShell title={done ? "You're in" : "Confirm email"}>
      {done ? (
        <>
          <p className={styles.text}>Your email is confirmed. You can log in now.</p>
          <Link className={styles.submit} href="/login">Log in</Link>
        </>
      ) : (
        <>
          <p className={styles.text}>Press the button to finish creating your account.</p>
          <AccountForm submit="Confirm my email" action={async () => {
            const token = new URLSearchParams(location.search).get("token") ?? "";
            const answer = await callAccounts("auth/verify-email", { token });
            if (!answer.ok && answer.status !== 409) return answer.error;
            history.replaceState(null, "", "/verify-email");
            setDone(true);
            return null;
          }} />
          <Link className={styles.link} href="/login">Need a new link? Sign up again with the same email.</Link>
        </>
      )}
    </AccountShell>
  );
}
