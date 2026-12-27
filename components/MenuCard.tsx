import { badgesOf, type MenuItem } from "@/lib/menu";
import { rupiah } from "@/lib/format";
import { AddButton } from "./AddButton";
import { Pic } from "./Pic";

export function MenuCard({ item, src }: { item: MenuItem; src?: string }) {
  return (
    <article className={`item${item.habis ? " sold" : ""}`}>
      <div className="ph">
        <Pic item={item} src={src} />
        <div className="badges">
          {item.habis && <span className="b out">Habis</span>}
          {badgesOf(item).map((t) => (
            <span className="b" key={t}>{t}</span>
          ))}
        </div>
      </div>
      <div className="row">
        <h3>{item.nama}</h3>
        <span className="price">{rupiah(item.harga)}</span>
      </div>
      <p>{item.deskripsi}</p>
      <small>{item.catatan}</small>
      {!item.habis && <AddButton item={item} />}
    </article>
  );
}
