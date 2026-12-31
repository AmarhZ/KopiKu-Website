import Link from "next/link";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { CartUI } from "@/components/CartUI";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SitusProvider } from "@/components/SitusProvider";
import { getMenu } from "@/lib/menu-store";
import { getQris } from "@/lib/qris-store";
import { getPengaturan } from "@/lib/pengaturan-store";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [menu, { p }, qris] = await Promise.all([getMenu(), getPengaturan(), getQris()]);
  return (
    <SitusProvider menu={menu} p={p} qris={!!qris}>
      <CartProvider>
        {p.promo && <div className="promo"><Link href="/menu">{p.promo}</Link></div>}
        <Header />
        <main>{children}</main>
        <Footer />
        <CartUI />
      </CartProvider>
    </SitusProvider>
  );
}
