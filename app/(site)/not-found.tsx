import { ButtonLink, Container } from "@/components/site/ui";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70dvh] flex-col items-start justify-center py-32">
      <p className="font-display text-[1.25rem] italic text-flame-500">404</p>
      <h1 className="mt-3 font-display text-[3rem] leading-none tracking-[-0.03em] text-ink md:text-[4.5rem]">
        Halaman tidak <span className="italic text-brand-600">ditemukan</span>
      </h1>
      <p className="mt-6 max-w-lg text-lg text-muted">Mungkin tautannya sudah berubah atau kontennya telah dihapus.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/">Kembali ke beranda</ButtonLink>
        <ButtonLink href="/lowongan" variant="light">Lihat lowongan</ButtonLink>
      </div>
    </Container>
  );
}
