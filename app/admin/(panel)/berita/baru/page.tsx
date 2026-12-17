import { PostForm } from "@/components/admin/post-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Tulis berita" };

export default function NewPostPage() {
  return (
    <>
      <PageHeader title="Tulis berita" back={{ href: "/admin/berita", label: "Semua berita" }} />
      <PostForm />
    </>
  );
}
