import { JobForm } from "@/components/admin/job-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Tambah lowongan" };

export default function NewJobPage() {
  return (
    <>
      <PageHeader title="Tambah lowongan" back={{ href: "/admin/lowongan", label: "Semua lowongan" }} />
      <JobForm />
    </>
  );
}
