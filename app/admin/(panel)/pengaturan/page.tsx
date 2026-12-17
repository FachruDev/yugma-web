import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { getSiteSettings } from "@/lib/data/public";
import { saveSettings } from "./actions";

export const metadata = { title: "Pengaturan Situs" };

export default async function SettingsPage() {
  const s = await getSiteSettings();
  const stats = [...s.stats, ...Array.from({ length: Math.max(0, 4 - s.stats.length) }, () => ({ value: "", label: "" }))];

  return (
    <>
      <PageHeader title="Pengaturan situs" description="Teks utama, pengumuman, angka statistik, dan informasi kontak." />
      <div className="space-y-6">
        <Card title="Pengumuman (bar paling atas)" description="Gunakan untuk info penting terbaru, mis. pendaftaran dibuka.">
          <ActionForm action={saveSettings} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="section" value="announcement" />
            <label className="flex items-center gap-3 text-[14px] font-semibold text-ink sm:col-span-2">
              <input type="checkbox" name="enabled" defaultChecked={s.announcement.enabled} className="size-4 accent-brand-700" />
              Tampilkan pengumuman
            </label>
            <Field label="Teks pengumuman" htmlFor="ann-text" className="sm:col-span-2">
              <input id="ann-text" name="text" defaultValue={s.announcement.text} className={inputCls} />
            </Field>
            <Field label="Label tautan" htmlFor="ann-label">
              <input id="ann-label" name="linkLabel" defaultValue={s.announcement.linkLabel} className={inputCls} />
            </Field>
            <Field label="Tautan tujuan" htmlFor="ann-href" hint="mis. /lowongan atau /berita/judul-berita">
              <input id="ann-href" name="href" defaultValue={s.announcement.href} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <SubmitButton>Simpan pengumuman</SubmitButton>
            </div>
          </ActionForm>
        </Card>

        <Card title="Hero beranda">
          <ActionForm action={saveSettings} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="section" value="hero" />
            <Field label="Label kecil (eyebrow)" htmlFor="h-eyebrow" className="sm:col-span-2">
              <input id="h-eyebrow" name="eyebrow" defaultValue={s.hero.eyebrow} className={inputCls} />
            </Field>
            <Field label="Judul" htmlFor="h-title">
              <input id="h-title" name="title" defaultValue={s.hero.title} className={inputCls} />
            </Field>
            <Field label="Kata yang ditonjolkan" htmlFor="h-hl" hint="Tampil miring dan bergaris di akhir judul.">
              <input id="h-hl" name="highlight" defaultValue={s.hero.highlight} className={inputCls} />
            </Field>
            <Field label="Deskripsi" htmlFor="h-desc" className="sm:col-span-2">
              <textarea id="h-desc" name="description" rows={3} defaultValue={s.hero.description} className={inputCls} />
            </Field>
            <ImageField name="imagePrimary" defaultValue={s.hero.imagePrimary} label="Foto utama (potret)" aspect="aspect-[4/5]" />
            <ImageField name="imageSecondary" defaultValue={s.hero.imageSecondary} label="Foto kedua (lanskap)" aspect="aspect-[4/3]" />
            <div className="sm:col-span-2">
              <SubmitButton>Simpan hero</SubmitButton>
            </div>
          </ActionForm>
        </Card>

        <Card title="Angka statistik" description="Tampil di pita biru beranda. Kosongkan baris untuk menyembunyikan.">
          <ActionForm action={saveSettings} className="space-y-3">
            <input type="hidden" name="section" value="stats" />
            {stats.map((st, i) => (
              <div key={i} className="grid grid-cols-[6rem_1fr] gap-3">
                <input aria-label={`Angka ${i + 1}`} name="statValue" defaultValue={st.value} className={inputCls} placeholder="8+" />
                <input aria-label={`Keterangan ${i + 1}`} name="statLabel" defaultValue={st.label} className={inputCls} placeholder="Negara tujuan" />
              </div>
            ))}
            <SubmitButton>Simpan statistik</SubmitButton>
          </ActionForm>
        </Card>

        <Card title="Kontak & media sosial">
          <ActionForm action={saveSettings} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="section" value="contact" />
            <Field label="Nomor telepon (tampilan)" htmlFor="c-phone">
              <input id="c-phone" name="phone" defaultValue={s.contact.phone} className={inputCls} />
            </Field>
            <Field label="Nomor WhatsApp" htmlFor="c-wa" hint="Dipakai untuk tombol WhatsApp, mis. 08157000942.">
              <input id="c-wa" name="whatsapp" inputMode="tel" defaultValue={s.contact.whatsapp} className={inputCls} />
            </Field>
            <Field label="Email" htmlFor="c-email">
              <input id="c-email" name="email" type="email" defaultValue={s.contact.email} className={inputCls} />
            </Field>
            <Field label="Jam layanan" htmlFor="c-hours">
              <input id="c-hours" name="officeHours" defaultValue={s.contact.officeHours} className={inputCls} />
            </Field>
            <Field label="Instagram (username)" htmlFor="c-ig">
              <input id="c-ig" name="instagram" defaultValue={s.contact.instagram} className={inputCls} />
            </Field>
            <Field label="Facebook (nama halaman atau URL)" htmlFor="c-fb">
              <input id="c-fb" name="facebook" defaultValue={s.contact.facebook} className={inputCls} />
            </Field>
            <Field label="TikTok (username)" htmlFor="c-tt">
              <input id="c-tt" name="tiktok" defaultValue={s.contact.tiktok} className={inputCls} />
            </Field>
            <Field label="Tautan Google Maps" htmlFor="c-maps">
              <input id="c-maps" name="mapsUrl" defaultValue={s.contact.mapsUrl} className={inputCls} />
            </Field>
            <Field label="Alamat" htmlFor="c-addr" className="sm:col-span-2">
              <textarea id="c-addr" name="address" rows={2} defaultValue={s.contact.address} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <SubmitButton>Simpan kontak</SubmitButton>
            </div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
