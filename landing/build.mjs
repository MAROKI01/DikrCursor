import fs from "node:fs";
import pkg from "../package.json" with { type: "json" };
const out = ".output/landing/";
fs.mkdirSync(out, { recursive: true });
const copy = (src, name) => fs.copyFileSync(src, out + name);
for (const name of [
  "share-en.jpg",
  "google1873f88539870478.html",
  "share-ar.jpg",
  "privacy.html",
  "info.css",
  "404.html",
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
copy("public/icon32.png", "favicon.png");
for (const icon of ["apple-touch-icon.png", "icon192.png", "icon512.png"])
  copy("mobile/" + icon, icon);

const base = "https://maroki01.github.io/DikrCursor/";
const template = fs.readFileSync("landing/index.html", "utf8");
for (const ar of [false, true]) {
  const lang = ar ? "ar" : "en";
  const url = ar ? base + "ar.html" : base;
  const title = ar
    ? "وإن قلّ | تذكير بالأذكار والصلاة وآيات القرآن"
    : "WaInQall — Dhikr, prayer times and Quran reminders for Chrome";
  const description = ar
    ? "تذكير هادئ بجانب مؤشّر الفأرة أثناء التصفّح. اختر أذكارك وآيات القرآن واضبط مواقيت الصلاة في إضافة وإن قلّ المجانية لمتصفّح كروم."
    : "Keep a little remembrance beside your cursor. Choose your dhikr, Quran verses and local prayer times with WaInQall, a free Chrome extension.";
  const head = `<title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${base}">
  <link rel="alternate" hreflang="ar" href="${base}ar.html">
  <link rel="alternate" hreflang="x-default" href="${base}">
  <meta property="og:site_name" content="WaInQall">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${ar ? "ar_AR" : "en_US"}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}share-${lang}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" sizes="32x32" href="favicon.png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="icon" sizes="192x192" href="icon192.png">
  <link rel="icon" sizes="512x512" href="icon512.png">`;
  const html = template
    .replace(/<title>.*?<\/title>/, head)
    .replace(
      '<html lang="en">',
      ar ? '<html lang="ar" dir="rtl">' : '<html lang="en">',
    );
  fs.writeFileSync(out + (ar ? "ar.html" : "index.html"), html);
}
const pages = ["", "ar.html", "privacy.html"].map(path => new URL(path, base).href);
fs.writeFileSync(out + "sitemap.txt", pages.join("\n") + "\n");
fs.writeFileSync(
  out + "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(url => `  <url><loc>${url.replaceAll("&", "&amp;")}</loc></url>`).join("\n")}
</urlset>
`,
);
