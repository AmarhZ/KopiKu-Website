import type { NextConfig } from "next";

// Hasil build berupa situs statis di folder "out", bisa diunggah ke hosting apa pun.
// Hapus baris output dan trailingSlash kalau nanti butuh fitur server (API, database, dsb).
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
