import { KAFE } from "@/lib/config";
import type { Ulasan } from "@/lib/ulasan";

const tgl = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: KAFE.zonaWaktu });

export function Bintang({ n }: { n: number }) {
  const bulat = Math.round(n);
  return (
    <span className="stars" role="img" aria-label={`Rating ${String(n.toFixed(1)).replace(".", ",")} dari 5`}>
      {"★".repeat(bulat)}
      {"☆".repeat(5 - bulat)}
    </span>
  );
}

export function KartuUlasan({ u }: { u: Ulasan }) {
  return (
    <article className="ul-card">
      {u.rating !== null && <Bintang n={u.rating} />}
      <blockquote>{u.teks}</blockquote>
      <div className="ul-meta">
        <cite>{u.nama}</cite>
        <span>{tgl.format(new Date(u.dibuat))}</span>
        {u.terverifikasi && <span className="ul-badge">Pelanggan terverifikasi</span>}
        {u.sumber !== "Situs" && <span>via {u.sumber}</span>}
      </div>
      {u.balasan && (
        <div className="ul-reply">
          <b>Balasan dari {KAFE.nama}</b>
          <p>{u.balasan}</p>
        </div>
      )}
    </article>
  );
}
