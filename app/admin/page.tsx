import Link from "next/link";
import { redirect } from "next/navigation";
import { keluar } from "./actions";
import { SlotArt } from "@/components/SlotArt";
import { SlotCard } from "@/components/admin/SlotCard";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { dbAktif } from "@/lib/db";
import { daftarMeta } from "@/lib/foto-store";
import { GRUP_JUDUL, SLOTS, type Grup } from "@/lib/slots";
import { KAFE } from "@/lib/config";

export const metadata = { title: "Foto situs" };
export const dynamic = "force-dynamic";

const waktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: KAFE.zonaWaktu });

export default async function Admin() {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const aktif = dbAktif();
  const meta = new Map((await daftarMeta()).map((m) => [m.slot, m]));
  const grup: Grup[] = ["beranda", "menu", "tentang"];

  return (
    <div className="wrap adm-wrap">
      <header className="adm-top">
        <div>
          <h1>Foto situs</h1>
          <p className="hint">{meta.size} dari {SLOTS.length} tempat foto sudah diganti. Sisanya memakai gambar bawaan.</p>
        </div>
        <div className="adm-nav">
          <Link href="/" target="_blank">Lihat situs</Link>
          <form action={keluar}><button className="adm-btn" type="submit">Keluar</button></form>
        </div>
      </header>

      {!aktif && (
        <div className="panel adm-warn" role="alert">
          <h3>Database belum tersambung</h3>
          <p>Isi variabel lingkungan <code>DATABASE_URL</code> dengan connection string Neon, lalu jalankan ulang server. Selama belum diisi, unggahan tidak bisa disimpan.</p>
        </div>
      )}

      <p className="hint">Foto dikecilkan otomatis di browser sebelum diunggah. Perubahan tampil di situs dalam beberapa detik. Anda juga bisa menyeret foto ke kotak pratinjau.</p>

      <nav className="adm-jump" aria-label="Lompat ke bagian">
        {grup.map((g) => <a key={g} href={`#${g}`}>{GRUP_JUDUL[g]}</a>)}
      </nav>

      {grup.map((g) => (
        <section key={g} id={g} className="adm-sec">
          <h2>{GRUP_JUDUL[g]}</h2>
          <div className="adm-grid">
            {SLOTS.filter((s) => s.grup === g).map((s) => {
              const m = meta.get(s.id);
              return (
                <SlotCard
                  key={s.id}
                  id={s.id}
                  label={s.label}
                  petunjuk={s.petunjuk}
                  rasio={s.rasio}
                  maksPx={s.maksPx}
                  url={m ? `/api/foto/${s.id}?v=${m.versi}` : undefined}
                  info={m ? `${Math.round(m.bytes / 1024)} KB · diubah ${waktu.format(new Date(m.versi))}` : undefined}
                  bawaan={<SlotArt slot={s} />}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
