"use client";

/**
 * The form kit behind the contact and apply forms.
 *
 * Validation follows one lifecycle on every field:
 * - nothing is marked while someone types into a field they haven't left yet;
 * - the first time they leave it, it's checked;
 * - an error clears the moment they come back to fix it (focus or first keystroke);
 * - a fixed field gets a quiet gold tick;
 * - the submit button is never disabled: pressing it checks everything, lists what's left and moves to the first gap.
 *
 * Fields stay uncontrolled (FormData reads them), so the kit only tracks names, errors and ticks.
 */

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
} from "react";

type FieldEl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Msgs = Record<string, string>;

const FIELDS = "input, textarea, select";
const isField = (t: EventTarget | null): t is FieldEl =>
  t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
const isToggle = (el: FieldEl): el is HTMLInputElement =>
  el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox");
const digits = (v: string) => v.replace(/\D/g, "");
const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** The fix for one field, or "" when it's fine. Messages lead with what to do. */
export function messageFor(el: FieldEl, form: HTMLFormElement | null): string {
  if (!el.name || el.disabled || el.type === "hidden" || el.closest("[hidden]")) return "";
  const group = el.closest<HTMLElement>("[data-msg]");
  if (isToggle(el)) {
    if (el.type === "radio") {
      const all = [...(form ?? document).querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(el.name)}"]`)];
      if (all.some((r) => r.required) && !all.some((r) => r.checked)) return group?.dataset.msg ?? "Choose one to continue";
      return "";
    }
    return el.required && !el.checked ? (el.dataset.msg ?? group?.dataset.msg ?? "Tick this box to continue") : "";
  }
  const d = el.dataset;
  if (el instanceof HTMLInputElement && el.validity.badInput) return "Enter a full date, day, month and year";
  const v = el.value.trim();
  if (!v) return el.required ? (d.msg ?? "Fill this in to continue") : "";
  if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter an email like name@example.com";
  if (el.type === "tel" && (digits(v).length < 9 || digits(v).length > 15)) return "Enter the full number, like 082 123 4567";
  const min = el instanceof HTMLSelectElement ? -1 : el.minLength;
  if (min > 0 && v.length < min) return `Add a little more: at least ${min} characters (${v.length} so far)`;
  if (el instanceof HTMLInputElement && el.type === "date") {
    if (el.max && v > el.max) return d.msgMax ?? "Choose an earlier date";
    if (el.min && v < el.min) return d.msgMin ?? "Choose a later date";
  }
  return "";
}

/** South African numbers read best in groups: 082 123 4567, +27 82 123 4567. Anything else is left as typed. */
function tidyPhone(v: string) {
  const n = digits(v);
  if (/^0\d{9}$/.test(n)) return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  if (/^27\d{9}$/.test(n) && v.trim().startsWith("+")) return `+27 ${n.slice(2, 4)} ${n.slice(4, 7)} ${n.slice(7)}`;
  return v;
}

type State = { errors: Msgs; ok: Record<string, true> };
const Ctx = createContext<State>({ errors: {}, ok: {} });

