import { desc } from "drizzle-orm";
import { ConfirmButton } from "@/components/admin/action-form";
import { EmptyState, PageHeader, StatusBadge } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { cn, formatDateTime, whatsappLink } from "@/lib/utils";
import { deleteMessage, markAllRead, toggleRead } from "./actions";

export const metadata = { title: "Pesan Masuk" };

const TOPIC: Record<string, string> = { umum: "Umum", lowongan: "Lowongan", pelatihan: "Pelatihan", kemitraan: "Kemitraan" };

export default async function MessagesPage() {
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);
  const unread = rows.filter((r) => !r.isRead).length;
  return (
    <>
      <PageHeader
        title="Pesan masuk"
        description={`${rows.length} pesan dari formulir kontak, ${unread} belum dibaca.`}
        action={
          unread ? (
            <form action={markAllRead}>
              <button type="submit" className="rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink ring-1 ring-ink/10 hover:bg-paper">
                Tandai semua dibaca
              </button>
            </form>
          ) : null
        }
      />
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className={cn("rounded-2xl bg-white p-5 ring-1", m.isRead ? "ring-ink/[0.07]" : "ring-flame-400/40")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    {m.name}
                    <StatusBadge tone="blue">{TOPIC[m.topic] ?? m.topic}</StatusBadge>
                    {!m.isRead ? <StatusBadge tone="amber">Baru</StatusBadge> : null}
                  </p>
                  <p className="mt-1 text-[13px] text-muted">
                    {[m.email, m.phone].filter(Boolean).join(" · ")} · {formatDateTime(m.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {m.phone ? (
                    <a href={whatsappLink(m.phone, `Halo ${m.name}, terima kasih telah menghubungi Yugma Foundation.`)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-leaf-50 px-3 py-1.5 text-[13px] font-semibold text-leaf-700 hover:bg-leaf-100">
                      Balas WhatsApp
                    </a>
                  ) : null}
                  {m.email ? (
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent("Balasan dari Yugma Foundation")}`} className="rounded-full bg-brand-50 px-3 py-1.5 text-[13px] font-semibold text-brand-700 hover:bg-brand-100">
                      Balas email
                    </a>
                  ) : null}
                  <form action={toggleRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="read" value={m.isRead ? "0" : "1"} />
                    <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink/70 hover:bg-paper">
                      {m.isRead ? "Tandai belum dibaca" : "Tandai dibaca"}
                    </button>
                  </form>
                  <ConfirmButton action={deleteMessage} hidden={{ id: m.id }} confirmText={`Hapus pesan dari ${m.name}?`}>
                    Hapus
                  </ConfirmButton>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-[14.5px] leading-relaxed text-ink/85">{m.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Belum ada pesan">Pesan dari formulir di halaman Kontak akan muncul di sini.</EmptyState>
      )}
    </>
  );
}
