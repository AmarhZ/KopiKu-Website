import type { MenuItem } from "@/lib/menu";
import type { FotoRef } from "@/lib/foto-store-klien";
import { Art } from "./Art";
import { FotoImg } from "./FotoImg";

/** Gambar menu. Foto asli (src) menutupi ilustrasi bila ada; kalau tidak, ilustrasi yang tampil. */
export function Pic({ item, src, sizes }: { item: MenuItem; src?: FotoRef; sizes?: string }) {
  return (
    <div className="pic">
      <Art item={item} />
      {src && <FotoImg foto={src} alt={item.nama} sizes={sizes} />}
    </div>
  );
}
