import { asc } from "drizzle-orm";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/action-form";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { Flag } from "@/components/site/flag";
import { COUNTRIES } from "@/lib/countries";
import { db } from "@/lib/db";
import { destinations, type Destination } from "@/lib/db/schema";
import { deleteDestination, saveDestination } from "./actions";

export const metadata = { title: "Negara Tujuan" };

function DestinationForm({ d }: { d?: Destination }) {
  const k = d?.id ?? "new";
  return (
    <ActionForm action={saveDestination} resetOnSuccess={!d} className="grid gap-4 sm:grid-cols-2">
      {d ? <input type="hidden" name="id" value={d.id} /> : null}
      <Field label="Negara" htmlFor={`code-${k}`}>
        <select id={`code-${k}`} name="countryCode" defaultValue={d?.countryCode ?? "JP"} className={inputCls}>
          {Object.entries(COUNTRIES).map(([c, n]) => (
            <option key={c} value={c}>
              {n}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Nama tampilan (opsional)" htmlFor={`dname-${k}`}>
        <input id={`dname-${k}`} name="name" defaultValue={d?.name} className={inputCls} />
      </Field>
      <Field label="Kawasan" htmlFor={`region-${k}`}>
        <input id={`region-${k}`} name="region" defaultValue={d?.region} className={inputCls} placeholder="mis. Timur Tengah" />
      </Field>
      <Field label="Urutan" htmlFor={`dsort-${k}`}>
        <input id={`dsort-${k}`} name="sortOrder" type="number" defaultValue={d?.sortOrder ?? 0} className={inputCls} />
      </Field>
      <Field label="Bidang pekerjaan" htmlFor={`sectors-${k}`} hint="Pisahkan dengan koma atau baris baru." className="sm:col-span-2">
        <textarea id={`sectors-${k}`} name="sectors" rows={3} defaultValue={d?.sectors.join(", ")} className={inputCls} />
      </Field>
      <div className="sm:col-span-2">
        <SubmitButton>{d ? "Simpan" : "Tambah negara"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function AdminDestinationsPage() {
  const rows = await db.select().from(destinations).orderBy(asc(destinations.sortOrder), asc(destinations.name));
  return (
    <>
      <PageHeader title="Negara tujuan" description="Daftar negara dan bidang pekerjaan di beranda dan halaman Program." />
      <Card title="Tambah negara" className="mb-8">
        <DestinationForm />
      </Card>
      <ul className="space-y-3">
        {rows.map((d) => (
          <li key={d.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink/[0.07]">
            <details>
              <summary className="flex cursor-pointer list-none items-center gap-4">
                <Flag code={d.countryCode} className="size-10" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{d.name}</span>
                  <span className="block truncate text-[13px] text-muted">{d.sectors.join(", ") || "Belum ada bidang"}</span>
                </span>
                <span className="text-[13px] font-semibold text-brand-700">Ubah</span>
              </summary>
              <div className="mt-5 border-t border-ink/[0.06] pt-5">
                <DestinationForm d={d} />
                <div className="mt-3 flex justify-end">
                  <ConfirmButton action={deleteDestination} hidden={{ id: d.id }} confirmText={`Hapus ${d.name}?`}>
                    Hapus negara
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
