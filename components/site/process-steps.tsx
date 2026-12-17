import { cn } from "@/lib/utils";
import { revealDelay } from "@/components/site/ui";

const STEPS = [
  { title: "Konsultasi & pendaftaran", text: "Ceritakan minat dan latar belakang Anda. Kami bantu memilih negara dan program yang sesuai." },
  { title: "Seleksi & asesmen", text: "Penyaringan kandidat, pemeriksaan dokumen, dan asesmen kompetensi awal." },
  { title: "Pelatihan bahasa & skill", text: "Kelas bahasa (Inggris, Jepang, Turki) dan pelatihan keterampilan sesuai bidang kerja." },
  { title: "Dokumen & pembekalan", text: "Pengurusan dokumen resmi, literasi keuangan, dan kesiapan mental sebelum berangkat." },
  { title: "Penempatan kerja", text: "Penempatan melalui P3MI resmi ke negara tujuan, dengan pendampingan berkelanjutan." },
];

export function ProcessSteps({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-5", className)}>
      {STEPS.map((step, i) => (
        <li
          key={step.title}
          className="relative flex flex-col rounded-[1.75rem] bg-white p-6 ring-1 ring-ink/[0.06]"
          data-reveal
          style={revealDelay(i * 80)}
        >
          <span className="font-display text-[2.75rem] italic leading-none text-flame-400">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-6 text-[1.05rem] font-bold leading-snug text-ink">{step.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
