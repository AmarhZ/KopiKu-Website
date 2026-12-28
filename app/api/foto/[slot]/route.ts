import { bacaFoto } from "@/lib/foto-store";

export async function GET(req: Request, ctx: { params: Promise<{ slot: string }> }) {
  const { slot } = await ctx.params;
  const url = new URL(req.url);
  const w = Number(url.searchParams.get("w"));
  const lebar = Number.isInteger(w) && w > 0 && w <= 5000 ? w : undefined;
  let foto;
  try {
    foto = await bacaFoto(slot, lebar);
  } catch (e) {
    console.error("Gagal membaca foto:", e instanceof Error ? e.message : e);
    return new Response("Database tidak dapat dihubungi", { status: 503 });
  }
  if (!foto) return new Response("Tidak ada foto", { status: 404, headers: { "Cache-Control": "no-store" } });

  const etag = `"${foto.versi}-${foto.data.length}"`;
  // Alamat yang memuat ?v=<versi> tidak pernah berubah isinya, jadi boleh disimpan lama.
  const berversi = url.searchParams.has("v");
  const headers = {
    "Content-Type": foto.mime,
    ETag: etag,
    "Cache-Control": berversi ? "public, max-age=31536000, immutable" : "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
    Vary: "Accept",
  };
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(foto.data), { headers: { ...headers, "Content-Length": String(foto.data.length) } });
}
