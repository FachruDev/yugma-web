import { asc } from "drizzle-orm";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/action-form";
import { Card, Field, PageHeader, StatusBadge, Table, inputCls } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { formatDate } from "@/lib/utils";
import { createUser, deleteUser } from "./actions";

export const metadata = { title: "Pengguna" };

export default async function UsersPage() {
  const me = await requireAdmin();
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt }).from(users).orderBy(asc(users.id));
  return (
    <>
      <PageHeader title="Pengguna" description="Admin dapat mengelola semua hal; editor dapat mengelola konten tetapi tidak dapat menambah pengguna." />
      <Card title="Tambah pengguna" className="mb-8">
        <ActionForm action={createUser} resetOnSuccess className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama" htmlFor="u-name">
            <input id="u-name" name="name" required className={inputCls} />
          </Field>
          <Field label="Email" htmlFor="u-email">
            <input id="u-email" name="email" type="email" required autoComplete="off" spellCheck={false} className={inputCls} />
          </Field>
          <Field label="Kata sandi awal" htmlFor="u-pass" hint="Minimal 10 karakter.">
            <input id="u-pass" name="password" type="password" required minLength={10} autoComplete="new-password" className={inputCls} />
          </Field>
          <Field label="Peran" htmlFor="u-role">
            <select id="u-role" name="role" defaultValue="editor" className={inputCls}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <SubmitButton>Tambah pengguna</SubmitButton>
          </div>
        </ActionForm>
      </Card>
      <Table head={["Nama", "Email", "Peran", "Dibuat", ""]}>
        {rows.map((u) => (
          <tr key={u.id}>
            <td className="px-5 py-3.5 font-semibold text-ink">
              {u.name} {u.id === me.id ? <span className="text-[12px] font-normal text-muted">(Anda)</span> : null}
            </td>
            <td className="px-5 py-3.5 text-muted">{u.email}</td>
            <td className="px-5 py-3.5">
              <StatusBadge tone={u.role === "admin" ? "blue" : "gray"}>{u.role === "admin" ? "Admin" : "Editor"}</StatusBadge>
            </td>
            <td className="px-5 py-3.5 text-muted">{formatDate(u.createdAt, "short")}</td>
            <td className="px-5 py-3.5 text-right">
              {u.id !== me.id ? (
                <ConfirmButton action={deleteUser} hidden={{ id: u.id }} confirmText={`Hapus akun ${u.email}?`}>
                  Hapus
                </ConfirmButton>
              ) : null}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
