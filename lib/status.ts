export interface StatusBuka {
  buka: boolean;
  teks: string;
}

const HARI = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const jam = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;

/** Hitung apakah kafe sedang buka, memakai zona waktu kafe (bukan zona waktu pengunjung). Jam dalam menit sejak tengah malam. */
export function statusSekarang(jadwal: Record<number, [number, number]>, zona: string, now: Date = new Date()): StatusBuka {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const hari = HARI.indexOf(get("weekday"));
  const menit = Number(get("hour")) * 60 + Number(get("minute"));
  const [buka, tutup] = jadwal[hari];
  if (menit >= buka && menit < tutup) return { buka: true, teks: `Buka sekarang, tutup pukul ${jam(tutup)}` };
  if (menit < buka) return { buka: false, teks: `Tutup, buka hari ini pukul ${jam(buka)}` };
  return { buka: false, teks: `Tutup, buka besok pukul ${jam(jadwal[(hari + 1) % 7][0])}` };
}
