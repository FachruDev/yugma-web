import Image from "next/image";
import { asc } from "drizzle-orm";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { teamMembers, type TeamMember } from "@/lib/db/schema";
import { TEAM_GROUP_LABEL } from "@/lib/site";
import { deleteMember, saveMember } from "./actions";

export const metadata = { title: "Tim & Pengurus" };

function MemberForm({ m }: { m?: TeamMember }) {
  const k = m?.id ?? "new";
  return (
    <ActionForm action={saveMember} resetOnSuccess={!m} className="grid gap-6 md:grid-cols-[12rem_1fr]">
      {m ? <input type="hidden" name="id" value={m.id} /> : null}
      <ImageField name="photoUrl" defaultValue={m?.photoUrl} label="Foto" aspect="aspect-[4/5]" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama" htmlFor={`name-${k}`}>
          <input id={`name-${k}`} name="name" defaultValue={m?.name} required className={inputCls} />
        </Field>
        <Field label="Jabatan" htmlFor={`role-${k}`}>
          <input id={`role-${k}`} name="role" defaultValue={m?.role} required className={inputCls} />
        </Field>
        <Field label="Kelompok" htmlFor={`group-${k}`}>
          <select id={`group-${k}`} name="group" defaultValue={m?.group ?? "tim"} className={inputCls}>
            {Object.entries(TEAM_GROUP_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Urutan" htmlFor={`sort-${k}`}>
          <input id={`sort-${k}`} name="sortOrder" type="number" defaultValue={m?.sortOrder ?? 0} className={inputCls} />
        </Field>
        <Field label="Profil singkat" htmlFor={`bio-${k}`} className="sm:col-span-2">
          <textarea id={`bio-${k}`} name="bio" rows={3} defaultValue={m?.bio} className={inputCls} />
        </Field>
        <Field label="Pengalaman kerja" htmlFor={`exp-${k}`} hint="Satu pengalaman per baris (untuk fasilitator)." className="sm:col-span-2">
          <textarea id={`exp-${k}`} name="experience" rows={3} defaultValue={m?.experience.join("\n")} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <SubmitButton>{m ? "Simpan" : "Tambah anggota"}</SubmitButton>
        </div>
      </div>
    </ActionForm>
  );
}

export default async function AdminTeamPage() {
  const rows = await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
  return (
    <>
      <PageHeader title="Tim & pengurus" description="Pendiri, tim, dan fasilitator yang tampil di halaman Tentang." />
      <Card title="Tambah anggota" className="mb-8">
        <MemberForm />
      </Card>
      {(Object.keys(TEAM_GROUP_LABEL) as (keyof typeof TEAM_GROUP_LABEL)[]).map((g) => {
        const list = rows.filter((r) => r.group === g);
        if (!list.length) return null;
        return (
          <section key={g} className="mb-10">
            <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">{TEAM_GROUP_LABEL[g]}</h2>
            <ul className="space-y-3">
              {list.map((m) => (
                <li key={m.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink/[0.07]">
                  <details>
                    <summary className="flex cursor-pointer list-none items-center gap-4">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-paper">
                        {m.photoUrl ? <Image src={m.photoUrl} alt="" fill sizes="48px" className="object-cover object-top" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{m.name}</span>
                        <span className="block text-[13px] text-muted">{m.role}</span>
                      </span>
                      <span className="text-[13px] font-semibold text-brand-700">Ubah</span>
                    </summary>
                    <div className="mt-5 border-t border-ink/[0.06] pt-5">
                      <MemberForm m={m} />
                      <div className="mt-3 flex justify-end">
                        <ConfirmButton action={deleteMember} hidden={{ id: m.id }} confirmText={`Hapus ${m.name}?`}>
                          Hapus anggota
                        </ConfirmButton>
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
