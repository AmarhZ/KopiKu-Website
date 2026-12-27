import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { SvgDefs } from "@/components/SvgDefs";

export const metadata: Metadata = {
  title: { default: "KopiKu", template: "%s | KopiKu" },
  description: "KopiKu, kedai kopi dengan menu minuman dan makanan buatan sendiri. Lihat menu, harga, dan pesan lewat WhatsApp.",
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
