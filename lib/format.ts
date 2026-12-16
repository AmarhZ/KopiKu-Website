/** Format Rupiah, misalnya 38000 menjadi "Rp 38.000". Dibuat manual agar sama di server dan browser. */
export function rupiah(v: number): string {
  return "Rp " + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
