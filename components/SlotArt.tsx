import { Art, Scene } from "./Art";
import { menuById } from "@/lib/menu";
import type { Slot } from "@/lib/slots";

/** Gambar bawaan sebuah slot, dipakai selama belum ada foto yang diunggah. */
export function SlotArt({ slot }: { slot: Slot }) {
  const b = slot.bawaan;
  return b.jenis === "menu" ? <Art item={menuById(b.id)} /> : <Scene name={b.name} index={b.index} label={slot.alt} />;
}
