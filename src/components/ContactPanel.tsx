"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { EmailLink, PhoneLinks } from "./ContactLinks";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, X } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { useDialog } from "@/hooks/useDialog";
import { EMPTY_ENQUIRY, validateEnquiry, type EnquiryErrors, type EnquiryFields } from "@/lib/enquiry";
import { submitEnquiry } from "@/lib/submitEnquiry";

type Fields = EnquiryFields;
type Errors = EnquiryErrors;

const EMPTY = EMPTY_ENQUIRY;
const validate = validateEnquiry;

const ease = [0.22, 1, 0.36, 1] as const;

export default function ContactPanel({
  isOpen,
  topic,
  onClose,
}: {
  isOpen: boolean;
  topic?: string;
  onClose: () => void;
}) {
  const { brand, contact, enquiryTopics } = useSiteContent();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [sendError, setSendError] = useState("");
  const [demoOnly, setDemoOnly] = useState(false);
  const honeypotRef = useRef<HTMLInputElement>(null);

  useDialog(isOpen, onClose, panelRef);

  // Preselect the topic passed by the CTA that opened the panel.
  useEffect(() => {
    if (!isOpen) return;
    setFields((f) => ({ ...f, topic: topic ?? f.topic }));
  }, [isOpen, topic]);

  const update = (key: keyof Fields, value: string) => {
    const next = { ...fields, [key]: value };
    setFields(next);
    if (touched[key]) setErrors(validate(next));
  };
  const blur = (key: keyof Fields) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(fields));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(fields);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, topic: true, message: true });
    if (Object.keys(found).length) {
      const firstKey = Object.keys(found)[0];
      panelRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }
    setStatus("sending");
    setSendError("");
    const result = await submitEnquiry({ ...fields, website: honeypotRef.current?.value ?? "" });
    if (result.ok) {
      setDemoOnly(Boolean(result.demo));
      setStatus("success");
      return;
    }
    setStatus("idle");
    if (result.errors) setErrors(result.errors);
    setSendError(result.message ?? "Please check the highlighted fields.");
  };

  const reset = () => {
    setFields(EMPTY);
    setErrors({});
    setTouched({});
    setStatus("idle");
    setSendError("");
  };

  const fieldClass = (key: keyof Fields) =>
    `peer w-full border-0 border-b bg-transparent px-0 pb-3 pt-6 text-[15px] text-bone outline-none focus-visible:outline-none transition-colors placeholder:text-transparent focus:border-bronze ${
      errors[key] && touched[key] ? "border-err" : "border-line"
    }`;

  const label = (key: keyof Fields, text: string, optional = false) => (
    <label
      htmlFor={`f-${key}`}
      className="pointer-events-none absolute left-0 top-6 origin-left text-[15px] text-stone transition-all duration-300 peer-focus:top-0 peer-focus:text-[11px] peer-focus:tracking-[0.2em] peer-focus:uppercase peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:tracking-[0.2em] peer-[:not(:placeholder-shown)]:uppercase"
    >
      {text}
      {optional && <span className="ml-1 normal-case tracking-normal text-stone/60">(optional)</span>}
    </label>
  );

  const errorText = (key: keyof Fields) =>
    errors[key] && touched[key] ? (
      <p id={`e-${key}`} role="alert" className="mt-2 text-[12px] text-err">
        {errors[key]}
      </p>
    ) : null;

  const describedBy = (key: keyof Fields) => (errors[key] && touched[key] ? `e-${key}` : undefined);

  return (
    <AnimatePresence onExitComplete={() => status === "success" && reset()}>
      {isOpen && (
        <div className="fixed inset-0 z-[80]">
          <motion.button
            type="button"
            aria-label="Close enquiry panel"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto bg-ink-2 sm:max-w-[560px] sm:border-l sm:border-line"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.8, ease }}
          >
            <div className="flex items-center justify-between px-6 pt-6 sm:px-12 sm:pt-10">
              <span className="eyebrow">{brand.name} · Enquiry</span>
              <button
                type="button"
                onClick={onClose}
                className="grid size-11 place-items-center rounded-full border border-line text-bone transition-colors hover:border-bronze hover:text-bronze"
                aria-label="Close"
              >
                <X size={18} strokeWidth={1.25} />
              </button>
            </div>

            <div className="flex flex-1 flex-col px-6 pb-10 pt-10 sm:px-12 sm:pt-14">
              <AnimatePresence mode="wait" initial={false}>
                {status !== "success" ? (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.6, ease }}
                  >
                    <h2 id={titleId} className="display text-[2.6rem] sm:text-[3.25rem]">
                      Tell us about
                      <br />
                      <em className="text-bronze">your space.</em>
                    </h2>
                    <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-stone">
                      Share a few details and the Agastya team will be in touch to arrange a
                      conversation.
                    </p>

                    <form noValidate onSubmit={submit} className="mt-10 space-y-7">
                      {/* Honeypot: hidden from people, often filled in by spam bots. */}
                      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                        <label>
                          Website
                          <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
                        </label>
                      </div>
                      <div className="relative">
                        <input
                          id="f-name"
                          name="name"
                          autoComplete="name"
                          placeholder=" "
                          data-autofocus
                          value={fields.name}
                          onChange={(e) => update("name", e.target.value)}
                          onBlur={() => blur("name")}
                          aria-invalid={!!(errors.name && touched.name)}
                          aria-describedby={describedBy("name")}
                          className={fieldClass("name")}
                        />
                        {label("name", "Full name")}
                        {errorText("name")}
                      </div>
                      <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
                        <div className="relative">
                          <input
                            id="f-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder=" "
                            value={fields.email}
                            onChange={(e) => update("email", e.target.value)}
                            onBlur={() => blur("email")}
                            aria-invalid={!!(errors.email && touched.email)}
                            aria-describedby={describedBy("email")}
                            className={fieldClass("email")}
                          />
                          {label("email", "Email")}
                          {errorText("email")}
                        </div>
                        <div className="relative">
                          <input
                            id="f-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder=" "
                            value={fields.phone}
                            onChange={(e) => update("phone", e.target.value)}
                            onBlur={() => blur("phone")}
                            aria-invalid={!!(errors.phone && touched.phone)}
                            aria-describedby={describedBy("phone")}
                            className={fieldClass("phone")}
                          />
                          {label("phone", "Phone", true)}
                          {errorText("phone")}
                        </div>
                      </div>

                      <fieldset>
                        <legend className="mb-4 text-[11px] uppercase tracking-[0.2em] text-stone">
                          Area of interest
                        </legend>
                        <div className="flex flex-wrap gap-2" role="radiogroup" aria-describedby={describedBy("topic")}>
                          {enquiryTopics.map((t) => {
                            const active = fields.topic === t;
                            return (
                              <label
                                key={t}
                                className={`cursor-pointer rounded-full border px-4 py-2.5 text-[13px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze ${
                                  active
                                    ? "border-bronze bg-bronze text-ink"
                                    : "border-line text-bone/80 hover:border-bone/40"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="topic"
                                  value={t}
                                  checked={active}
                                  onChange={() => {
                                    update("topic", t);
                                    setTouched((x) => ({ ...x, topic: true }));
                                  }}
                                  className="sr-only"
                                />
                                {t}
                              </label>
                            );
                          })}
                        </div>
                        {errorText("topic")}
                      </fieldset>

                      <div className="relative">
                        <textarea
                          id="f-message"
                          name="message"
                          rows={3}
                          placeholder=" "
                          value={fields.message}
                          onChange={(e) => update("message", e.target.value)}
                          onBlur={() => blur("message")}
                          aria-invalid={!!(errors.message && touched.message)}
                          aria-describedby={describedBy("message")}
                          className={`${fieldClass("message")} resize-none`}
                        />
                        {label("message", "About your space")}
                        {errorText("message")}
                      </div>

                      <div className="flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="submit"
                          disabled={status === "sending"}
                          className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-bone px-8 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-bronze disabled:opacity-60"
                        >
                          {status === "sending" ? "Sending…" : "Send Enquiry"}
                          <ArrowRight
                            size={16}
                            strokeWidth={1.5}
                            className="transition-transform duration-500 group-hover:translate-x-1"
                          />
                        </button>
                        <p className="text-[11px] leading-relaxed text-stone/70 sm:max-w-[220px]">
                          We&apos;ll use your details only to respond to this enquiry.
                        </p>
                      </div>
                      {sendError && (
                        <p role="alert" className="text-[13px] text-err">
                          {sendError}
                        </p>
                      )}
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease }}
                    className="flex flex-1 flex-col justify-center"
                    role="status"
                  >
                    <span className="grid size-16 place-items-center rounded-full border border-bronze text-bronze">
                      <Check size={24} strokeWidth={1.25} />
                    </span>
                    <h2 id={titleId} className="display mt-10 text-[2.6rem] sm:text-[3.25rem]">
                      Thank you,
                      <br />
                      <em className="text-bronze">{fields.name.split(" ")[0]}.</em>
                    </h2>
                    <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-stone">
                      {demoOnly
                        ? "Your details passed validation. Once the website is connected, this enquiry will be delivered to the team."
                        : `We've received your enquiry. The ${brand.name} team will be in touch with you soon.`}
                    </p>
                    {demoOnly && (
                      <p className="mt-6 inline-flex w-fit items-center gap-2 border border-line px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-stone">
                        Demo only · No message was sent
                      </p>
                    )}
                    <div className="mt-12 flex flex-wrap gap-6">
                      <button type="button" onClick={reset} className="link-line text-[14px] text-bone">
                        Send another enquiry
                      </button>
                      <button type="button" onClick={onClose} className="link-line text-[14px] text-stone">
                        Back to the site
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid gap-1 border-t border-line px-6 py-6 text-[12px] text-stone sm:px-12">
              <span><PhoneLinks value={contact.phone} /></span>
              <span><EmailLink value={contact.email} /></span>
              <span>{contact.address}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
