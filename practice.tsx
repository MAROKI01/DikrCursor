import React, { useEffect, useState } from "react";
export type PracticePrefs = {
  goal: number;
  counter: boolean;
  journal: boolean;
  language: string;
};
export function words(language: string) {
  return (en: string, ar: string, fr: string, id: string) =>
    language === "ar"
      ? ar
      : language === "fr"
        ? fr
        : language === "id"
          ? id
          : en;
}
function today() {
  return new Date().toLocaleDateString("sv-SE");
}
export function Practice({
  prefs,
  update,
}: {
  prefs: PracticePrefs;
  update: (v: Partial<PracticePrefs>) => void;
}) {
  const t = words(prefs.language);
  const [day, setDay] = useState(today);
  const [date, select] = useState(today);
  const [count, setCount] = useState(() =>
    Number(localStorage.getItem("count:" + day)),
  );
  const [note, setNote] = useState(
    () => localStorage.getItem("note:" + date) || "",
  );
  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => {
      const now = today();
      if (now !== day) {
        if (date === day) {
          select(now);
          setNote(localStorage.getItem("note:" + now) || "");
        }
        setDay(now);
        setCount(Number(localStorage.getItem("count:" + now)));
      }
    }, 10000);
    function refresh(e: StorageEvent) {
      if (e.key === "count:" + day) setCount(Number(e.newValue));
      if (e.key === "note:" + date) setNote(e.newValue || "");
    }
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
    };
  }, [day, date]);
  function save(key: string, value: string) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      fail(false);
    } catch {
      fail(true);
    }
  }
  function increment(n: number) {
    const now = today();
    if (now !== day && date === day) {
      select(now);
      setNote(localStorage.getItem("note:" + now) || "");
    }
    const value =
      n === 0
        ? 0
        : Math.max(0, Number(localStorage.getItem("count:" + now)) + n);
    setDay(now);
    setCount(value);
    save("count:" + now, String(value));
  }
  const goalReached = count >= prefs.goal;
  const tap = t(
    "Tap to count",
    "اضغط للتسبيح",
    "Appuyez pour compter",
    "Ketuk untuk menghitung",
  );
  const goalLabel = t(
    "Daily goal reached",
    "اكتمل هدف اليوم",
    "Objectif atteint",
    "Target tercapai",
  );
  const reset = t("Reset", "تصفير", "Réinitialiser", "Atur ulang");
  const remove = t(
    "Delete entry",
    "حذف الملاحظة",
    "Supprimer la note",
    "Hapus catatan",
  );
  return (
    <>
      <article>
        <label className="row">
          <h2>
            {t(
              "Digital tasbih",
              "المسبحة الإلكترونية",
              "Tasbih numérique",
              "Tasbih digital",
            )}
          </h2>
          <input
            type="checkbox"
            role="switch"
            checked={prefs.counter}
            onChange={(e) => update({ counter: e.target.checked })}
          />
        </label>
        {prefs.counter && (
          <>
            <label className="row">
              {t(
                "Daily goal",
                "الهدف اليومي",
                "Objectif quotidien",
                "Target harian",
              )}
              <input
                type="number"
                min={1}
                max={9999}
                inputMode="numeric"
                value={editingGoal ?? prefs.goal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditingGoal(value);
                  if (e.target.validity.valid && value)
                    update({ goal: Number(value) });
                }}
                onBlur={() => setEditingGoal(null)}
              />
            </label>
            <button
              className="beads"
              aria-label={tap}
              aria-describedby="countStatus"
              style={
                {
                  "--progress": Math.min(100, (count / prefs.goal) * 100) + "%",
                } as React.CSSProperties
              }
              onClick={() => increment(1)}
            >
              <strong>{count}</strong>
              <span>{goalReached ? goalLabel : tap}</span>
            </button>
            <output id="countStatus" aria-live="polite" aria-atomic="true">
              <bdi>
                {count} / {prefs.goal}
              </bdi>{" "}
              ·{" "}
              {goalReached
                ? goalLabel
                : t("Today", "اليوم", "Aujourd’hui", "Hari ini")}
            </output>
            <div className="row">
              <button
                className="secondary"
                disabled={!count}
                onClick={() => increment(-1)}
              >
                {t("Undo", "تراجع", "Annuler", "Urungkan")} (−1)
              </button>
              <button
                className="secondary"
                disabled={!count}
                onClick={() => confirm(reset + "?") && increment(0)}
              >
                {reset}
              </button>
            </div>
          </>
        )}
      </article>
      <article>
        <label className="row">
          <h2>
            {t(
              "Daily reflection",
              "تأملات يومية",
              "Journal personnel",
              "Renungan harian",
            )}
          </h2>
          <input
            type="checkbox"
            role="switch"
            checked={prefs.journal}
            onChange={(e) => update({ journal: e.target.checked })}
          />
        </label>
        {prefs.journal && (
          <>
            <p>
              {t(
                "Automatically saved on this device only. Anyone with access to this browser profile can read it.",
                "تُحفظ تلقائيًا على هذا الجهاز فقط ويمكن لمن يستخدم ملف المتصفح قراءتها.",
                "Enregistrement local automatique. Toute personne utilisant ce profil peut lire vos notes.",
                "Disimpan otomatis di perangkat ini. Pengguna profil ini dapat membacanya.",
              )}
            </p>
            <label className="row">
              {t("Date", "التاريخ", "Date", "Tanggal")}
              <input
                type="date"
                value={date}
                max={day}
                onChange={(e) => {
                  const d = e.target.value;
                  if (d && d <= day) {
                    select(d);
                    setNote(localStorage.getItem("note:" + d) || "");
                  }
                }}
              />
            </label>
            <textarea
              aria-label={t(
                "Daily reflection",
                "تأملات يومية",
                "Journal personnel",
                "Renungan harian",
              )}
              dir="auto"
              maxLength={5000}
              placeholder={t(
                "What stayed with you today?",
                "ماذا ترك أثرًا في نفسك اليوم؟",
                "Que retenez-vous de cette journée ?",
                "Apa yang berkesan hari ini?",
              )}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                save("note:" + date, e.target.value);
              }}
            />
            <div className="row">
              <small dir="ltr">{note.length} / 5000</small>
              <button
                className="secondary"
                disabled={!note}
                onClick={() => {
                  if (confirm(remove + "?")) {
                    setNote("");
                    save("note:" + date, "");
                  }
                }}
              >
                {remove}
              </button>
            </div>
          </>
        )}
      </article>
      {error && (
        <p role="alert">
          {t(
            "Storage full. Changes were not saved.",
            "مساحة التخزين ممتلئة",
            "Stockage saturé",
            "Penyimpanan penuh",
          )}
        </p>
      )}
    </>
  );
}
