"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { postJson } from "@/lib/api";
import { Announcer, Area, ErrorSummary, Field, FormState, Group, Submit, useFormKit } from "./form/kit";

const topics = ["Classes", "Juniors", "Private coaching", "A store order", "Something else"];

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const kit = useFormKit(formRef);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    setError("");
    if (!kit.validate(form)) return;
    setState("sending");
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      await postJson("/api/contact", data);
      setSentTo(data.name.trim().split(/\s+/)[0] ?? "");
      setState("sent");
    } catch (err) {
      // Everything they typed stays put.
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="form-done" role="status">
        <span className="icon-ring" aria-hidden>
          <svg viewBox="0 0 16 16" className="h-4 w-4">
            <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="display display-md">Message sent{sentTo ? `, ${sentTo}` : ""}.</h3>
        <p className="max-w-md text-bone/75">Thanks. A coach will get back to you, usually within a working day.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
          <Link href="/apply/" className="btn btn-primary">Apply to train</Link>
          <button type="button" className="hover-line text-bone/80" onClick={() => setState("idle")}>
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <FormState value={kit.state}>
      <form ref={formRef} onSubmit={onSubmit} {...kit.formProps} className="grid gap-7">
        <ErrorSummary names={kit.summary} errors={kit.state.errors} onJump={kit.focusField} />

        <Group legend={<>What&apos;s it about? <span className="font-normal text-mute">Optional</span></>} name="topic">
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <label key={t} className="pill-choice">
                <input type="radio" name="topic" value={t} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </Group>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" autoComplete="name" autoCapitalize="words" maxLength={120} msg="Enter your name" />
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            inputMode="email"
            msg="Enter your email, so a coach can reply"
          />
        </div>
        <Field
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required={false}
          maxLength={30}
          hint="Add it if you'd rather we called or WhatsApped."
        />
        <Area
          label="Message"
          name="message"
          maxLength={3000}
          rows={5}
          msg="Write your message"
          hint="Your question, and anything that helps us answer it: age, experience, the item and size."
        />

        {/* Honeypot: hidden from people, often filled in by bots. */}
        <label className="absolute -left-[9999px]" aria-hidden>
          Leave this empty
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>

        {error && (
          <p className="form-alert" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-7">
          <Submit sending={state === "sending"}>Send message</Submit>
          <p className="small text-mute">A coach replies, usually within a working day.</p>
        </div>
        <Announcer text={kit.announce} />
      </form>
    </FormState>
  );
}
