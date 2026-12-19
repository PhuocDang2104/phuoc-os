import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

// Keep the original PDF off main and serve a verified local copy at /resume.pdf.
const url = "https://github.com/PhuocDang2104/phuoc-os/releases/download/cv-2026-12-14/DangNhuPhuoc_ICB_CV.pdf";
const sha256 = "af6fdf9457eedec60c8896943e48432532a953e09ad8799b40c31956a465e41c";
const file = new URL("../public/resume.pdf", import.meta.url);
const digest = (data) => createHash("sha256").update(data).digest("hex");
const cached = await readFile(file).catch((error) => {
  if (error.code !== "ENOENT") throw error;
});

if (!cached || digest(cached) !== sha256) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`CV download failed (HTTP ${response.status})`);
  const pdf = Buffer.from(await response.arrayBuffer());
  if (digest(pdf) !== sha256) throw new Error("Unexpected CV checksum");
  await writeFile(file, pdf);
}
