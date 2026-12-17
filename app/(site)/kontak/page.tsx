import type { Metadata } from "next";
import { Clock } from "@phosphor-icons/react/dist/ssr/Clock";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { InstagramLogo } from "@phosphor-icons/react/dist/ssr/InstagramLogo";
import { MapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr/WhatsappLogo";
import { ContactForm } from "@/components/site/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { Bezel, Container } from "@/components/site/ui";
import { getSiteSettings } from "@/lib/data/public";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi Yugma Foundation di Gedung BLK Disnaker Kota Bogor, via WhatsApp 0815-7000-942, atau email.",
  alternates: { canonical: "/kontak" },
};

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  const items = [
    { Icon: WhatsappLogo, label: "WhatsApp", value: contact.phone, href: whatsappLink(contact.whatsapp, "Halo Yugma Foundation!") },
    { Icon: EnvelopeSimple, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { Icon: InstagramLogo, label: "Instagram", value: `@${contact.instagram.replace(/^@/, "")}`, href: `https://instagram.com/${contact.instagram.replace(/^@/, "")}` },
    { Icon: Clock, label: "Jam layanan", value: contact.officeHours },
  ].filter((i) => i.value && i.value !== "@");

  return (
    <>
      <PageHero
        eyebrow="Hubungi kami"
        crumbs={[{ href: "/kontak", label: "Kontak" }]}
        title={
          <>
            Mari bicara tentang <span className="italic text-leaf-600">masa depan Anda</span>
          </>
        }
        description="Konsultasi gratis seputar program bahasa, pelatihan, dan lowongan luar negeri. Kami biasanya membalas di hari kerja yang sama."
      />
      <section className="pb-28">
        <Container className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {items.map(({ Icon, label, value, href }) => {
              const inner = (
                <>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <Icon size={22} weight="light" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
                    <span className="mt-0.5 block break-words font-semibold text-ink">{value}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-4 rounded-[1.75rem] bg-white p-5 ring-1 ring-ink/[0.06]";
              return href ? (
                <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={`${cls} transition-shadow duration-500 hover:shadow-[0_24px_48px_-28px_rgba(12,26,43,0.3)]`}>
                  {inner}
                </a>
              ) : (
                <div key={label} className={cls}>
                  {inner}
                </div>
              );
            })}
            <div className="rounded-[1.75rem] bg-brand-800 p-6 text-white">
              <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/60">
                <MapPin size={16} weight="light" aria-hidden /> Alamat kantor
              </p>
              <p className="mt-3 text-[15px] leading-relaxed">{contact.address}</p>
              <a href={contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-flame-300 underline underline-offset-4">
                Buka di Google Maps
              </a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Bezel innerClassName="p-7 md:p-10">
              <h2 className="font-display text-[2rem] leading-tight tracking-[-0.02em] text-ink">Kirim pesan</h2>
              <p className="mt-2 text-[15px] text-muted">Isi formulir di bawah ini, tim kami akan menghubungi Anda kembali.</p>
              <div className="relative mt-8">
                <ContactForm />
              </div>
            </Bezel>
          </div>
        </Container>
        <Container className="mt-8">
          <div className="overflow-hidden rounded-[2rem] ring-1 ring-ink/[0.06]">
            <iframe
              title="Peta lokasi Yugma Foundation"
              src={`https://www.google.com/maps?q=${encodeURIComponent("Balai Latihan Kerja Kota Bogor, Jl. Pahlawan No.144, Empang, Bogor Selatan")}&output=embed`}
              className="h-[24rem] w-full grayscale-[30%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </section>
    </>
  );
}
