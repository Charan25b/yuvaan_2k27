export const FORMSPREE_ENDPOINT = "https://formspree.io/f/xjyrpvoz";

export type ContactDraft = {
  name: string;
  email: string;
  college: string;
  category: string;
  message: string;
};

export type ContactFieldErrors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactDraft(draft: ContactDraft): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = draft.name.trim();
  const email = draft.email.trim();
  const message = draft.message.trim();

  if (!name) {
    errors.name = "Please enter your full name.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!message) {
    errors.message = "Please enter your message.";
  }

  return errors;
}

type FormspreeErrorResponse = {
  ok?: boolean;
  error?: string;
  errors?: Array<{ message?: string }>;
};

export type SubmitContactResult =
  | { ok: true }
  | { ok: false; error: string };

export async function submitContactInquiry(
  draft: ContactDraft,
  categoryLabel?: string,
): Promise<SubmitContactResult> {
  const name = draft.name.trim();
  const email = draft.email.trim();
  const college = draft.college.trim();
  const category = (categoryLabel ?? draft.category).trim();
  const message = draft.message.trim();

  const formData = new FormData();
  formData.append("name", name);
  formData.append("email", email);
  formData.append("_replyto", email);
  formData.append("college", college);
  formData.append("category", category);
  formData.append("message", message);
  formData.append("_subject", `Yuvaan 2027 Inquiry: ${category}`);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as FormspreeErrorResponse | null;

    if (!response.ok || data?.ok === false) {
      const detailedError = data?.errors
        ?.map((item) => item.message?.trim())
        .filter((item): item is string => Boolean(item))
        .join(" ");

      return {
        ok: false,
        error:
          detailedError ||
          data?.error ||
          "We could not send your message right now. Your details are still here—please try again.",
      };
    }

    return { ok: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        error:
          "The request timed out before confirmation. Your details are still here—please try again.",
      };
    }

    return {
      ok: false,
      error:
        "A network error prevented your message from sending. Your details are still here—please try again.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
