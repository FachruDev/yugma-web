import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Yugma Foundation — Education · Training · Global Opportunity";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo = await readFile(join(process.cwd(), "public/brand/mark.png"));
const src = `data:image/png;base64,${logo.toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #062641 0%, #0a4e82 70%, #357035 130%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", background: "white", borderRadius: 28, padding: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={84} height={89} alt="" />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>YUGMA FOUNDATION</div>
            <div style={{ fontSize: 24, opacity: 0.7 }}>Yayasan Yugma Jaya Nitya</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
            Membuka jalan aman menuju karier global
          </div>
          <div style={{ marginTop: 24, fontSize: 26, color: "#f6c252" }}>Education · Training · Global Opportunity</div>
        </div>
      </div>
    ),
    size,
  );
}
