import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { previewCard as colours } from "@/lib/preview-card";
import { site } from "@/lib/site";

export const alt = `${site.name}: draw names with family, friends or your team`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function PreviewImage() {
  const gift = await readFile(join(process.cwd(), "src/app/icon.svg"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          background: colours.background,
          color: colours.foreground,
          border: `16px solid ${colours.border}`,
        }}
      >
        <img alt="" src={`data:image/svg+xml;base64,${gift}`} width={224} height={224} />
        <div style={{ fontSize: 104 }}>{site.name}</div>
        <div style={{ fontSize: 42, color: colours.highlight }}>Everyone gets a match. Nobody else finds out.</div>
      </div>
    ),
    size,
  );
}
