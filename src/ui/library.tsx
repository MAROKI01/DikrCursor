import { translate } from "../core/translate";
import { useMemo, useState } from "react";
import { chapters, starts, verses, normalize, notice } from "../core/quran";
type Props = {
  language: string;
  ar: boolean;
  selected: number[];
  onChange: (ids: number[]) => void;
};
export function Credit() {
  return (
    <small className="credit">
      <a href="https://tanzil.net/" target="_blank">
        Tanzil Project
      </a>{" "}
      · Marmaduke Pickthall (1930) ·{" "}
      <a href="https://quran-json.risanb.com/" target="_blank">
        Quran JSON
      </a>
    </small>
  );
}
export function QuranPicker({ language, ar, selected, onChange }: Props) {
  const t = translate(ar, language);
  const [query, search] = useState("");
  const [only, filter] = useState(false);
  const [expanded, expand] = useState(0);
  const chosen = useMemo(() => new Set(selected), [selected]);
  const key = normalize(query);
  const rows = useMemo(
    () =>
      chapters
        .map((ch, i) => {
          const ids = Array.from(
            { length: ch.total_verses },
            (_, j) => starts[i] + j,
          );
          const match =
            !key ||
            String(ch.id) === key ||
            [ch.name, ch.transliteration, ch.translation].some((v) =>
              normalize(v).includes(key),
            );
          const shown = ids.filter(
            (id) =>
              (!only || chosen.has(id)) &&
              (match ||
                (key.includes(":")
                  ? verses[id][2] === key
                  : verses[id]
                      .slice(0, 2)
                      .some((v) => normalize(v).includes(key)))),
          );
          return {
            ch,
            ids,
            shown,
            match,
            count: ids.filter((id) => chosen.has(id)).length,
          };
        })
        .filter((row) => row.shown.length),
    [chosen, key, only],
  );
  function toggle(ids: number[], include: boolean) {
    const result = new Set(chosen);
    for (const id of ids)
      if (include) result.add(id);
      else result.delete(id);
    onChange([...result].sort((a, b) => a - b));
  }
  return (
    <div className="library">
      <strong>
        {t("Quran selection", "اختيار الآيات")} ·{" "}
        {selected.length.toLocaleString(ar ? "ar" : "en")} / 6,236
      </strong>
      <input
        type="search"
        placeholder={t(
          "Surah, verse text or 2:255",
          "السورة أو نص الآية أو ٢:٢٥٥",
        )}
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="tools">
        <button
          className="secondary"
          onClick={() => onChange(verses.map((_, i) => i))}
        >
          {t("Select all", "تحديد الكل")}
        </button>
        <button
          className="secondary"
          onClick={() => {
            onChange([]);
            filter(false);
          }}
        >
          {t("Clear", "مسح")}
        </button>
        <button
          aria-pressed={only}
          className={only ? "" : "secondary"}
          onClick={() => filter(!only)}
        >
          {t("Selected only", "المحدد فقط")}
        </button>
      </div>
      <div className="results">
        {!rows.length && <p>{t("No matches", "لا توجد نتائج")}</p>}
        {rows.map(({ ch, ids, shown, match, count }) => {
          const open =
            expanded === ch.id ||
            (expanded !== -ch.id && !match && rows.length <= 5);
          return (
            <div key={ch.id}>
              <div className="chapter">
                <input
                  type="checkbox"
                  aria-label={ch.transliteration}
                  checked={count === ids.length}
                  ref={(box) => {
                    if (box)
                      box.indeterminate = count > 0 && count < ids.length;
                  }}
                  onChange={(e) => toggle(ids, e.target.checked)}
                />
                <button
                  aria-expanded={open}
                  onClick={() => expand(open ? -ch.id : ch.id)}
                >
                  {ch.id}. {ar ? ch.name : ch.transliteration}{" "}
                  <span>
                    {count}/{ids.length} {open ? "−" : "+"}
                  </span>
                </button>
              </div>
              {open &&
                shown.map((id) => (
                  <label key={id}>
                    <input
                      type="checkbox"
                      checked={chosen.has(id)}
                      onChange={(e) => toggle([id], e.target.checked)}
                    />
                    <span>
                      <bdi>{verses[id][2]}</bdi>
                      <span lang="ar" dir="rtl">
                        {verses[id][0]}
                      </span>
                      <small dir="ltr">{verses[id][1]}</small>
                    </span>
                  </label>
                ))}
            </div>
          );
        })}
      </div>
      <Credit />
      <details>
        <summary>{t("Text license", "ترخيص النص")}</summary>
        <small dir="ltr">{notice}</small>
      </details>
    </div>
  );
}
export function DhikrPicker({
  language,
  ar,
  selected,
  onChange,
  list,
}: Props & { list: string[][] }) {
  const t = translate(ar, language);
  const [query, search] = useState("");
  return (
    <div className="library">
      <strong>
        {t("Adhkar", "الأذكار")} · {selected.length}/{list.length}
      </strong>
      <input
        type="search"
        placeholder={t("Search adhkar", "ابحث في الأذكار")}
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="tools">
        <button
          className="secondary"
          onClick={() => onChange(list.map((_, i) => i))}
        >
          {t("Select all", "تحديد الكل")}
        </button>
        <button className="secondary" onClick={() => onChange([])}>
          {t("Clear", "مسح")}
        </button>
      </div>
      <div className="results">
        {list.map(
          ([text, translation, source], i) =>
            normalize(text + translation + source).includes(
              normalize(query),
            ) && (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={selected.includes(i)}
                  onChange={(e) =>
                    onChange(
                      e.target.checked
                        ? [...selected, i]
                        : selected.filter((n) => n !== i),
                    )
                  }
                />
                <span>
                  <span lang="ar" dir="auto">
                    {text}
                  </span>
                  <small>{translation}</small>
                  {source ? (
                    <a href={"https://sunnah.com/" + source} target="_blank">
                      {source
                        .replace("muslim:", ar ? "صحيح مسلم " : "Sahih Muslim ")
                        .replace(
                          "bukhari:",
                          ar ? "صحيح البخاري " : "Sahih al-Bukhari ",
                        )}
                    </a>
                  ) : (
                    <small>{t("Personal", "شخصي")}</small>
                  )}
                </span>
              </label>
            ),
        )}
      </div>
    </div>
  );
}
