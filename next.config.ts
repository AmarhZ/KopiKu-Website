import type { NextConfig } from "next";

const config: NextConfig = {
  // Foto dilayani dari database lewat /api/foto/<slot>, jadi next/image tidak dipakai.
  images: { unoptimized: true },
  // Unggah gambar QRIS lewat server action (maksimal 4 MB per berkas).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default config;
