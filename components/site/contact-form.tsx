"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { PaperPlaneTilt } from "@phosphor-icons/react/dist/csr/PaperPlaneTilt";
import { submitContact, type ContactState } from "@/app/(site)/kontak/actions";
import { cn } from "@/lib/utils";

const input =
  "w-full rounded-2xl bg-paper px-4 py-3.5 text-[15px] text-ink ring-1 ring-ink/[0.08] transition-shadow placeholder:text-ink/35 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Move focus to the first invalid field so keyboard and screen reader users land on the problem.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-start gap-4 p-2" role="status">
        <CheckCircle size={44} weight="light" className="text-leaf-500" aria-hidden />
        <p className="font-display text-2xl text-ink">Pesan terkirim</p>
        <p className="text-muted">{state.message}</p>
      </div>
    );
  }

  const err = (k: string) => state?.errors?.[k];

  return (
    <form
      ref={formRef}
      className="grid gap-5"
      noValidate
      onSubmit={(e) => {
        // Submit manually so the visitor's input is kept when validation fails.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama lengkap" id="name" error={err("name")}>
          <input id="name" name="name" autoComplete="name" required className={input} placeholder="Nama Anda…" aria-invalid={!!err("name")} />
        </Field>
        <Field label="Topik" id="topic">
          <select id="topic" name="topic" className={input} defaultValue="umum">
            <option value="umum">Pertanyaan umum</option>
            <option value="lowongan">Lowongan kerja</option>
            <option value="pelatihan">Program pelatihan / bahasa</option>
            <option value="kemitraan">Kemitraan</option>
          </select>
        </Field>
        <Field label="Email" id="email" error={err("email")}>
          <input id="email" name="email" type="email" autoComplete="email" spellCheck={false} className={input} placeholder="nama@email.com" aria-invalid={!!err("email")} />
        </Field>
        <Field label="Nomor WhatsApp" id="phone" error={err("phone")}>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={input} placeholder="08xx-xxxx-xxxx" aria-invalid={!!err("phone")} />
        </Field>
      </div>
      <Field label="Pesan" id="body" error={err("body")}>
        <textarea id="body" name="body" rows={5} required className={cn(input, "resize-y")} placeholder="Tuliskan pertanyaan atau kebutuhan Anda…" aria-invalid={!!err("body")} />
      </Field>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state && !state.ok ? (
        <p className="text-sm font-medium text-red-700" role="alert" aria-live="polite">
          {state.message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="group inline-flex w-max items-center gap-3 rounded-full bg-brand-700 py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white transition-[transform,background-color,color,opacity,box-shadow] duration-500 ease-spring hover:bg-brand-800 active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "Mengirim…" : "Kirim pesan"}
        <span className="flex size-9 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-px">
          <PaperPlaneTilt size={16} weight="fill" aria-hidden />
        </span>
      </button>
    </form>
  );
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-ink/80">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-[13px] text-red-700" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
