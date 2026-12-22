"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  submitContactInquiry,
  validateContactDraft,
  type ContactDraft,
  type ContactFieldErrors,
} from "@/lib/contactForm";

const INITIAL_DRAFT: ContactDraft = {
  name: "",
  email: "",
  college: "",
  category: "Event Participation & Registration",
  message: "",
};

export function ContactInquiryForm() {
  const [draft, setDraft] = useState<ContactDraft>(INITIAL_DRAFT);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const errors = validateContactDraft(draft);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the highlighted fields before sending.");
      if (errors.name) nameRef.current?.focus();
      else if (errors.email) emailRef.current?.focus();
      else if (errors.message) messageRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setSubmitError("");

    try {
      const result = await submitContactInquiry(draft, draft.category);
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      setDraft(INITIAL_DRAFT);
      setSubmitted(true);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-6 rounded-xl border-2 border-[var(--color-border-dark)] bg-[var(--color-cream-canvas)] p-6 text-center comic-shadow-sm"
      >
        <p className="text-xs font-black uppercase tracking-wider text-[var(--color-ember)]">
          Message Received
        </p>
        <h3 className="mt-1 text-lg font-black uppercase text-[var(--color-text-dark)]">
          Thank you for contacting Yuvaan
        </h3>
        <p className="mt-2 text-xs font-medium text-[var(--color-text-muted)]">
          Our team will get back to you as soon as possible.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setSubmitted(false)}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="mt-6 flex flex-col gap-4 text-xs font-bold"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="inquiry-name"
            className="block text-[var(--color-text-dark)] mb-1 uppercase tracking-wide"
          >
            Your Full Name
          </label>
          <input
            ref={nameRef}
            id="inquiry-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "inquiry-name-error" : undefined}
            value={draft.name}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, name: event.target.value }));
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-cream-canvas)] border-2 border-[var(--color-border-dark)] comic-shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-ember)] disabled:opacity-60"
          />
          {fieldErrors.name && (
            <p id="inquiry-name-error" role="alert" className="mt-1 text-red-600">
              {fieldErrors.name}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="inquiry-email"
            className="block text-[var(--color-text-dark)] mb-1 uppercase tracking-wide"
          >
            Email Address
          </label>
          <input
            ref={emailRef}
            id="inquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "inquiry-email-error" : undefined}
            value={draft.email}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, email: event.target.value }));
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-cream-canvas)] border-2 border-[var(--color-border-dark)] comic-shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-ember)] disabled:opacity-60"
          />
          {fieldErrors.email && (
            <p id="inquiry-email-error" role="alert" className="mt-1 text-red-600">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="inquiry-college"
            className="block text-[var(--color-text-dark)] mb-1 uppercase tracking-wide"
          >
            College / Organization
          </label>
          <input
            id="inquiry-college"
            name="college"
            type="text"
            autoComplete="organization"
            disabled={isSubmitting}
            value={draft.college}
            onChange={(event) => setDraft((prev) => ({ ...prev, college: event.target.value }))}
            placeholder="College or organization name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-cream-canvas)] border-2 border-[var(--color-border-dark)] comic-shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-ember)] disabled:opacity-60"
          />
        </div>
        <div>
          <label
            htmlFor="inquiry-category"
            className="block text-[var(--color-text-dark)] mb-1 uppercase tracking-wide"
          >
            Inquiry Topic
          </label>
          <select
            id="inquiry-category"
            name="category"
            disabled={isSubmitting}
            value={draft.category}
            onChange={(event) => setDraft((prev) => ({ ...prev, category: event.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-cream-canvas)] border-2 border-[var(--color-border-dark)] comic-shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-ember)] disabled:opacity-60"
          >
            <option>Event Participation &amp; Registration</option>
            <option>Corporate Sponsorship &amp; Stalls</option>
            <option>Campus Accommodation &amp; Travel</option>
            <option>Media &amp; Press Credentials</option>
            <option>Technical Platform Inquiry</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-message"
          className="block text-[var(--color-text-dark)] mb-1 uppercase tracking-wide"
        >
          Message Dispatch
        </label>
        <textarea
          ref={messageRef}
          id="inquiry-message"
          name="message"
          rows={4}
          required
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "inquiry-message-error" : undefined}
          value={draft.message}
          onChange={(event) => {
            setDraft((prev) => ({ ...prev, message: event.target.value }));
            if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
          }}
          placeholder="Write your question or request here..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--color-cream-canvas)] border-2 border-[var(--color-border-dark)] comic-shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-ember)] disabled:opacity-60"
        />
        {fieldErrors.message && (
          <p id="inquiry-message-error" role="alert" className="mt-1 text-red-600">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-lg border-2 border-red-600 bg-red-50 px-3.5 py-2.5 text-red-800"
        >
          {submitError}
        </div>
      )}

      {isSubmitting && (
        <p role="status" aria-live="polite" className="text-[var(--color-text-muted)]">
          Sending your message...
        </p>
      )}

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full justify-center text-sm font-black disabled:opacity-65"
        >
          {isSubmitting ? "Sending..." : "Dispatch Inquiry to Student Desk \u2192"}
        </Button>
      </div>
    </form>
  );
}
