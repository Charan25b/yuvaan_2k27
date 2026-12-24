"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountShell } from "@/components/account/AccountShell";
import { AccountForm } from "@/components/account/Form";
import styles from "@/components/account/Account.module.css";
import { callAccounts, logOut, rememberMember, type Member } from "@/lib/member";

export function AccountPanel() {
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    callAccounts<{ user: Member }>("auth/me").then((answer) => {
      if (!current) return;
      if (answer.ok) {
        rememberMember(answer.data.user.name);
        setMember(answer.data.user);
      } else if (answer.status === 401) {
        rememberMember(null);
        router.replace("/login");
      } else setError(answer.error);
    });
    return () => { current = false; };
  }, [router]);

  return (
    <AccountShell title="Your account">
      {error && <p className={styles.problem} role="alert">{error}</p>}
      {!member && !error && <p className={styles.text} role="status">Loading your account…</p>}
      {member && (
        <>
          <dl className={styles.details}>
            <div><dt>Name</dt><dd>{member.name}</dd></div>
            <div><dt>Email</dt><dd>{member.email}</dd></div>
          </dl>
          <AccountForm submit="Log out" action={async () => {
            const answer = await logOut();
            if (!answer.ok) return answer.error;
            router.push("/");
            return null;
          }} />
        </>
      )}
    </AccountShell>
  );
}
