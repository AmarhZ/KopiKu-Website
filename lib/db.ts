import { Pool } from "pg";

/** Koneksi ke Neon (atau Postgres lain) lewat DATABASE_URL. */
const g = globalThis as unknown as { __kopikuPool?: Pool; __kopikuSkema?: Promise<void> };

export const dbAktif = (): boolean => Boolean(process.env.DATABASE_URL);

export function pool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi");
  g.__kopikuPool ??= new Pool({
    connectionString: url,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });
  return g.__kopikuPool;
}

const SKEMA = `
CREATE TABLE IF NOT EXISTS foto (
  slot       text PRIMARY KEY,
  mime       text NOT NULL,
  data       bytea,
  bytes      integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE foto ADD COLUMN IF NOT EXISTS lebar integer;
ALTER TABLE foto ADD COLUMN IF NOT EXISTS tinggi integer;
ALTER TABLE foto ALTER COLUMN data DROP NOT NULL;
CREATE TABLE IF NOT EXISTS foto_varian (
  slot  text NOT NULL REFERENCES foto(slot) ON DELETE CASCADE,
  lebar integer NOT NULL,
  mime  text NOT NULL,
  data  bytea NOT NULL,
  bytes integer NOT NULL,
  PRIMARY KEY (slot, lebar)
);
CREATE TABLE IF NOT EXISTS pengaturan (
  kunci text PRIMARY KEY,
  nilai text NOT NULL
);
CREATE TABLE IF NOT EXISTS menu (
  id         text PRIMARY KEY,
  urutan     integer NOT NULL,
  nama       text NOT NULL,
  kategori   text NOT NULL,
  harga      integer NOT NULL,
  deskripsi  text NOT NULL DEFAULT '',
  catatan    text NOT NULL DEFAULT '',
  warna      text NOT NULL DEFAULT '#c9d3bd',
  suhu       text NOT NULL DEFAULT '-',
  susu       boolean NOT NULL DEFAULT false,
  vegetarian boolean NOT NULL DEFAULT false,
  manis      boolean NOT NULL DEFAULT false,
  pedas      boolean NOT NULL DEFAULT false,
  label      text[] NOT NULL DEFAULT '{}',
  habis      boolean NOT NULL DEFAULT false,
  favorit    boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS pesanan (
  id          bigserial PRIMARY KEY,
  dibuat      timestamptz NOT NULL DEFAULT now(),
  status      text NOT NULL DEFAULT 'baru',
  nama        text NOT NULL DEFAULT '',
  pengambilan text NOT NULL,
  catatan     text NOT NULL DEFAULT '',
  total       integer NOT NULL,
  item        jsonb NOT NULL
);
ALTER TABLE menu ADD COLUMN IF NOT EXISTS opsi jsonb NOT NULL DEFAULT '[]';
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bayar text NOT NULL DEFAULT 'kafe';
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS lunas boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS pesanan_dibuat_idx ON pesanan (dibuat DESC);
CREATE TABLE IF NOT EXISTS ulasan (
  id            bigserial PRIMARY KEY,
  dibuat        timestamptz NOT NULL DEFAULT now(),
  nama          text NOT NULL,
  rating        smallint CHECK (rating BETWEEN 1 AND 5),
  teks          text NOT NULL,
  sumber        text NOT NULL DEFAULT 'Situs',
  status        text NOT NULL DEFAULT 'menunggu',
  kode_pesanan  text UNIQUE,
  terverifikasi boolean NOT NULL DEFAULT false,
  balasan       text
);
CREATE INDEX IF NOT EXISTS ulasan_status_idx ON ulasan (status, dibuat DESC)`;

/** Membuat tabel bila belum ada. Aman dipanggil berkali-kali. */
export function siapkanSkema(): Promise<void> {
  g.__kopikuSkema ??= pool()
    .query(SKEMA)
    .then(() => undefined)
    .catch((e) => {
      g.__kopikuSkema = undefined;
      throw e;
    });
  return g.__kopikuSkema;
}
