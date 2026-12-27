"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { KAFE } from "@/lib/config";

const LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang" },
  { href: "/menu", label: "Menu & harga" },
  { href: "/kontak", label: "Kontak" },
];

const bersih = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

export function Header() {
  const pathname = bersih(usePathname());
  const atas = pathname === "/";
  const [buka, setBuka] = useState(false);
  const [gelap, setGelap] = useState(false);

  useEffect(() => setBuka(false), [pathname]);

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    setGelap(t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  const ganti = () => {
    const t = gelap ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("tema", t);
    } catch {}
    setGelap(!gelap);
  };

  return (
    <header className={atas ? "over" : undefined}>
      <nav className="wrap">
        <Link className="logo" href="/">{KAFE.nama}</Link>
        <ul id="links" className={buka ? "open" : undefined}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <div className="navbtns">
          <Link className="btn navcta" href="/menu">Pesan sekarang</Link>
          <button className="theme" type="button" aria-pressed={gelap} onClick={ganti}>
            {gelap ? "Mode terang" : "Mode gelap"}
          </button>
          <button className="burger" type="button" aria-expanded={buka} aria-controls="links" onClick={() => setBuka(!buka)}>
            Navigasi
          </button>
        </div>
      </nav>
    </header>
  );
}
