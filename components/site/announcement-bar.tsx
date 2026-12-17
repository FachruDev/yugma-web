import Link from "next/link";
import { Megaphone } from "@phosphor-icons/react/dist/ssr/Megaphone";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import type { AnnouncementSettings } from "@/lib/settings";

export function AnnouncementBar({ announcement }: { announcement: AnnouncementSettings }) {
  if (!announcement.enabled || !announcement.text) return null;
  const inner = (
    <>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-flame-400 text-ink">
        <Megaphone size={13} weight="fill" aria-hidden />
      </span>
      <span className="truncate">{announcement.text}</span>
      {announcement.href ? (
        <span className="hidden shrink-0 items-center gap-1 font-semibold text-flame-300 sm:inline-flex">
          {announcement.linkLabel || "Selengkapnya"}
          <ArrowRight size={13} weight="bold" aria-hidden className="transition-transform duration-500 ease-spring group-hover:translate-x-0.5" />
        </span>
      ) : null}
    </>
  );
  const cls = "group mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2.5 text-[13px] text-white/90";
  return (
    <div className="bg-brand-900" role="region" aria-label="Pengumuman">
      {announcement.href ? (
        <Link href={announcement.href} className={cls}>
          {inner}
        </Link>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </div>
  );
}
