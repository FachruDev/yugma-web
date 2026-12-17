import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { RichText } from "@/components/admin/rich-text";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { savePost } from "@/app/admin/(panel)/berita/actions";
import type { Post } from "@/lib/db/schema";
import { POST_CATEGORY_LABEL } from "@/lib/site";
import { toDateTimeInput } from "@/lib/utils";

export function PostForm({ post }: { post?: Post }) {
  return (
    <ActionForm action={savePost} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <div className="space-y-6">
        <Card>
          <div className="space-y-5">
            <Field label="Judul" htmlFor="title">
              <input id="title" name="title" required defaultValue={post?.title} className={`${inputCls} text-lg font-semibold`} placeholder="Judul berita…" />
            </Field>
            <Field label="Ringkasan" htmlFor="excerpt" hint="Tampil di kartu berita dan hasil pencarian (maks. 400 karakter).">
              <textarea id="excerpt" name="excerpt" rows={3} maxLength={400} defaultValue={post?.excerpt} className={inputCls} />
            </Field>
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink/80">Konten</p>
              <RichText name="content" defaultValue={post?.content} />
            </div>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publikasi">
          <div className="space-y-4">
            <Field label="Status" htmlFor="status">
              <select id="status" name="status" defaultValue={post?.status ?? "draft"} className={inputCls}>
                <option value="draft">Draf</option>
                <option value="published">Terbit</option>
              </select>
            </Field>
            <Field label="Kategori" htmlFor="category">
              <select id="category" name="category" defaultValue={post?.category ?? "berita"} className={inputCls}>
                {Object.entries(POST_CATEGORY_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tanggal terbit" htmlFor="publishedAt" hint="Kosongkan untuk memakai waktu sekarang saat diterbitkan.">
              <input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={toDateTimeInput(post?.publishedAt)} className={inputCls} />
            </Field>
            <label className="flex items-start gap-3 rounded-xl bg-paper p-3 text-[13.5px]">
              <input type="checkbox" name="featured" defaultChecked={post?.featured} className="mt-0.5 size-4 accent-brand-700" />
              <span>
                <span className="font-semibold text-ink">Sematkan di beranda</span>
                <span className="block text-muted">Tampil sebagai sorotan di bagian “Informasi terbaru”.</span>
              </span>
            </label>
            <SubmitButton className="w-full">Simpan</SubmitButton>
          </div>
        </Card>
        <Card title="Gambar sampul">
          <ImageField name="coverUrl" defaultValue={post?.coverUrl} label="Sampul (rasio 16:10 disarankan)" />
        </Card>
        <Card title="URL">
          <Field label="Slug" htmlFor="slug" hint="Dibuat otomatis dari judul jika dikosongkan.">
            <input id="slug" name="slug" defaultValue={post?.slug} className={inputCls} spellCheck={false} />
          </Field>
        </Card>
      </div>
    </ActionForm>
  );
}
