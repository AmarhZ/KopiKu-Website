import { petaFoto } from "@/lib/foto-store";
import { getMenu } from "@/lib/menu-store";
import { slotById } from "@/lib/slots";
import { FotoImg } from "./FotoImg";
import { SlotArt } from "./SlotArt";

/** Foto untuk satu slot. Mengisi seluruh kotak induknya (induk perlu position: relative). */
export async function Foto({ slot, sizes, prioritas = false }: { slot: string; sizes?: string; prioritas?: boolean }) {
  const def = slotById(slot, await getMenu());
  if (!def) throw new Error(`Slot foto tidak dikenal: ${slot}`);
  const ref = (await petaFoto())[slot];
  return (
    <>
      <SlotArt slot={def} />
      {ref && <FotoImg foto={ref} alt={def.alt} sizes={sizes} prioritas={prioritas} />}
    </>
  );
}