export function useFormKit(formRef: RefObject<HTMLFormElement | null>) {
  const [errors, setErrors] = useState<Msgs>({});
  const [ok, setOk] = useState<Record<string, true>>({});
  const [summary, setSummary] = useState<string[] | null>(null);
  const [announce, setAnnounce] = useState("");
  const touched = useRef(new Set<string>());
  // Focus the kit moves itself (to the first gap) must not wipe the error it is pointing at.
  const quiet = useRef(false);

  const mark = useCallback((name: string, msg: string, filled: boolean) => {
    setErrors((p) => {
      if ((p[name] ?? "") === msg) return p;
      const n = { ...p };
      if (msg) n[name] = msg;
      else delete n[name];
      return n;
    });
    setOk((p) => {
      const want = !msg && filled;
      if (!!p[name] === want) return p;
      const n = { ...p };
      if (want) n[name] = true;
      else delete n[name];
      return n;
    });
  }, []);

  const clear = useCallback((name: string) => {
    setErrors((p) => {
      if (!(name in p)) return p;
      const n = { ...p };
      delete n[name];
      return n;
    });
  }, []);

  const onBlur = useCallback(
    (e: FocusEvent<HTMLFormElement>) => {
      const el = e.target;
      if (!isField(el) || !el.name) return;
      // Arrowing between the options of one radio group isn't leaving it.
      const to = e.relatedTarget;
      if (isToggle(el) && el.type === "radio" && isField(to) && to.name === el.name) return;
      if (el.type === "tel" && el.value) el.value = tidyPhone(el.value);
      touched.current.add(el.name);
      const msg = messageFor(el, formRef.current);
      mark(el.name, msg, !isToggle(el) && !!el.value.trim());
      if (msg) setAnnounce(msg);
    },
    [formRef, mark],
  );

  const onFocus = useCallback(
    (e: FocusEvent<HTMLFormElement>) => {
      const el = e.target;
      if (!isField(el) || !el.name) return;
      if (quiet.current) {
        quiet.current = false;
        return;
      }
      clear(el.name);
    },
    [clear],
  );

  const onChange = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      const el = e.target;
      if (!isField(el) || !el.name) return;
      if (isToggle(el)) {
        // Picking an option is the fix, so check straight away.
        if (touched.current.has(el.name) || errors[el.name]) mark(el.name, messageFor(el, formRef.current), false);
        return;
      }
      clear(el.name);
      // Once a field has been left, a correct value earns its tick while typing; a wrong one waits for the next blur.
      if (touched.current.has(el.name)) {
        const msg = messageFor(el, formRef.current);
        setOk((p) => {
          const want = !msg && !!el.value.trim();
          if (!!p[el.name] === want) return p;
          const n = { ...p };
          if (want) n[el.name] = true;
          else delete n[el.name];
          return n;
        });
      }
    },
    [errors, formRef, mark, clear],
  );

  /** Check every field in `scope`. On a gap: list what's left, move to the first one, return false. */
  const validate = useCallback(
    (scope: HTMLElement | null | undefined) => {
      if (!scope) return true;
      const seen = new Set<string>();
      const found: [string, string][] = [];
      let first: FieldEl | null = null;
      for (const el of scope.querySelectorAll<FieldEl>(FIELDS)) {
        if (!el.name || seen.has(el.name)) continue;
        seen.add(el.name);
        touched.current.add(el.name);
        const msg = messageFor(el, formRef.current);
        if (msg) {
          found.push([el.name, msg]);
          first ??= el;
        }
      }
      setErrors((p) => {
        const n = { ...p };
        for (const name of seen) delete n[name];
        for (const [name, msg] of found) n[name] = msg;
        return n;
      });
      setSummary(found.length > 1 ? found.map(([name]) => name) : null);
      if (!first) return true;
      setAnnounce(found.length > 1 ? `${found.length} answers need attention. ${found[0][1]}` : found[0][1]);
      quiet.current = true;
      first.focus({ preventScroll: true });
      first.closest(".field, fieldset, .check")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    },
    [formRef],
  );

  const resetSummary = useCallback(() => setSummary(null), []);

  const focusField = useCallback(
    (name: string) => {
      const el = formRef.current?.querySelector<FieldEl>(`[name="${CSS.escape(name)}"]`);
      if (!el) return;
      quiet.current = true;
      el.focus({ preventScroll: true });
      el.closest(".field, fieldset, .check")?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [formRef],
  );

  return {
    state: { errors, ok },
    summary: summary?.filter((n) => errors[n]) ?? null,
    announce,
    formProps: { onBlur, onFocus, onChange, noValidate: true },
    validate,
    resetSummary,
    focusField,
  };
}

