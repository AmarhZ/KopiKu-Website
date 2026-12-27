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
  data       bytea NOT NULL,
  bytes      integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`;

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
