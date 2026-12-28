import { redirect } from "next/navigation";
import { SlotArt } from "@/components/SlotArt";
import { SlotCard } from "@/components/admin/SlotCard";
import { adminAktif, sudahMasuk } from "@/lib/auth";
import { dbAktif } from "@/lib/db";
import { daftarMeta } from "@/lib/foto-store";
import { getMenu } from "@/lib/menu-store";
import { AdminTop } from "@/components/admin/AdminTop";
import { GRUP_JUDUL, semuaSlot, type Grup } from "@/lib/slots";
import { KAFE } from "@/lib/config";

export const metadata = { title: "Foto situs" };
export const dynamic = "force-dynamic";

const waktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: KAFE.zonaWaktu });

export default async function Admin() {
  if (!adminAktif() || !(await sudahMasuk())) redirect("/admin/login");
  const aktif = dbAktif();
  const meta = new Map((await daftarMeta()).map((m) => [m.slot, m]));
  const slots = semuaSlot(await getMenu());
  const grup: Grup[] = ["beranda", "menu", "tentang"];

  return (
    <div className="wrap adm-wrap">
      <AdminTop aktif="foto" judul="Foto situs" catatan={`${meta.size} dari ${slots.length} tempat foto sudah diganti. Sisanya memakai gambar bawaan.`} />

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
            {slots.filter((s) => s.grup === g).map((s) => {
              const m = meta.get(s.id);
              return (
                <SlotCard
                  key={s.id}
                  id={s.id}
                  label={s.label}
                  petunjuk={s.petunjuk}
                  rasio={s.rasio}
                  maksPx={s.maksPx}
                  url={m ? `/api/foto/${s.id}?v=${m.versi}&w=480` : undefined}
                  info={m ? `${Math.round(m.bytes / 1024)} KB (${m.lebar.length > 0 ? `${m.lebar.length} ukuran WebP` : "format lama"}) · diubah ${waktu.format(new Date(m.versi))}` : undefined}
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
