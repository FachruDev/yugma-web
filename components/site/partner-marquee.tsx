import Image from "next/image";
import type { Partner } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export function PartnerMarquee({ partners, className }: { partners: Partner[]; className?: string }) {
  const items = partners.filter((p) => p.logoUrl);
  if (!items.length) return null;
  const loop = [...items, ...items];
  return (
    <div
      className={cn(
        "group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]",
        className,
      )}
    >
      <ul className="flex w-max animate-marquee items-center gap-16 pr-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {loop.map((p, i) => (
          <li key={`${p.id}-${i}`} aria-hidden={i >= items.length} className="flex items-center gap-4">
            <span className="relative block h-14 w-20">
              <Image
                src={p.logoUrl!}
                alt={i >= items.length ? "" : p.name}
                fill
                sizes="80px"
                className="object-contain opacity-80 grayscale transition-[filter,transform,opacity] duration-500 hover:opacity-100 hover:grayscale-0"
              />
            </span>
            <span className="max-w-[11rem] text-[13px] font-semibold leading-tight text-ink/60">{p.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
