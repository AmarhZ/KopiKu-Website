import type { NextConfig } from "next";

const config: NextConfig = {
  // Foto dilayani dari database lewat /api/foto/<slot>, jadi next/image tidak dipakai.
  images: { unoptimized: true },
};

export default config;
