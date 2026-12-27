import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { CartUI } from "@/components/CartUI";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <CartUI />
    </CartProvider>
  );
}
