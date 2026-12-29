/** Pembatas laju sederhana di memori. Hanya penahan dasar: di hosting tanpa-status tiap instans punya hitungannya sendiri. */
const catatan = new Map<string, number[]>();

export function terlaluBanyak(kunci: string, maks: number, jendelaMs: number): boolean {
  const sekarang = Date.now();
  const baru = (catatan.get(kunci) ?? []).filter((t) => sekarang - t < jendelaMs);
  if (baru.length >= maks) {
    catatan.set(kunci, baru);
    return true;
  }
  baru.push(sekarang);
  catatan.set(kunci, baru);
  if (catatan.size > 5000) for (const [k, v] of catatan) if (v.every((t) => sekarang - t >= jendelaMs)) catatan.delete(k);
  return false;
}

export function ipDari(req: Request): string {
  return (req.headers.get("x-forwarded-for") ?? "lokal").split(",")[0].trim() || "lokal";
}
