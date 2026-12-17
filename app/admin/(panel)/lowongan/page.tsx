import Link from "next/link";
import { desc } from "drizzle-orm";
import { ConfirmButton } from "@/components/admin/action-form";
import { EmptyState, PageHeader, PrimaryLink, StatusBadge, Table } from "@/components/admin/ui";
import { Flag } from "@/components/site/flag";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { JOB_STATUS_LABEL, JOB_TYPE_LABEL } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { deleteJob, setJobStatus } from "./actions";

export const metadata = { title: "Lowongan" };

export default async function AdminJobsPage() {
  const rows = await db.select().from(jobs).orderBy(desc(jobs.publishedAt), desc(jobs.id));
  return (
    <>
      <PageHeader title="Lowongan & program" description={`${rows.length} entri`} action={<PrimaryLink href="/admin/lowongan/baru">+ Tambah lowongan</PrimaryLink>} />
      {rows.length ? (
        <Table head={["Judul", "Negara", "Status", "Terbit", ""]}>
          {rows.map((j) => (
            <tr key={j.id}>
              <td className="px-5 py-3.5">
                <Link href={`/admin/lowongan/${j.id}`} className="font-semibold text-ink hover:text-brand-700">
                  {j.title}
                </Link>
                <p className="text-[12.5px] text-muted">{JOB_TYPE_LABEL[j.type]}</p>
              </td>
              <td className="px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-ink/80">
                  <Flag code={j.countryCode} className="size-5" />
                  {j.country}
                </span>
              </td>
              <td className="px-5 py-3.5">
                <StatusBadge tone={j.status === "open" ? "green" : j.status === "closed" ? "red" : "gray"}>{JOB_STATUS_LABEL[j.status]}</StatusBadge>
              </td>
              <td className="whitespace-nowrap px-5 py-3.5 text-muted">{formatDate(j.publishedAt, "short") || "—"}</td>
              <td className="px-5 py-3.5">
                <div className="flex justify-end gap-1">
                  <form action={setJobStatus}>
                    <input type="hidden" name="id" value={j.id} />
                    <input type="hidden" name="status" value={j.status === "open" ? "closed" : "open"} />
                    <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink/70 hover:bg-paper">
                      {j.status === "open" ? "Tutup" : "Buka"}
                    </button>
                  </form>
                  <ConfirmButton action={deleteJob} hidden={{ id: j.id }} confirmText={`Hapus "${j.title}"? Tindakan ini tidak bisa dibatalkan.`}>
                    Hapus
                  </ConfirmButton>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <EmptyState title="Belum ada lowongan" />
      )}
    </>
  );
}
