import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Card, Field, PageHeader, inputCls } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/session";
import { updateAccount } from "../pengguna/actions";

export const metadata = { title: "Akun Saya" };

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <>
      <PageHeader title="Akun saya" description={me.email} />
      <Card className="max-w-xl">
        <ActionForm action={updateAccount} className="space-y-5">
          <Field label="Nama" htmlFor="a-name">
            <input id="a-name" name="name" defaultValue={me.name} required autoComplete="name" className={inputCls} />
          </Field>
          <div className="rounded-xl bg-paper p-4">
            <p className="text-[13.5px] font-semibold text-ink">Ganti kata sandi</p>
            <p className="mt-1 text-[12.5px] text-muted">Kosongkan jika tidak ingin mengganti. Perangkat lain akan otomatis keluar.</p>
            <div className="mt-4 space-y-4">
              <Field label="Kata sandi saat ini" htmlFor="a-cur">
                <input id="a-cur" name="current" type="password" autoComplete="current-password" className={inputCls} />
              </Field>
              <Field label="Kata sandi baru" htmlFor="a-new" hint="Minimal 10 karakter.">
                <input id="a-new" name="password" type="password" minLength={10} autoComplete="new-password" className={inputCls} />
              </Field>
            </div>
          </div>
          <SubmitButton>Simpan</SubmitButton>
        </ActionForm>
      </Card>
    </>
  );
}
