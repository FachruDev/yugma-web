import { AnnouncementBar } from "@/components/site/announcement-bar";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { PageViewTracker } from "@/components/site/page-view-tracker";
import { getSiteSettings } from "@/lib/data/public";
import { whatsappLink } from "@/lib/utils";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  return (
    <div className="grain flex min-h-dvh flex-col">
      <a
        href="#konten"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Lewati ke konten
      </a>
      <AnnouncementBar announcement={settings.announcement} />
      <SiteHeader
        whatsappHref={whatsappLink(settings.contact.whatsapp, "Halo Yugma Foundation, saya ingin berkonsultasi.")}
      />
      <main id="konten" className="flex-1">
        {children}
      </main>
      <SiteFooter contact={settings.contact} />
      <PageViewTracker />
    </div>
  );
}
