import Image from "next/image";
import { Buildings } from "@phosphor-icons/react/dist/ssr/Buildings";
import { GlobeHemisphereEast } from "@phosphor-icons/react/dist/ssr/GlobeHemisphereEast";
import { Lightning } from "@phosphor-icons/react/dist/ssr/Lightning";
import { Plant } from "@phosphor-icons/react/dist/ssr/Plant";
import { Student } from "@phosphor-icons/react/dist/ssr/Student";
import { publicUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { revealDelay } from "@/components/site/ui";

export function ProgramBento({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-5 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-12", className)}>
      {/* Global Agriculture */}
      <article
        className="group relative min-h-[26rem] overflow-hidden rounded-[2rem] bg-leaf-800 p-1.5 ring-1 ring-ink/10 lg:col-span-7 lg:row-span-2"
        data-reveal
      >
        <div className="relative h-full overflow-hidden rounded-[calc(2rem-0.375rem)]">
          <Image
            src={publicUrl("seed/program-agri.webp")}
            alt="Kebun anggur, sektor pertanian dan perkebunan"
            fill
            sizes="(min-width: 1024px) 44rem, 100vw"
            className="object-cover transition-transform duration-[1.6s] ease-spring group-hover:scale-[1.04]"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-leaf-900 via-leaf-900/55 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-7 text-white md:p-10">
            <span className="flex size-12 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20 backdrop-blur-sm">
              <Plant size={22} weight="light" aria-hidden />
            </span>
            <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-flame-300">Global Career Program 01</p>
            <h3 className="mt-2 font-display text-[2.2rem] leading-[1.05] tracking-[-0.02em] md:text-[2.8rem]">Global Agriculture</h3>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/75">
              Penempatan CPMI formal maupun informal ke Australia &amp; New Zealand, khususnya sektor pertanian dan
              perkebunan anggur, bersama PT Odilia Bintang Raya.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["Keterampilan pertanian", "Bahasa Inggris kerja", "Disiplin kerja", "Kesadaran K3"].map((t) => (
                <li key={t} className="rounded-full bg-white/12 px-3 py-1 text-[12.5px] ring-1 ring-white/15">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>

      {/* Spa Therapist */}
      <article
        className="group relative overflow-hidden rounded-[2rem] bg-ink/[0.035] p-1.5 ring-1 ring-ink/[0.06] lg:col-span-5"
        data-reveal
        style={revealDelay(100)}
      >
        <div className="grid h-full overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white sm:grid-cols-[1fr_11rem]">
          <div className="p-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-leaf-600">Global Career Program 02</p>
            <h3 className="mt-2 font-display text-[1.75rem] leading-[1.1] tracking-[-0.01em] text-ink">Spa Therapist Nusantara</h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
              Spa &amp; Wellness Academy bersama Pemkot Bogor, dengan jalur karier bertahap.
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-brand-700">
              <span className="rounded-full bg-brand-50 px-2.5 py-1">Domestik</span>
              <span aria-hidden className="text-ink/30">→</span>
              <span className="rounded-full bg-brand-50 px-2.5 py-1">Magang</span>
              <span aria-hidden className="text-ink/30">→</span>
              <span className="rounded-full bg-flame-100 px-2.5 py-1 text-flame-600">Global</span>
            </p>
          </div>
          <div className="relative hidden sm:block">
            <Image
              src={publicUrl("seed/program-spa.webp")}
              alt=""
              fill
              sizes="11rem"
              className="object-cover transition-transform duration-[1.4s] ease-spring group-hover:scale-[1.05]"
            />
          </div>
        </div>
      </article>

      {/* Languages */}
      <article
        className="relative overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-white lg:col-span-5"
        data-reveal
        style={revealDelay(180)}
      >
        <div aria-hidden className="pointer-events-none absolute -right-6 -top-4 select-none font-display text-[6.5rem] italic leading-none text-white/[0.07]">
          こんにちは
        </div>
        <span className="flex size-11 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/15">
          <GlobeHemisphereEast size={20} weight="light" aria-hidden />
        </span>
        <h3 className="mt-5 font-display text-[1.75rem] leading-[1.1]">Kelas bahasa intensif</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">
          Pengkayaan bahasa dan budaya kerja, termasuk persiapan JFT &amp; SSW untuk Jepang.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 text-[13px] font-semibold">
          {["English", "日本語 Japanese", "Türkçe Turkish"].map((l) => (
            <li key={l} className="rounded-full bg-white px-3 py-1 text-brand-800">
              {l}
            </li>
          ))}
        </ul>
      </article>

      {[
        {
          Icon: Student,
          tag: "Pola Sekolah · B2B",
          title: "Kemitraan SMA/SMK se-Bogor Raya",
          text: "Kurikulum bahasa asing intensif sejak kelas 11, praktik skill 2–3 bulan pasca lulus, lalu penempatan.",
        },
        {
          Icon: Lightning,
          tag: "Pola Instan · B2C",
          title: "Bootcamp kilat siap kerja",
          text: "Pelatihan intensif untuk fresh graduate dan pencari kerja yang ingin segera berkarier di luar negeri.",
        },
        {
          Icon: Buildings,
          tag: "Hospitality & industri",
          title: "Penempatan domestik & global",
          text: "Perhotelan, F&B, caregiver, manufaktur, hingga konstruksi di Asia, Timur Tengah, dan Eropa.",
        },
      ].map(({ Icon, tag, title, text }, i) => (
        <article
          key={tag}
          className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/[0.06] lg:col-span-4"
          data-reveal
          style={revealDelay(i * 100)}
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-paper text-brand-600 ring-1 ring-ink/[0.06]">
            <Icon size={20} weight="light" aria-hidden />
          </span>
          <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-leaf-600">{tag}</p>
          <h3 className="mt-1.5 text-[1.2rem] font-bold leading-snug tracking-tight text-ink">{title}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{text}</p>
        </article>
      ))}
    </div>
  );
}
