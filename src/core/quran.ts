import data from "../data/quran.json?raw";
import chapters from "../data/chapters.json";
export { chapters };
const book = JSON.parse(data) as {
  verses: [string, string, string][];
  notice: string;
};
export const verses = book.verses;
export const notice = book.notice;
export const starts = chapters.map((ch) =>
  verses.findIndex((row) => row[2] === ch.id + ":1"),
);
export function dailyIndex(pool: number[], offset = 0) {
  const d = new Date();
  return pool[
    (offset +
      Math.floor(
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
      )) %
      pool.length
  ];
}
export function reference(ref: string, ar: boolean) {
  const [chapter, number] = ref.split(":").map(Number);
  const info = chapters[chapter - 1];
  return ar
    ? "سورة " +
        info.name +
        " · " +
        chapter.toLocaleString("ar-EG") +
        " · الآية " +
        number.toLocaleString("ar-EG")
    : info.transliteration + " · " + ref;
}
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/([aeiou])\1/g, "$1")
    .replace(/[’'\s-]/g, "");
}
