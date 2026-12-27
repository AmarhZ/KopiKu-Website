import type { MenuItem } from "@/lib/menu";
import { Art } from "./Art";
import { FotoImg } from "./FotoImg";

/** Gambar menu. Foto asli (src) menutupi ilustrasi bila ada; kalau tidak, ilustrasi yang tampil. */
export function Pic({ item, src }: { item: MenuItem; src?: string }) {
  return (
    <div className="pic">
      <Art item={item} />
      {src && <FotoImg src={src} alt={item.nama} />}
    </div>
  );
}
