import { petaFoto } from "@/lib/foto-store";
import { slotById } from "@/lib/slots";
import { FotoImg } from "./FotoImg";
import { SlotArt } from "./SlotArt";

/** Foto untuk satu slot. Mengisi seluruh kotak induknya (induk perlu position: relative). */
export async function Foto({ slot, prioritas = false }: { slot: string; prioritas?: boolean }) {
  const def = slotById(slot);
  if (!def) throw new Error(`Slot foto tidak dikenal: ${slot}`);
  const src = (await petaFoto())[slot];
  return (
    <>
      <SlotArt slot={def} />
      {src && <FotoImg src={src} alt={def.alt} prioritas={prioritas} />}
    </>
  );
}
