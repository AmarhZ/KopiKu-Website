import { cache } from "react";
import QRCode from "qrcode";
import { dbAktif, pool, siapkanSkema } from "./db";
import { periksaQris, qrisBernominal, type InfoQris } from "./qris";

/** QRIS awal dari berkas QRIS merchant milik pemilik kafe. Bisa diganti atau dimatikan dari admin. */
export const QRIS_BAWAAN =
  "00020101021126760024ID.CO.SPEEDCASH.MERCHANT01189360081530005184400215ID10260051844070303UKE51440014ID.CO.QRIS.WWW0215ID10266411957830303UKE5204597853033605802ID5904MARR6006MIMIKA61059991062410509S486801490117202611191957484980703A016304AC33";

const KUNCI = "qris";
const MATI = "mati";

export interface Qris {
  payload: string;
  info: InfoQris;
  /** true bila memakai QRIS bawaan, bukan yang diunggah admin. */
  bawaan: boolean;
}

/** QRIS yang aktif, atau null bila dimatikan atau tidak valid. */
export const getQris = cache(async (): Promise<Qris | null> => {
  let nilai: string | undefined;
  if (dbAktif()) {
    try {
      await siapkanSkema();
      nilai = (await pool().query<{ nilai: string }>("SELECT nilai FROM pengaturan WHERE kunci = $1", [KUNCI])).rows[0]?.nilai;
    } catch (e) {
      console.error("Gagal membaca QRIS:", e instanceof Error ? e.message : e);
    }
  }
  if (nilai === MATI) return null;
  const v = periksaQris(nilai ?? QRIS_BAWAAN);
  return v.ok ? { payload: v.payload, info: v.info, bawaan: nilai === undefined } : null;
});

export async function simpanQris(payload: string): Promise<void> {
  await siapkanSkema();
  await pool().query("INSERT INTO pengaturan (kunci, nilai) VALUES ($1,$2) ON CONFLICT (kunci) DO UPDATE SET nilai = $2", [KUNCI, payload]);
}

export async function matikanQris(): Promise<void> {
  await simpanQris(MATI);
}

export async function pulihkanQrisBawaan(): Promise<void> {
  await siapkanSkema();
  await pool().query("DELETE FROM pengaturan WHERE kunci = $1", [KUNCI]);
}

const opsiSvg = { type: "svg", margin: 2, errorCorrectionLevel: "M" } as const;

/** Gambar QR (SVG) untuk nominal tertentu, siap ditampilkan. */
export async function gambarQris(q: Qris, nominal: number): Promise<string> {
  return QRCode.toString(qrisBernominal(q.payload, nominal), opsiSvg);
}

/** Gambar QR statis (tanpa nominal) untuk pratinjau di admin. */
export async function gambarQrisStatis(payload: string): Promise<string> {
  return QRCode.toString(payload, opsiSvg);
}
