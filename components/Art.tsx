import { artMarkup, sceneMarkup, type SceneName } from "@/lib/illustrations";
import type { MenuItem } from "@/lib/menu";

/** Ilustrasi menu. Isi SVG dibuat dari kode kita sendiri, bukan masukan pengguna. */
export function Art({ item }: { item: MenuItem }) {
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={`Ilustrasi ${item.nama}`}
      preserveAspectRatio="xMidYMid slice"
      dangerouslySetInnerHTML={{ __html: artMarkup(item) }}
    />
  );
}

export function Scene({ name, index, label }: { name: SceneName; index: number; label: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={`Ilustrasi ${label}`}
      preserveAspectRatio="xMidYMid slice"
      dangerouslySetInnerHTML={{ __html: sceneMarkup(name, index) }}
    />
  );
}
