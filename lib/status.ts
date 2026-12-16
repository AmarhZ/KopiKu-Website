import { KAFE } from "./config";

export interface StatusBuka {
  buka: boolean;
  teks: string;
}

const HARI = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const jam = (h: number) => String(h).padStart(2, "0") + ".00";

/** Hitung apakah kafe sedang buka, memakai zona waktu kafe (bukan zona waktu pengunjung). */
export function statusSekarang(now: Date = new Date()): StatusBuka {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: KAFE.zonaWaktu,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const hari = HARI.indexOf(get("weekday"));
  const menit = Number(get("hour")) * 60 + Number(get("minute"));
  const [buka, tutup] = KAFE.jam[hari];
  if (menit >= buka * 60 && menit < tutup * 60) return { buka: true, teks: `Buka sekarang, tutup pukul ${jam(tutup)}` };
  if (menit < buka * 60) return { buka: false, teks: `Tutup, buka hari ini pukul ${jam(buka)}` };
  return { buka: false, teks: `Tutup, buka besok pukul ${jam(KAFE.jam[(hari + 1) % 7][0])}` };
}
