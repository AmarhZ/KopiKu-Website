/** Bagian foto yang aman dipakai di browser (tanpa sharp atau database). */
export interface FotoRef {
  u: string;
  w: number[];
}

export function atributFoto(ref: FotoRef): { src: string; srcSet?: string } {
  if (ref.w.length === 0) return { src: ref.u };
  const pilih = ref.w.find((w) => w >= 960) ?? ref.w[ref.w.length - 1];
  return { src: `${ref.u}&w=${pilih}`, srcSet: ref.w.map((w) => `${ref.u}&w=${w} ${w}w`).join(", ") };
}