export function FormState({ value, children }: { value: State; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useField = (name: string) => {
  const { errors, ok } = useContext(Ctx);
  return { err: errors[name], ok: !!ok[name] };
};

function Tick() {
  return (
    <svg className="field-tick" viewBox="0 0 16 16" aria-hidden>
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Msg({ id, err, hint }: { id: string; err?: string; hint?: ReactNode }) {
  if (err)
    return (
      <p id={id} className="field-msg" data-error="">
        <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 flex-none">
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path d="M8 4.5v4.2M8 11.2v.3" stroke="#0b0b0c" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        {err}
      </p>
    );
  if (hint) return <p id={id} className="field-msg">{hint}</p>;
  return null;
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  label: string;
  name: string;
  hint?: ReactNode;
  /** What to do when it's left empty. Defaults to "Enter your {label}". */
  msg?: string;
  msgMax?: string;
  msgMin?: string;
};

export function Field({ label, name, hint, msg, msgMax, msgMin, required = true, type = "text", className, maxLength = 160, ...rest }: FieldProps) {
  const id = useId();
  const { err, ok } = useField(name);
  return (
    <div className={`field ${className ?? ""}`} data-state={err ? "invalid" : ok ? "valid" : undefined}>
      <label htmlFor={id}>
        {label}
        {!required && <span className="field-opt">Optional</span>}
      </label>
      <div className="field-box">
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          maxLength={type === "date" ? undefined : maxLength}
          className="input"
          aria-invalid={err ? true : undefined}
          aria-describedby={err || hint ? `${id}-m` : undefined}
          data-msg={msg ?? `Enter your ${lcFirst(label)}`}
          data-msg-max={msgMax}
          data-msg-min={msgMin}
          {...rest}
        />
        <Tick />
      </div>
      <Msg id={`${id}-m`} err={err} hint={hint} />
    </div>
  );
}

type AreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> & {
  label: string;
  name: string;
  hint?: ReactNode;
  msg?: string;
};

export function Area({ label, name, hint, msg, required = true, className, maxLength = 2000, ...rest }: AreaProps) {
  const id = useId();
  const { err, ok } = useField(name);
  return (
    <div className={`field ${className ?? ""}`} data-state={err ? "invalid" : ok ? "valid" : undefined}>
      <label htmlFor={id}>
        {label}
        {!required && <span className="field-opt">Optional</span>}
      </label>
      <div className="field-box">
        <textarea
          id={id}
          name={name}
          required={required}
          maxLength={maxLength}
          className="input"
          aria-invalid={err ? true : undefined}
          aria-describedby={err || hint ? `${id}-m` : undefined}
          data-msg={msg ?? `Enter your ${lcFirst(label)}`}
          {...rest}
        />
        <Tick />
      </div>
      <Msg id={`${id}-m`} err={err} hint={hint} />
    </div>
  );
}

/** A set of radios or checkboxes under one legend, with its message under the options. */
export function Group({
  legend,
  name,
  msg,
  hint,
  children,
  className,
}: {
  legend: ReactNode;
  name: string;
  msg?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const { err } = useField(name);
  return (
    <fieldset className={`field-group ${className ?? ""}`} data-msg={msg} data-state={err ? "invalid" : undefined} aria-describedby={err || hint ? `${id}-m` : undefined}>
      <legend className="field-group-legend">{legend}</legend>
      {children}
      <Msg id={`${id}-m`} err={err} hint={hint} />
    </fieldset>
  );
}

/** One tick box (an agreement, a confirmation), with its message under it. */
export function Check({ name, msg, required = true, children }: { name: string; msg?: string; required?: boolean; children: ReactNode }) {
  const id = useId();
  const { err } = useField(name);
  return (
    <div className="grid gap-2" data-state={err ? "invalid" : undefined}>
      <label className="check">
        <input
          type="checkbox"
          name={name}
          value="yes"
          required={required}
          data-msg={msg}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-m` : undefined}
        />
        <span className="text-bone/85">{children}</span>
      </label>
      <Msg id={`${id}-m`} err={err} />
    </div>
  );
}

/** After a submit with two or more gaps: what's left, each a jump to its field. Fixed ones drop off as they're fixed. */
export function ErrorSummary({ names, errors, onJump }: { names: string[] | null; errors: Msgs; onJump: (name: string) => void }) {
  if (!names?.length) return null;
  return (
    <div className="form-alert" role="group" aria-label="Answers that need attention">
      <p className="font-semibold text-bone">
        {names.length === 1 ? "One answer still needs attention" : `${names.length} answers still need attention`}
      </p>
      <ul className="grid gap-1.5">
        {names.map((n) => (
          <li key={n}>
            <button type="button" className="link text-left text-[#f3a3a8]" onClick={() => onJump(n)}>
              {errors[n]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Never disabled. While sending it shows a spinner and ignores further presses (the form guards the double send). */
export function Submit({ sending, children, sendingLabel = "Sending", className }: { sending: boolean; children: ReactNode; sendingLabel?: string; className?: string }) {
  return (
    <button type="submit" className={`btn btn-primary ${className ?? ""}`} aria-disabled={sending || undefined} data-sending={sending || undefined}>
      {sending ? (
        <>
          <span className="spinner" aria-hidden />
          {sendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** A screen-reader line for errors found on blur and on submit. */
export function Announcer({ text }: { text: string }) {
  return (
    <p className="sr-only" aria-live="polite">
      {text}
    </p>
  );
}
