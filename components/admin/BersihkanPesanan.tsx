"use client";

import { useActionState } from "react";
import { bersihkan, type HasilPesanan } from "@/app/admin/pesanan/actions";

export function BersihkanPesanan() {
  const [s, aksi, jalan] = useActionState<HasilPesanan, FormData>(bersihkan, {});
  return (
    <form action={aksi} className="adm-del">
      <button type="submit" className="adm-btn" disabled={jalan}>Hapus pesanan selesai atau batal yang lebih dari 90 hari</button>
      <span className={`adm-msg${s.galat ? " bad" : ""}`} role="status" aria-live="polite">{s.galat ?? s.ok}</span>
    </form>
  );
}
