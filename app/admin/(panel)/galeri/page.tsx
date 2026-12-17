import Image from "next/image";
import { asc, desc } from "drizzle-orm";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { galleryItems, type GalleryItem } from "@/lib/db/schema";
import { GALLERY_CATEGORY_LABEL } from "@/lib/site";
import { deleteGalleryItem, saveGalleryItem } from "./actions";

export const metadata = { title: "Galeri" };

function Fields({ item }: { item?: GalleryItem }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Judul" htmlFor={`title-${item?.id ?? "new"}`} className="sm:col-span-2">
        <input id={`title-${item?.id ?? "new"}`} name="title" defaultValue={item?.title} required className={inputCls} />
      </Field>
      <Field label="Kategori" htmlFor={`cat-${item?.id ?? "new"}`}>
        <select id={`cat-${item?.id ?? "new"}`} name="category" defaultValue={item?.category ?? "kegiatan"} className={inputCls}>
          {Object.entries(GALLERY_CATEGORY_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Tanggal foto" htmlFor={`date-${item?.id ?? "new"}`}>
        <input id={`date-${item?.id ?? "new"}`} name="takenAt" type="date" defaultValue={item?.takenAt ?? ""} className={inputCls} />
      </Field>
      <Field label="Keterangan" htmlFor={`cap-${item?.id ?? "new"}`} className="sm:col-span-2">
        <input id={`cap-${item?.id ?? "new"}`} name="caption" defaultValue={item?.caption} className={inputCls} />
      </Field>
      <Field label="Urutan" htmlFor={`sort-${item?.id ?? "new"}`} hint="Angka kecil tampil lebih dulu.">
        <input id={`sort-${item?.id ?? "new"}`} name="sortOrder" type="number" defaultValue={item?.sortOrder ?? 0} className={inputCls} />
      </Field>
    </div>
  );
}

export default async function AdminGalleryPage() {
  const items = await db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), desc(galleryItems.id));
  return (
    <>
      <PageHeader title="Galeri" description={`${items.length} foto`} />
      <Card title="Tambah foto" className="mb-8">
        <ActionForm action={saveGalleryItem} resetOnSuccess className="grid gap-6 md:grid-cols-[16rem_1fr]">
          <ImageField name="imageUrl" label="Foto" aspect="aspect-[4/3]" dimensionNames={{ width: "width", height: "height" }} />
          <div className="space-y-4">
            <Fields />
            <SubmitButton>Tambah ke galeri</SubmitButton>
          </div>
        </ActionForm>
      </Card>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.07]">
            <div className="relative aspect-[4/3] bg-paper">
              <Image src={item.imageUrl} alt={item.title} fill sizes="320px" className="object-cover" />
            </div>
            <div className="p-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="text-[12.5px] text-muted">{GALLERY_CATEGORY_LABEL[item.category]}</p>
              <details className="group mt-3">
                <summary className="cursor-pointer list-none text-[13px] font-semibold text-brand-700">Ubah detail</summary>
                <ActionForm action={saveGalleryItem} className="mt-4 space-y-4">
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="imageUrl" value={item.imageUrl} />
                  <input type="hidden" name="width" value={item.width ?? ""} />
                  <input type="hidden" name="height" value={item.height ?? ""} />
                  <Fields item={item} />
                  <SubmitButton>Simpan</SubmitButton>
                </ActionForm>
              </details>
              <div className="mt-2 flex justify-end">
                <ConfirmButton action={deleteGalleryItem} hidden={{ id: item.id }} confirmText={`Hapus foto "${item.title}" dari galeri?`}>
                  Hapus
                </ConfirmButton>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
