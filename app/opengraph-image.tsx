import { ImageResponse } from "next/og";
import sharp from "sharp";
import { bacaFoto } from "@/lib/foto-store";
import { getPengaturan } from "@/lib/pengaturan-store";

export const alt = "KopiKu, kedai kopi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

/** Gambar pratinjau tautan. Memakai foto utama beranda bila sudah diunggah; kalau belum, latar hijau polos. */
export default async function Gambar() {
  const { p } = await getPengaturan();
  let latar: string | null = null;
  try {
    const foto = await bacaFoto("beranda-hero", 1600);
    if (foto) {
      const jpg = await sharp(foto.data).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
      latar = `data:image/jpeg;base64,${jpg.toString("base64")}`;
    }
  } catch (e) {
    console.error("Gagal membuat latar gambar OG:", e instanceof Error ? e.message : e);
  }
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#274637", color: "#fff" }}>
        {latar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={latar} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover" }} />
        )}
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(180deg, rgba(15,28,21,0.15) 0%, rgba(15,28,21,0.88) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72, gap: 14, width: "100%" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#f4d67c" }}>KopiKu</div>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 800, lineHeight: 1.02, maxWidth: 940 }}>{p.heroJudul}</div>
          <div style={{ display: "flex", fontSize: 32, color: "#e8eee8", maxWidth: 940 }}>{p.heroSub}</div>
        </div>
      </div>
    ),
    size,
  );
}
