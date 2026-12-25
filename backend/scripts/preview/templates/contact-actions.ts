type Result = { ok: true } | { ok: false; error: string };

export async function sendInquiry(id: string, draft: unknown): Promise<Result> {
  const unsure = { ok: false as const, error: "Could not confirm receipt. Your message is still here. Please try again." };
  try {
    const token = await fetch("/api/v1/auth/csrf-token", { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!token.ok) return unsure;
    const { data } = await token.json();
    const response = await fetch("/api/v1/contact-inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": data.csrfToken, "Idempotency-Key": id },
      body: JSON.stringify(draft),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    if (response.ok && result.success === true && result.data?.id === id) return { ok: true };
    return result.error?.message ? { ok: false, error: result.error.message } : unsure;
  } catch {
    return unsure;
  }
}
