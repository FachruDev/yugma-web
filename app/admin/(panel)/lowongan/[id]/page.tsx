import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { JobForm } from "@/components/admin/job-form";
import { PageHeader, SecondaryLink } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";

export const metadata = { title: "Ubah lowongan" };

export default async function EditJobPage({ params, searchParams }: PageProps<"/admin/lowongan/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [job] = await db.select().from(jobs).where(eq(jobs.id, Number(id))).limit(1);
  if (!job) notFound();
  return (
    <>
      {sp.tersimpan ? (
        <p role="status" className="mb-6 rounded-xl bg-leaf-50 px-4 py-3 text-[14px] font-medium text-leaf-700 ring-1 ring-leaf-600/15">
          Perubahan tersimpan.
        </p>
      ) : null}
      <PageHeader
        title="Ubah lowongan"
        back={{ href: "/admin/lowongan", label: "Semua lowongan" }}
        action={job.status !== "draft" ? <SecondaryLink href={`/lowongan/${job.slug}`} external>Lihat di situs ↗</SecondaryLink> : null}
      />
      <JobForm key={job.updatedAt.toISOString()} job={job} />
    </>
  );
}
