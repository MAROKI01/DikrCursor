import fs from "node:fs";
import pkg from "../package.json" with { type: "json" };
const out = ".output/landing/";
fs.mkdirSync(out, { recursive: true });
const copy = (src, name) => fs.copyFileSync(src, out + name);
for (const name of [
  "index.html",
  "story.css",
  "story.js",
  "en-mobile.mp4",
  "en-desktop.mp4",
  "en-mobile.jpg",
  "en-desktop.jpg",
  "ar-mobile.mp4",
  "ar-desktop.mp4",
  "ar-mobile.jpg",
  "ar-desktop.jpg",
])
  copy("landing/" + name, name);
copy("public/wainqall.svg", "wainqall.svg");
copy(".output/wainqall-" + pkg.version + "-chrome.zip", "WaInQall.zip");
for (const [name, font] of [
  ["inter", "inter-latin"],
  ["arabic", "noto-sans-arabic-arabic"],
]) {
  const root =
    "node_modules/@fontsource-variable/" +
    (name === "inter" ? "inter" : "noto-sans-arabic") +
    "/";
  copy(root + "files/" + font + "-wght-normal.woff2", name + ".woff2");
  copy(root + "LICENSE", name + "-LICENSE.txt");
}

// Use the same card geometry and countdown renderer as the extension.
// The website never connects to an extension profile.
const { rolldown } = await import("rolldown");
const demo = await rolldown({
  input: "landing/demo.js",
  plugins: [
    {
      name: "website-only",
      resolveId(source) {
        if (source === "./extension-api") return "\0site-api";
      },
      load(id) {
        if (id === "\0site-api") return "export const api = undefined";
      },
    },
  ],
});
await demo.write({ file: out + "demo.js", format: "iife", minify: true });
await demo.close();
copy(
  "node_modules/@fontsource-variable/noto-naskh-arabic/files/noto-naskh-arabic-arabic-wght-normal.woff2",
  "naskh.woff2",
);
copy(
  "node_modules/@fontsource-variable/noto-naskh-arabic/LICENSE",
  "naskh-LICENSE.txt",
);
