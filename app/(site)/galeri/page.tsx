import type { Metadata } from "next";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { Container } from "@/components/site/ui";
import { getGallery } from "@/lib/data/public";
import { GALLERY_CATEGORY_LABEL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Dokumentasi kegiatan pelatihan, pelepasan CPMI, dan kemitraan Yugma Foundation.",
  alternates: { canonical: "/galeri" },
};

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHero
        eyebrow="Galeri"
        crumbs={[{ href: "/galeri", label: "Galeri" }]}
        title={
          <>
            Momen di balik <span className="italic text-brand-600">setiap langkah</span>
          </>
        }
        description="Dokumentasi kegiatan pelatihan, seleksi, pelepasan CPMI, dan kebersamaan bersama mitra."
      />
      <section className="pb-28">
        <Container>
          <GalleryGrid
            items={items.map(({ id, title, caption, imageUrl, width, height, category }) => ({ id, title, caption, imageUrl, width, height, category }))}
            categories={GALLERY_CATEGORY_LABEL}
          />
        </Container>
      </section>
    </>
  );
}
