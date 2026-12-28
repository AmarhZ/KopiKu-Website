import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { SvgDefs } from "@/components/SvgDefs";
import { urlSitus } from "@/lib/situs";

const DESKRIPSI = "KopiKu, kedai kopi dengan menu minuman dan makanan buatan sendiri. Lihat menu, harga, dan pesan lewat WhatsApp.";

export const metadata: Metadata = {
  metadataBase: urlSitus(),
  title: { default: "KopiKu | Kedai kopi, menu, dan harga", template: "%s | KopiKu" },
  description: DESKRIPSI,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "id_ID", siteName: "KopiKu", title: "KopiKu | Kedai kopi, menu, dan harga", description: DESKRIPSI, url: "/" },
  twitter: { card: "summary_large_image", title: "KopiKu | Kedai kopi, menu, dan harga", description: DESKRIPSI },
};

// Terapkan tema pilihan pengunjung sebelum halaman tampil, supaya tidak berkedip.
const TEMA = `try{var t=localStorage.getItem('tema');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA }} />
      </head>
      <body>
        <SvgDefs />
        {children}
      </body>
    </html>
  );
}
