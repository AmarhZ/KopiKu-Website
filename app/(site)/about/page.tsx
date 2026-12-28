import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { Pic } from "@/components/Pic";
import { petaFoto } from "@/lib/foto-store";
import { menuBawaan } from "@/lib/menu";
import { getPengaturan } from "@/lib/pengaturan-store";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Cerita KopiKu: kopi yang diseduh saat dipesan dan makanan dari dapur sendiri.",
  alternates: { canonical: "/about" },
};

export const revalidate = 60;

export default async function Tentang() {
  const fotos = await petaFoto();
  const { p } = await getPengaturan();
  return (
    <>
      <div className="wrap center">
        <h1>Tentang KopiKu</h1>
        <p className="lead">{p.tentangLead}</p>
      </div>
      <div className="wrap split">
        <Pic item={menuBawaan("iced")} src={fotos["tentang-seduh"]} sizes="(min-width:761px) 50vw, 100vw" />
        <div>
          <h2>Diseduh saat dipesan</h2>
          <p>Setiap gelas dibuat setelah Anda memesan. Espresso ditarik segar, susu dikocok per gelas, dan gula aren kami masak menjadi sirup untuk menu es kopi susu.</p>
        </div>
      </div>
      <div className="wrap split">
        <div>
          <h2>Dari dapur kami</h2>
          <p>Roti panggang, pancake, nasi goreng, dan brownies disiapkan di dapur sendiri. Croissant dipanggang setiap pagi supaya renyah saat sampai di meja Anda.</p>
          <Link className="btn" href="/menu">Lihat menu &amp; harga</Link>
        </div>
        <Pic item={menuBawaan("pancake")} src={fotos["tentang-dapur"]} sizes="(min-width:761px) 50vw, 100vw" />
      </div>
      <Gallery fotos={fotos} />
      <div className="band">
        <div className="wrap values">
          <div><h3>Ramah</h3><p>Baru pertama kali atau sudah langganan, Anda disapa dan dibantu memilih.</p></div>
          <div><h3>Nyaman</h3><p>Ada tempat untuk duduk lama, baik untuk bekerja maupun mengobrol.</p></div>
          <div><h3>Jujur soal rasa</h3><p>Bahan sederhana, takaran konsisten, dan harga yang tertulis jelas.</p></div>
        </div>
      </div>
    </>
  );
}
