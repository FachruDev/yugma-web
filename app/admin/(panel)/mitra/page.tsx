import Image from "next/image";
import { asc } from "drizzle-orm";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { partners, type Partner } from "@/lib/db/schema";
import { PARTNER_TYPE_LABEL } from "@/lib/site";
import { deletePartner, savePartner } from "./actions";

export const metadata = { title: "Mitra" };

function PartnerForm({ p }: { p?: Partner }) {
  const k = p?.id ?? "new";
  return (
    <ActionForm action={savePartner} resetOnSuccess={!p} className="grid gap-6 md:grid-cols-[10rem_1fr]">
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <ImageField name="logoUrl" defaultValue={p?.logoUrl} label="Logo" aspect="aspect-square" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama mitra" htmlFor={`pname-${k}`} className="sm:col-span-2">
          <input id={`pname-${k}`} name="name" defaultValue={p?.name} required className={inputCls} />
        </Field>
        <Field label="Jenis" htmlFor={`ptype-${k}`}>
          <select id={`ptype-${k}`} name="type" defaultValue={p?.type ?? "p3mi"} className={inputCls}>
            {Object.entries(PARTNER_TYPE_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Urutan" htmlFor={`psort-${k}`}>
          <input id={`psort-${k}`} name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} className={inputCls} />
        </Field>
        <Field label="Situs web (opsional)" htmlFor={`pweb-${k}`} className="sm:col-span-2">
          <input id={`pweb-${k}`} name="website" type="url" defaultValue={p?.website} className={inputCls} placeholder="https://" />
        </Field>
        <div className="sm:col-span-2">
          <SubmitButton>{p ? "Simpan" : "Tambah mitra"}</SubmitButton>
        </div>
      </div>
    </ActionForm>
  );
}

export default async function AdminPartnersPage() {
  const rows = await db.select().from(partners).orderBy(asc(partners.sortOrder), asc(partners.id));
  return (
    <>
      <PageHeader title="Mitra" description="Logo mitra tampil di beranda dan halaman Tentang." />
      <Card title="Tambah mitra" className="mb-8">
        <PartnerForm />
      </Card>
      <ul className="space-y-3">
        {rows.map((p) => (
          <li key={p.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink/[0.07]">
            <details>
              <summary className="flex cursor-pointer list-none items-center gap-4">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-paper">
                  {p.logoUrl ? <Image src={p.logoUrl} alt="" fill sizes="48px" className="object-contain p-1" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{p.name}</span>
                  <span className="block text-[13px] text-muted">{PARTNER_TYPE_LABEL[p.type]}</span>
                </span>
                <span className="text-[13px] font-semibold text-brand-700">Ubah</span>
              </summary>
              <div className="mt-5 border-t border-ink/[0.06] pt-5">
                <PartnerForm p={p} />
                <div className="mt-3 flex justify-end">
                  <ConfirmButton action={deletePartner} hidden={{ id: p.id }} confirmText={`Hapus mitra ${p.name}?`}>
                    Hapus mitra
                  </ConfirmButton>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
