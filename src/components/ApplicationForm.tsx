"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { packages, plans, site } from "@/data/site";
import { postJson } from "@/lib/api";
import { zar } from "@/lib/format";
import { Announcer, Area, Check, ErrorSummary, Field, FormState, Group, Msg, Submit, useField, useFormKit } from "./form/kit";
import { SignaturePad } from "./SignaturePad";

const STEPS = ["You", "Your training", "Health", "Guardian", "Agreements", "Check answers"] as const;
type Step = (typeof STEPS)[number];

const parq = [
  "Has a doctor ever said you have a heart condition, or that you should only do exercise a doctor recommends?",
  "Do you get chest pain during physical activity, or have you had chest pain in the past month?",
  "Do you lose your balance because of dizziness, or have you ever lost consciousness?",
  "Do you have a bone, joint or head injury that could be made worse by training?",
  "Are you currently taking medication for blood pressure or a heart condition?",
  "Do you know of any other reason you should not do hard physical training?",
];

const goals = ["Get fit", "Learn proper technique", "Self-defence", "Spar", "Compete as an amateur", "Turn professional"];

// Kept between reloads in this tab only (sessionStorage), and never the ID numbers, health answers, agreements or signature.
const DRAFT = "asb-apply-draft";
const PRIVATE = /^(idNumber|guardianId|parq\d|medicalAid|medicalAidNumber|principalMember|doctor|conditions|allergies|medication|injuries|healthConfirm|guardianConsent|agree\w+|signedName|company)$/;

function ageOn(dob: string) {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) age--;
  return age;
}

const longDate = (iso?: string) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" }) : "";

