import { asalSama } from "@/lib/auth";
import { ipDari, terlaluBanyak } from "@/lib/batas";
import { dbAktif } from "@/lib/db";
import { kirimUlasan } from "@/lib/ulasan-store";

const json = (data: object, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** Ulasan dari pengunjung. Tidak langsung tampil: menunggu diperiksa pemilik di admin. */
export async function POST(req: Request) {
  if (!asalSama(req)) return json({ galat: "Permintaan ditolak." }, 403);
  if (terlaluBanyak(`ulasan:${ipDari(req)}`, 3, 60 * 60 * 1000)) return json({ galat: "Terlalu banyak ulasan dari perangkat ini. Coba lagi nanti." }, 429);
  if (!dbAktif()) return json({ galat: "Ulasan belum bisa dikirim saat ini." }, 503);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ galat: "Data tidak terbaca." }, 400);
  }
  // Kolom jebakan: manusia tidak melihatnya, bot biasanya mengisinya. Dijawab seolah berhasil.
  if (typeof b.website === "string" && b.website !== "") return json({ ok: true });
  try {
    const hasil = await kirimUlasan({
      nama: String(b.nama ?? "").trim(),
      rating: Number(b.rating),
      teks: String(b.teks ?? "").replace(/\r/g, "").trim(),
      kodePesanan: String(b.kodePesanan ?? "").trim(),
      setuju: b.setuju === true,
    });
    return hasil.ok ? json({ ok: true, terverifikasi: hasil.terverifikasi }) : json({ galat: hasil.galat }, 422);
  } catch (e) {
    console.error("Gagal menyimpan ulasan:", e instanceof Error ? e.message : e);
    return json({ galat: "Ulasan tidak dapat disimpan." }, 500);
  }
}
