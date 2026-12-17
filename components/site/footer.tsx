import Image from "next/image";
import Link from "next/link";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { FacebookLogo } from "@phosphor-icons/react/dist/ssr/FacebookLogo";
import { InstagramLogo } from "@phosphor-icons/react/dist/ssr/InstagramLogo";
import { MapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import { Phone } from "@phosphor-icons/react/dist/ssr/Phone";
import { TiktokLogo } from "@phosphor-icons/react/dist/ssr/TiktokLogo";
import { cacheLife } from "next/cache";
import { NAV_LINKS, SITE } from "@/lib/site";
import type { ContactSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export async function SiteFooter({ contact }: { contact: ContactSettings }) {
  "use cache";
  cacheLife("days");
  const socials = [
    contact.instagram && { href: `https://instagram.com/${contact.instagram.replace(/^@/, "")}`, label: "Instagram", Icon: InstagramLogo },
    contact.facebook && {
      href: contact.facebook.startsWith("http") ? contact.facebook : `https://facebook.com/search/top?q=${encodeURIComponent(contact.facebook)}`,
      label: "Facebook",
      Icon: FacebookLogo,
    },
    contact.tiktok && { href: `https://tiktok.com/@${contact.tiktok.replace(/^@/, "")}`, label: "TikTok", Icon: TiktokLogo },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof InstagramLogo }[];

  return (
    <footer className="relative overflow-hidden bg-brand-950 text-white">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-brand-600/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-52 left-10 size-[28rem] rounded-full bg-leaf-600/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 md:px-8 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white p-2">
                <Image src="/brand/mark.png" alt="" width={48} height={51} className="h-10 w-auto" />
              </span>
              <div>
                <p className="text-lg font-extrabold tracking-tight">{SITE.name}</p>
                <p className="text-sm text-white/55">{SITE.legalName}</p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/65">
              Membangun ekosistem pendidikan, pelatihan, dan mobilitas kerja global yang aman, profesional, dan
              transparan bagi sumber daya manusia Indonesia.
            </p>
            {socials.length ? (
              <ul className="mt-8 flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex size-11 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/15"
                    >
                      <Icon size={20} weight="light" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Tautan footer" className="lg:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">Jelajahi</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/75 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">Hubungi kami</p>
            <ul className="mt-5 space-y-4 text-[15px] text-white/75">
              <li className="flex gap-3">
                <MapPin size={20} weight="light" className="mt-0.5 shrink-0 text-flame-300" aria-hidden />
                <a href={contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {contact.address}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone size={20} weight="light" className="mt-0.5 shrink-0 text-flame-300" aria-hidden />
                <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {contact.phone} <span className="text-white/45">(WhatsApp)</span>
                </a>
              </li>
              <li className="flex gap-3">
                <EnvelopeSimple size={20} weight="light" className="mt-0.5 shrink-0 text-flame-300" aria-hidden />
                <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p aria-hidden className="mt-20 select-none font-display text-[18vw] leading-[0.8] tracking-[-0.04em] text-white/[0.05] md:text-[11rem]">
          Yugma.
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.legalName}. Seluruh hak dilindungi.
          </p>
          <p>Bermitra dengan Dinas Tenaga Kerja Kota Bogor · UPTD Balai Latihan Kerja</p>
        </div>
        <p className="mt-4 text-[12.5px] text-white/40">
          Dirancang &amp; dikembangkan oleh{" "}
          <a
            href="https://ryuartistry.com"
            target="_blank"
            rel="noopener"
            translate="no"
            className="font-semibold text-white/70 underline-offset-4 transition-colors hover:text-flame-300 hover:underline"
          >
            Ryuartistry
          </a>
        </p>
      </div>
    </footer>
  );
}