export function ApplicationForm() {
  const router = useRouter();
  const params = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const kit = useFormKit(formRef);
  const [step, setStep] = useState(0);
  const [minor, setMinor] = useState(false);
  const [hasAid, setHasAid] = useState(false);
  const [signature, setSignature] = useState("");
  const [review, setReview] = useState<Record<string, string>>({});
  const [returnToCheck, setReturnToCheck] = useState(false);
  const [restored, setRestored] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Safe to read the clock while rendering: useSearchParams makes this form render only in the browser,
  // so the pre-built HTML holds the Suspense fallback instead and there is no hydration mismatch.
  const today = new Date().toISOString().slice(0, 10);
  const planParam = params.get("plan");
  const initialPlan = plans.some((p) => p.id === planParam) ? planParam! : "intermediate";

  const steps = STEPS.filter((s) => s !== "Guardian" || minor);
  const current: Step = steps[Math.min(step, steps.length - 1)];
  const upcoming = steps[step + 1];
  const isLast = current === "Check answers";

  // Move focus to the step heading so screen readers and keyboards start at the top of each step.
  useEffect(() => {
    if (step === 0) return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Bring back what they'd typed if the tab reloaded mid-application.
  useEffect(() => {
    const form = formRef.current;
    let draft: Record<string, string[]> | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
    } catch {}
    if (!form || !draft) return;
    let any = false;
    for (const [name, vals] of Object.entries(draft)) {
      if (PRIVATE.test(name) || (name === "plan" && planParam)) continue;
      for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[name="${CSS.escape(name)}"]`)) {
        if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) el.checked = vals.includes(el.value);
        else el.value = vals[0] ?? "";
        any ||= vals.some(Boolean);
      }
    }
    const age = draft.dob?.[0] ? ageOn(draft.dob[0]) : null;
    setMinor(age !== null && age < 18);
    setRestored(any);
  }, [planParam]);

  function saveDraft() {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (!formRef.current) return;
      const out: Record<string, string[]> = {};
      for (const [k, v] of new FormData(formRef.current).entries()) {
        if (PRIVATE.test(k) || typeof v !== "string") continue;
        (out[k] ??= []).push(v);
      }
      try {
        sessionStorage.setItem(DRAFT, JSON.stringify(out));
      } catch {}
    }, 400);
  }

  function startOver() {
    formRef.current?.reset();
    try {
      sessionStorage.removeItem(DRAFT);
    } catch {}
    setMinor(false);
    setHasAid(false);
    setRestored(false);
    setStep(0);
  }

  function snapshot() {
    const flat: Record<string, string> = {};
    for (const [k, v] of new FormData(formRef.current!).entries()) flat[k] = flat[k] ? `${flat[k]}, ${v}` : String(v);
    setReview(flat);
  }

  function goTo(i: number) {
    kit.resetSummary();
    setError("");
    setStep(i);
  }

  function next() {
    setError("");
    if (!kit.validate(formRef.current?.querySelector<HTMLElement>(`[data-step="${current}"]`))) return;
    // A changed date of birth can make the applicant a minor: the guardian step comes first, then back to the check.
    const guardianName = formRef.current?.querySelector<HTMLInputElement>('[name="guardianName"]')?.value.trim();
    if (returnToCheck && minor && current !== "Guardian" && !guardianName) {
      goTo(steps.indexOf("Guardian"));
      return;
    }
    if (returnToCheck || upcoming === "Check answers") {
      snapshot();
      setReturnToCheck(false);
      goTo(steps.length - 1);
      return;
    }
    goTo(Math.min(step + 1, steps.length - 1));
  }

  function change(s: Step) {
    setReturnToCheck(true);
    goTo(steps.indexOf(s));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    if (!isLast) return next();
    setSending(true);
    setError("");
    const data: Record<string, string | string[]> = {};
    for (const [k, v] of new FormData(formRef.current!).entries()) {
      const val = String(v);
      if (k in data) data[k] = ([] as string[]).concat(data[k], val);
      else data[k] = val;
    }
    try {
      await postJson("/api/apply", { ...data, minor, signature });
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {}
      router.push("/apply/received/");
    } catch (err) {
      // Every answer stays as it was; only the message is new.
      setError((err as Error).message);
      setSending(false);
    }
  }

  const show = (s: Step) => (current === s ? undefined : true);
  const plan = plans.find((p) => p.id === review.plan);

  const check: { step: Step; rows: [string, string | undefined][] }[] = [
    {
      step: "You",
      rows: [
        ["Name", review.fullName],
        ["Date of birth", longDate(review.dob)],
        ["Cellphone", review.phone],
        ["Email", review.email],
        ["Address", review.address],
        ["Emergency contact", review.emergencyName && `${review.emergencyName}, ${review.emergencyPhone}`],
      ],
    },
    {
      step: "Your training",
      rows: [
        ["Plan", plan && `${plan.name}, ${zar(plan.price)} a month`],
        ["Start date", longDate(review.startDate)],
        ["Experience", review.experience],
        ["Goals", review.goals || "None picked"],
        ["Private coaching", review.privateInterest],
      ],
    },
    {
      step: "Health",
      rows: [
        ["Health check", [1, 2, 3, 4, 5, 6].some((i) => review[`parq${i}`] === "Yes") ? "Yes to at least one question" : "No to every question"],
        ["Medical aid", review.medicalAid || "None given"],
      ],
    },
    ...(minor
      ? [{ step: "Guardian" as Step, rows: [["Guardian", review.guardianName && `${review.guardianName} (${review.guardianRelationship})`]] as [string, string | undefined][] }]
      : []),
    {
      step: "Agreements",
      rows: [
        ["Photos and video", review.mediaConsent],
        ["Payment", review.payment],
        ["Signed by", review.signedName],
        ["Drawn signature", signature ? "Added" : "Not drawn"],
      ],
    },
  ];

  return (
    <FormState value={kit.state}>
      <form
        ref={formRef}
        onSubmit={onSubmit}
        {...kit.formProps}
        onChange={(e) => {
          kit.formProps.onChange(e);
          saveDraft();
        }}
        className="grid gap-10"
      >
        <div ref={topRef} tabIndex={-1} className="grid scroll-mt-28 gap-4 outline-none">
          {/* Where you are: every step named, the ones done in gold, the current one lit; on a phone, just the count. */}
          <ol className="form-track" aria-hidden>
            {steps.map((s, i) => (
              <li key={s} data-state={i < step ? "done" : i === step ? "now" : undefined}>
                {s}
              </li>
            ))}
          </ol>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="display display-md" aria-live="polite">{current}</h2>
            <p className="tnum small text-mute">
              Step {step + 1} of {steps.length}
            </p>
          </div>
          {restored && step === 0 && (
            <p className="form-note" role="status">
              We kept what you&apos;d entered in this tab. ID numbers, health answers and agreements are never kept.{" "}
              <button type="button" className="hover-line text-bone" onClick={startOver}>
                Start over
              </button>
            </p>
          )}
        </div>

        <ErrorSummary names={kit.summary} errors={kit.state.errors} onJump={kit.focusField} />

        {/* 1. You */}
        <section data-step="You" hidden={show("You")} className="grid gap-5">
          <h3 className="form-group">About you</h3>
          <Field label="Full name and surname" name="fullName" autoComplete="name" autoCapitalize="words" msg="Enter your full name and surname" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="ID or passport number"
              name="idNumber"
              maxLength={20}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              msg="Enter your ID or passport number"
            />
            <Field
              label="Date of birth"
              name="dob"
              type="date"
              autoComplete="bday"
              max={today || undefined}
              msg="Enter your date of birth"
              msgMax="Your date of birth can't be in the future"
              onChange={(e) => {
                const age = ageOn(e.target.value);
                setMinor(age !== null && age < 18);
              }}
            />
          </div>
          {minor && (
            <p className="form-note" role="status">
              You&apos;re under 18, so a parent or guardian will complete a consent step.
            </p>
          )}
          <h3 className="form-group">How to reach you</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Cellphone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} msg="Enter your cellphone number" />
            <Field
              label="Email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              msg="Enter your email"
              hint="We send a copy of your application here."
            />
          </div>
          <Field label="Physical address" name="address" autoComplete="street-address" maxLength={240} msg="Enter your physical address" />
          <h3 className="form-group">In an emergency</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Contact name" name="emergencyName" autoCapitalize="words" autoComplete="off" msg="Enter an emergency contact's name" />
            <Field
              label="Their number"
              name="emergencyPhone"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              maxLength={30}
              msg="Enter your emergency contact's number"
            />
          </div>
        </section>

        {/* 2. Training */}
        <section data-step="Your training" hidden={show("Your training")} className="grid gap-10">
          <Group legend="Which plan?" name="plan" msg="Choose a plan" hint="12-month agreement, then month to month. Cancel with 20 business days' notice.">
            {plans.map((p) => (
              <label key={p.id} className="choice">
                <input type="radio" name="plan" value={p.id} defaultChecked={p.id === initialPlan} required />
                <span className="flex flex-1 flex-wrap justify-between gap-2">
                  <span>
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-mute"> · {p.perWeek} classes a week</span>
                  </span>
                  <span className="tnum font-semibold text-gold">{zar(p.price)} a month</span>
                </span>
              </label>
            ))}
          </Group>

          <Group legend="Interested in private or small-group coaching?" name="privateInterest">
            <label className="choice"><input type="radio" name="privateInterest" value="No" defaultChecked /> <span>Not right now</span></label>
            <label className="choice"><input type="radio" name="privateInterest" value="One-on-one" /> <span>One-on-one (from {zar(packages[0].solo)} for 4 sessions)</span></label>
            <label className="choice"><input type="radio" name="privateInterest" value="Small group" /> <span>Small group (from {zar(packages[0].group)} per person)</span></label>
          </Group>

          <Field
            label="When would you like to start?"
            name="startDate"
            type="date"
            min={today || undefined}
            className="sm:max-w-xs"
            msg="Choose a start date"
            msgMin="Choose today or a later date"
          />

          <Group legend="Your boxing so far" name="experience" msg="Choose how much boxing you've done">
            <div className="grid gap-3 sm:grid-cols-2">
              {["Never boxed", "A few sessions", "Trained regularly before", "Have competed"].map((x) => (
                <label key={x} className="choice">
                  <input type="radio" name="experience" value={x} required /> <span>{x}</span>
                </label>
              ))}
            </div>
          </Group>

          <Group legend={<>What do you want from boxing? <span className="font-normal text-mute">Pick any.</span></>} name="goals">
            <div className="grid gap-3 sm:grid-cols-2">
              {goals.map((g) => (
                <label key={g} className="choice"><input type="checkbox" name="goals" value={g} /> <span>{g}</span></label>
              ))}
            </div>
          </Group>

          <Area
            label="Why boxing, and why now?"
            name="why"
            minLength={20}
            rows={4}
            msg="Tell us why boxing, and why now"
            hint="A few honest sentences. The coach reads this first."
          />

          <Field label="How did you hear about us?" name="referral" required={false} />
        </section>

        {/* 3. Health */}
        <section data-step="Health" hidden={show("Health")} className="grid gap-10">
          <p className="text-bone/75">
            The coaches use this to keep you safe. Only academy management and coaches see it.
          </p>
          <fieldset className="field-group">
            <legend className="field-group-legend">Health check</legend>
            <div className="border-t border-line">
              {parq.map((q, i) => (
                <ParqRow key={q} n={i + 1} q={q} />
              ))}
            </div>
            <p className="field-msg">If you answer yes to any of these, a coach may ask for a doctor&apos;s clearance before you train.</p>
          </fieldset>

          <div className="grid gap-5">
            <label className="check">
              <input type="checkbox" checked={hasAid} onChange={(e) => setHasAid(e.target.checked)} />
              <span className="text-bone/85">I have medical aid</span>
            </label>
            {hasAid && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Medical aid provider" name="medicalAid" required={false} />
                <Field label="Membership number" name="medicalAidNumber" required={false} autoComplete="off" />
                <Field label="Principal member" name="principalMember" required={false} />
                <Field label="Doctor's name and number" name="doctor" required={false} />
              </div>
            )}
          </div>

          <div className="grid gap-5">
            <h3 className="form-group">Anything a coach should know</h3>
            <Area label="Known medical conditions" name="conditions" required={false} maxLength={1000} rows={2} />
            <Area label="Allergies" name="allergies" required={false} maxLength={1000} rows={2} />
            <Area label="Medication or supplements you take" name="medication" required={false} maxLength={1000} rows={2} />
            <Area label="Previous injuries or operations" name="injuries" required={false} maxLength={1000} rows={2} />
          </div>

          <Check name="healthConfirm" msg="Confirm your health information to continue">
            The information above is true and complete. I&apos;ll tell a coach if my health changes.
          </Check>
        </section>

        {/* 4. Guardian (under 18 only). Always in the form so a restored draft can fill it; only a step when the applicant is a minor. */}
        <section data-step="Guardian" hidden={show("Guardian")} className="grid gap-5">
          <p className="text-bone/75">To be completed by the applicant&apos;s parent or legal guardian.</p>
          <Field label="Guardian's full name" name="guardianName" autoCapitalize="words" autoComplete="off" msg="Enter the guardian's full name" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Guardian's ID number" name="guardianId" autoComplete="off" spellCheck={false} msg="Enter the guardian's ID number" />
            <Field label="Relationship to the applicant" name="guardianRelationship" msg="Enter the guardian's relationship to the applicant" hint="For example, mother or legal guardian." />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Guardian's cellphone" name="guardianPhone" type="tel" inputMode="tel" autoComplete="off" maxLength={30} msg="Enter the guardian's cellphone number" />
            <Field label="Guardian's email" name="guardianEmail" type="email" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false} msg="Enter the guardian's email" />
          </div>
          <Check name="guardianConsent" msg="Give consent as the parent or guardian to continue">
            I am the parent or legal guardian of the applicant. I consent to them training at {site.name}, and I accept the membership
            agreement, indemnity and code of conduct on their behalf.
          </Check>
        </section>

        {/* 5. Agreements */}
        <section data-step="Agreements" hidden={show("Agreements")} className="grid gap-10">
          <div className="grid gap-4">
            {[
              ["agreeMembership", "I have read and accept the", "membership agreement", "/terms/#agreement", ", including the 12-month initial term and 20 business days' notice to cancel."],
              ["agreeIndemnity", "I have read and accept the", "participant indemnity", "/terms/#indemnity", ". I understand boxing carries a risk of injury."],
              ["agreeConduct", "I will follow the", "code of conduct", "/terms/#conduct", ", including the rules about firearms and World Risk staff."],
              ["agreePremises", "I understand the", "premises disclaimer", "/terms/#premises", ": World Risk is not liable for injury or loss on the premises."],
              ["agreePrivacy", "I consent to my information, including health details, being processed as described in the", "privacy policy", "/privacy/", "."],
            ].map(([name, pre, link, href, post]) => (
              <Check key={name} name={name} msg={`Accept the ${link} to continue`}>
                {pre}{" "}
                <Link href={href} target="_blank" className="link text-bone">{link}</Link>
                {post}
              </Check>
            ))}
          </div>

          <Group legend="Photos and video" name="mediaConsent" msg="Choose whether we may use photos or video of you">
            <label className="choice"><input type="radio" name="mediaConsent" value="I consent" required /> <span>You may use photos or video of me on the academy&apos;s website and social media.</span></label>
            <label className="choice"><input type="radio" name="mediaConsent" value="I do not consent" required /> <span>Please don&apos;t use photos or video of me.</span></label>
          </Group>

          <Group legend="How will you pay your monthly fee?" name="payment" msg="Choose how you'll pay">
            <label className="choice">
              <input type="radio" name="payment" value="Debit order" required />
              <span className="grid gap-1">
                <span>Debit order</span>
                <span className="small text-mute">You&apos;ll sign the debit order mandate at the gym. We don&apos;t collect bank details online.</span>
              </span>
            </label>
            <label className="choice"><input type="radio" name="payment" value="EFT" required /> <span>EFT, before the 1st of each month</span></label>
            <label className="choice"><input type="radio" name="payment" value="Cash" required /> <span>Cash at the gym, before the 1st of each month</span></label>
          </Group>

          <div className="grid gap-5">
            <h3 className="form-group">Signature</h3>
            <Field
              label={minor ? "Guardian's full name, as signature" : "Type your full name as your signature"}
              name="signedName"
              autoCapitalize="words"
              autoComplete="off"
              msg="Type your full name to sign"
            />
            <SignaturePad onChange={setSignature} />
            <p className="field-msg">
              Drawing a signature is optional. Typing your name and submitting this form is your electronic signature. The date is recorded when you submit.
            </p>
          </div>
        </section>

        {/* 6. Check answers: each part with a way back to change it. */}
        <section data-step="Check answers" hidden={show("Check answers")} className="grid gap-8">
          <p className="text-bone/75">Check your answers before you send them. Change takes you back to that step.</p>
          <div className="grid gap-8">
            {check.map((part) => (
              <div key={part.step} className="check-part">
                <div className="flex items-baseline justify-between gap-4 pb-3">
                  <h3 className="font-semibold text-gold-hi">{part.step}</h3>
                  <button type="button" className="hover-line small text-bone" onClick={() => change(part.step)}>
                    Change<span className="sr-only"> {part.step.toLowerCase()}</span>
                  </button>
                </div>
                <dl className="check-list">
                  {part.rows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="form-note">
            What happens next: a coach reads your application and contacts you to arrange your first session. Nothing is charged until you&apos;re accepted.
          </p>
        </section>

        {/* Honeypot */}
        <label className="absolute -left-[9999px]" aria-hidden>
          Leave this empty
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>

        {error && (
          <p className="form-alert" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap-reverse items-center justify-between gap-4 border-t border-line pt-8">
          {step > 0 && !returnToCheck ? (
            <button type="button" className="btn btn-line" onClick={() => goTo(step - 1)}>
              Back
            </button>
          ) : (
            <span />
          )}
          <Submit sending={sending} sendingLabel="Sending application">
            {isLast ? "Submit application" : returnToCheck ? "Save and check answers" : <>Continue<span className="max-sm:hidden">&nbsp;to {upcoming}</span></>}
          </Submit>
        </div>
        <Announcer text={kit.announce} />
      </form>
    </FormState>
  );
}

function ParqRow({ n, q }: { n: number; q: string }) {
  const id = useId();
  const name = `parq${n}`;
  const { err } = useField(name);
  return (
    <div className="parq-row" data-state={err ? "invalid" : undefined}>
      <p id={`${id}-q`} className="text-bone/85">{q}</p>
      <div
        className="flex gap-2"
        role="radiogroup"
        aria-labelledby={`${id}-q`}
        aria-describedby={err ? `${id}-m` : undefined}
        data-msg={`Answer health question ${n}, yes or no`}
      >
        {["No", "Yes"].map((v) => (
          <label key={v} className="choice !py-2.5">
            <input type="radio" name={name} value={v} required /> <span>{v}</span>
          </label>
        ))}
      </div>
      {err && (
        <div className="sm:col-span-2">
          <Msg id={`${id}-m`} err={err} />
        </div>
      )}
    </div>
  );
}
