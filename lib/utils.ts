export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const TZ = "Asia/Jakarta";

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const shortFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
const dateTimeFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TZ,
});

function toDate(value: Date | string) {
  return typeof value === "string" ? new Date(value.length === 10 ? `${value}T00:00:00+07:00` : value) : value;
}

export function formatDate(value: Date | string | null | undefined, style: "long" | "short" = "long") {
  if (!value) return "";
  return (style === "long" ? dateFmt : shortFmt).format(toDate(value));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "";
  return dateTimeFmt.format(toDate(value));
}

/** ISO yyyy-mm-dd in Jakarta time, for <time dateTime> and date inputs. */
export function isoDate(value: Date | string | null | undefined) {
  if (!value) return "";
  const d = toDate(value);
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function readingMinutes(html: string) {
  const words = stripHtml(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function whatsappLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Splits textarea input into a clean list (one item per line). */
export function linesToList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((s) => s.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

/** Value for <input type="datetime-local">, in Jakarta time. */
export function toDateTimeInput(value: Date | null | undefined) {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Parses a datetime-local (or date) value entered in Jakarta time. */
export function fromDateTimeInput(value: string) {
  if (!value) return null;
  const v = value.length === 10 ? `${value}T00:00` : value;
  const d = new Date(`${v}:00+07:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
