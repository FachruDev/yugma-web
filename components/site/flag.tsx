import * as round from "country-flag-icons/string/1x1";
import * as wide from "country-flag-icons/string/3x2";
import { cn } from "@/lib/utils";

const ROUND = round as unknown as Record<string, string>;
const WIDE = wide as unknown as Record<string, string>;

/** Server-rendered SVG flag, so no flag images or client JS are shipped. Round by default. */
export function Flag({
  code,
  className,
  label,
  shape = "round",
}: {
  code: string;
  className?: string;
  label?: string;
  shape?: "round" | "wide";
}) {
  const svg = (shape === "round" ? ROUND : WIDE)[code?.toUpperCase()];
  if (!svg) return null;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("flag inline-block shrink-0 overflow-hidden", shape === "round" && "rounded-full", className)}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
