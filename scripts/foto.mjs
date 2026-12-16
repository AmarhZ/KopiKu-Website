// Mencatat foto menu yang ada di public/foto ke lib/foto-manifest.json.
// Dijalankan otomatis sebelum "npm run dev" dan "npm run build".
import { readdirSync, writeFileSync, existsSync } from "node:fs";

const dir = new URL("../public/foto/", import.meta.url);
const ada = existsSync(dir) ? readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
writeFileSync(new URL("../lib/foto-manifest.json", import.meta.url), JSON.stringify(ada, null, 2) + "\n");
console.log(ada.length ? `Foto menu ditemukan: ${ada.join(", ")}` : "Belum ada foto menu, memakai ilustrasi.");
