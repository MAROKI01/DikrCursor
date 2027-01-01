import { build } from "vite";
import tailwind from "@tailwindcss/vite";
import fs from "node:fs";
const dir = ".output/mobile/";
const result = await build({
  configFile: false,
  root: "mobile",
  base: "./",
  plugins: [tailwind()],
  build: { outDir: "../" + dir, emptyOutDir: false },
});
for (const file of [
  "app.webmanifest",
  "icon.svg",
  "apple-touch-icon.png",
  "icon192.png",
  "icon512.png",
])
  fs.copyFileSync("mobile/" + file, dir + file);
fs.writeFileSync(
  dir + "index.html",
  fs
    .readFileSync(dir + "index.html", "utf8")
    .replace(/assets\/app-[^"]+webmanifest/, "app.webmanifest"),
);
const files = [
  "./",
  "index.html",
  "app.webmanifest",
  "icon.svg",
  "apple-touch-icon.png",
  "icon192.png",
  "icon512.png",
  ...[result]
    .flat()
    .flatMap((bundle) => bundle.output.map((asset) => asset.fileName))
    .filter((file) => file.startsWith("assets/")),
];
fs.writeFileSync(
  dir + "sw.js",
  `const key="wainqall-"+${Date.now()}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith("wainqall-")||k.startsWith("dikrcursor-"))&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)))`,
);
