import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { RichText } from "@/components/admin/rich-text";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { saveJob } from "@/app/admin/(panel)/lowongan/actions";
import { COUNTRIES } from "@/lib/countries";
import type { Job } from "@/lib/db/schema";
import { JOB_STATUS_LABEL, JOB_TYPE_LABEL } from "@/lib/site";
import { toDateTimeInput } from "@/lib/utils";

export function JobForm({ job }: { job?: Job }) {
  const listHint = "Satu poin per baris.";
  return (
    <ActionForm action={saveJob} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      {job ? <input type="hidden" name="id" value={job.id} /> : null}
      <div className="space-y-6">
        <Card>
          <div className="space-y-5">
            <Field label="Judul" htmlFor="title">
              <input id="title" name="title" required defaultValue={job?.title} className={`${inputCls} text-lg font-semibold`} placeholder="mis. Kerja di Turki — Industri Perhotelan" />
            </Field>
            <Field label="Ringkasan" htmlFor="summary" hint="1–2 kalimat yang tampil di kartu lowongan.">
              <textarea id="summary" name="summary" rows={3} maxLength={400} defaultValue={job?.summary} className={inputCls} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Negara" htmlFor="countryCode">
                <select id="countryCode" name="countryCode" defaultValue={job?.countryCode || "JP"} className={inputCls}>
                  {Object.entries(COUNTRIES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kota / lokasi" htmlFor="location">
                <input id="location" name="location" defaultValue={job?.location} className={inputCls} placeholder="mis. Tokyo" />
              </Field>
              <Field label="Bidang / sektor" htmlFor="sector">
                <input id="sector" name="sector" defaultValue={job?.sector} className={inputCls} placeholder="mis. Perhotelan" />
              </Field>
              <Field label="Gaji / biaya" htmlFor="salary">
                <input id="salary" name="salary" defaultValue={job?.salary} className={inputCls} placeholder="mis. Min. 36.000 Lira/bulan" />
              </Field>
              <Field label="Kuota" htmlFor="quota">
                <input id="quota" name="quota" defaultValue={job?.quota} className={inputCls} placeholder="mis. 20 orang" />
              </Field>
              <Field label="Batas pendaftaran" htmlFor="deadline" hint="Opsional.">
                <input id="deadline" name="deadline" type="date" defaultValue={job?.deadline ?? ""} className={inputCls} />
              </Field>
            </div>
            <Field label="Posisi tersedia" htmlFor="positions" hint={listHint}>
              <textarea id="positions" name="positions" rows={4} defaultValue={job?.positions.join("\n")} className={inputCls} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Persyaratan" htmlFor="requirements" hint={listHint}>
                <textarea id="requirements" name="requirements" rows={6} defaultValue={job?.requirements.join("\n")} className={inputCls} />
              </Field>
              <Field label="Fasilitas & benefit" htmlFor="benefits" hint={listHint}>
                <textarea id="benefits" name="benefits" rows={6} defaultValue={job?.benefits.join("\n")} className={inputCls} />
              </Field>
            </div>
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink/80">Keterangan tambahan</p>
              <RichText name="content" defaultValue={job?.content} placeholder="Detail tugas, jadwal, skema biaya, dll." />
            </div>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publikasi">
          <div className="space-y-4">
            <Field label="Status" htmlFor="status">
              <select id="status" name="status" defaultValue={job?.status ?? "open"} className={inputCls}>
                {Object.entries(JOB_STATUS_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Jenis" htmlFor="type">
              <select id="type" name="type" defaultValue={job?.type ?? "kerja"} className={inputCls}>
                {Object.entries(JOB_TYPE_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tanggal terbit" htmlFor="publishedAt">
              <input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={toDateTimeInput(job?.publishedAt)} className={inputCls} />
            </Field>
            <label className="flex items-start gap-3 rounded-xl bg-paper p-3 text-[13.5px]">
              <input type="checkbox" name="featured" defaultChecked={job?.featured} className="mt-0.5 size-4 accent-brand-700" />
              <span>
                <span className="font-semibold text-ink">Prioritaskan</span>
                <span className="block text-muted">Tampil paling depan di beranda.</span>
              </span>
            </label>
            <SubmitButton className="w-full">Simpan</SubmitButton>
          </div>
        </Card>
        <Card title="Poster / flyer">
          <ImageField name="posterUrl" defaultValue={job?.posterUrl} label="Poster (potret 4:5 disarankan)" aspect="aspect-[4/5]" />
        </Card>
        <Card title="URL">
          <Field label="Slug" htmlFor="slug" hint="Dibuat otomatis dari judul jika dikosongkan.">
            <input id="slug" name="slug" defaultValue={job?.slug} className={inputCls} spellCheck={false} />
          </Field>
        </Card>
      </div>
    </ActionForm>
  );
}
