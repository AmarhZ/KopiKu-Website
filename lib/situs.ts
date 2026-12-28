/** Alamat situs untuk tautan absolut (pratinjau tautan, sitemap). Isi SITE_URL di server, misalnya https://kopiku.id */
export function urlSitus(): URL {
  const dari = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  try {
    return new URL(dari.startsWith("http") ? dari : `https://${dari}`);
  } catch {
    return new URL("http://localhost:3000");
  }
}
