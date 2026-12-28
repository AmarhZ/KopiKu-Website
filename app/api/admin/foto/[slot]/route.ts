import { revalidatePath } from "next/cache";
import { asalSama, sudahMasuk } from "@/lib/auth";
import { dbAktif } from "@/lib/db";
import { hapusFoto, MAKS_BYTE, simpanFoto, tipeGambar } from "@/lib/foto-store";
import { getMenu } from "@/lib/menu-store";
import { slotById } from "@/lib/slots";

const json = (data: object, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

async function periksa(req: Request, slot: string): Promise<Response | null> {
  if (!asalSama(req)) return json({ galat: "Permintaan ditolak." }, 403);
  if (!(await sudahMasuk())) return json({ galat: "Sesi habis. Silakan masuk lagi." }, 401);
  if (!slotById(slot, await getMenu())) return json({ galat: "Tempat foto tidak dikenal." }, 404);
  if (!dbAktif()) return json({ galat: "DATABASE_URL belum diisi." }, 503);
  return null;
}

const segarkan = () => revalidatePath("/", "layout");

export async function PUT(req: Request, ctx: { params: Promise<{ slot: string }> }) {
  const { slot } = await ctx.params;
  const tolak = await periksa(req, slot);
  if (tolak) return tolak;

  const panjang = Number(req.headers.get("content-length") ?? 0);
  if (panjang > MAKS_BYTE) return json({ galat: "Foto terlalu besar. Maksimal 4 MB." }, 413);
  const isi = Buffer.from(await req.arrayBuffer());
  if (isi.length === 0) return json({ galat: "Berkas kosong." }, 400);
  if (isi.length > MAKS_BYTE) return json({ galat: "Foto terlalu besar. Maksimal 4 MB." }, 413);
  // SVG sengaja tidak diizinkan: bisa memuat skrip.
  if (!tipeGambar(isi)) return json({ galat: "Format harus JPEG, PNG, atau WebP." }, 415);

  try {
    const hasil = await simpanFoto(slot, isi);
    segarkan();
    return json({ ok: true, ...hasil });
  } catch (e) {
    console.error("Gagal menyimpan foto:", e instanceof Error ? e.message : e);
    return json({ galat: "Gagal memproses atau menyimpan foto." }, 500);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ slot: string }> }) {
  const { slot } = await ctx.params;
  const tolak = await periksa(req, slot);
  if (tolak) return tolak;
  try {
    await hapusFoto(slot);
    segarkan();
    return json({ ok: true });
  } catch (e) {
    console.error("Gagal menghapus foto:", e instanceof Error ? e.message : e);
    return json({ galat: "Gagal menghapus dari database." }, 500);
  }
}
