import { api } from "../core/extension-api";
import { translate } from "../core/translate";
import React, { useEffect, useState } from "react";
import { excluded, hostName, labels, types, type Settings } from "../core/model";
import { download, parseBackup } from "../core/backup";

type Translate = (en: string, ar: string) => string;
const reasons: Record<string, string[]> = {
  setup: ["Finish setup", "أكمل الإعداد"],
  off: ["Reminders off", "التذكيرات متوقفة"],
  dnd: ["Do not disturb", "عدم الإزعاج"],
  presentation: ["Presentation mode", "وضع العرض"],
  snooze: ["Snoozed until", "مؤجل حتى"],
  sharing: ["Screen sharing", "مشاركة الشاشة"],
  excluded: ["Website excluded", "موقع مستثنى"],
  fullscreen: ["Full screen", "ملء الشاشة"],
  typing: ["Typing", "الكتابة"],
  video: ["Video playing", "تشغيل فيديو"],
  unsupported: ["Open a supported website", "افتح موقعًا مدعومًا"],
  empty: ["No reminders enabled", "لا توجد تذكيرات مفعّلة"],
  showing: ["Showing", "قيد العرض"],
  gap: ["Between reminders", "بين التذكيرات"],
  ready: ["Ready", "جاهز"],
};
type Status = {
  diagnosis: string;
  kind?: (typeof types)[number];
  waiting: number;
};
export function Quick({
  language,
  ar,
  compact = false,
}: {
  language: string;
  ar: boolean;
  compact?: boolean;
}) {
  const t = translate(ar, language);
  const [until, setUntil] = useState(0);
  const [present, setPresent] = useState(false);
  const [status, update] = useState<Status>();
  useEffect(() => {
    async function refresh() {
      const { status, lastStatus, presentation } =
        await api.storage.session.get(["status", "lastStatus", "presentation"]);
      const current = status as Status | undefined;
      update(
        !compact && current?.diagnosis === "unsupported"
          ? (lastStatus as Status)
          : current,
      );
      setPresent(!!presentation);
      setUntil(
        Number((await api.storage.local.get("snoozeUntil")).snoozeUntil) || 0,
      );
    }
    function changed(changes: Record<string, unknown>) {
      if (changes.status || changes.presentation || changes.snoozeUntil)
        void refresh();
    }
    void refresh();
    api.storage.onChanged.addListener(changed);
    return () => api.storage.onChanged.removeListener(changed);
  }, [compact]);
  const snoozed = until > Date.now();
  const reason = present
    ? "presentation"
    : snoozed
      ? "snooze"
      : status?.diagnosis || "ready";
  const message = reasons[reason] && t(reasons[reason][0], reasons[reason][1]);
  function snooze(minutes: number) {
    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0);
    void api.storage.local.set({
      snoozeUntil:
        minutes < 0 ? +tomorrow : minutes ? Date.now() + minutes * 60000 : 0,
    });
  }
  return (
    <div className="quick">
      <strong role="status">
        {message}{" "}
        {reason === "showing" && status?.kind
          ? labels[types.indexOf(status.kind)][Number(ar)]
          : ""}
        {reason === "snooze" &&
          new Date(until).toLocaleTimeString(ar ? "ar" : "en", {
            hour: "numeric",
            minute: "2-digit",
          })}
      </strong>
      {!compact && (
        <p>
          {t("Last website · Queued", "آخر موقع · في الانتظار")}{" "}
          {status?.waiting ?? 0}
        </p>
      )}
      <div className="tools">
        {snoozed ? (
          <button onClick={() => snooze(0)}>
            {t("End snooze", "إنهاء التأجيل")}
          </button>
        ) : (
          <select
            aria-label={t("Snooze", "تأجيل")}
            value=""
            onChange={(e) => snooze(Number(e.target.value))}
          >
            <option value="" disabled>
              {t("Snooze", "تأجيل")}
            </option>
            <option value="15">{t("15 minutes", "١٥ دقيقة")}</option>
            <option value="60">{t("1 hour", "ساعة")}</option>
            <option value="-1">{t("Until tomorrow", "حتى الغد")}</option>
          </select>
        )}
        <button
          aria-pressed={present}
          className={present ? "" : "secondary"}
          onClick={() => api.storage.session.set({ presentation: !present })}
        >
          {present
            ? t("End presentation", "إنهاء العرض")
            : t("Presentation mode", "وضع العرض")}
        </button>
      </div>
    </div>
  );
}
export function Tools({
  behavior,
  s,
  size,
  edit,
  restore,
  note,
}: {
  s: Settings;
  behavior: boolean;
  size: number;
  edit: (fn: (x: Settings) => void) => void;
  restore: (prefs: Settings, size: number) => void;
  note: (message: string) => void;
}) {
  const t = translate(s.ar, s.extras.language);
  const b = s.behavior;
  const [input, type] = useState("");
  const [error, warn] = useState("");
  const [keys, setKeys] = useState<chrome.commands.Command[]>([]);
  useEffect(() => {
    const load = () => api.commands.getAll().then(setKeys);
    void load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  function flag(
    key: "typing" | "sharing" | "video" | "shortcuts",
    title: string,
  ) {
    return (
      <label>
        {title}
        <input
          type="checkbox"
          role="switch"
          checked={b[key]}
          onChange={(e) => edit((x) => (x.behavior[key] = e.target.checked))}
        />
      </label>
    );
  }
  function add() {
    const host = hostName(input);
    if (
      !host ||
      (!host.includes(".") && !host.includes(":") && host !== "localhost")
    )
      return warn(
        t("Enter a domain such as example.com", "أدخل نطاقًا مثل example.com"),
      );
    if (excluded(host, b.excluded))
      return warn(t("Already excluded", "مستثنى بالفعل"));
    edit((x) => x.behavior.excluded.push(host));
    type("");
    warn("");
  }
  return (
    <>
      {behavior && (
        <>
          {" "}
          <article>
            <h2>{t("Reminder status", "حالة التذكيرات")}</h2>
            <Quick ar={s.ar} language={s.extras.language} />
          </article>
          <article>
            <h2>{t("Smart quiet mode", "الوضع الهادئ الذكي")}</h2>
            {flag("typing", t("Pause while typing", "التوقف أثناء الكتابة"))}
            {b.typing && (
              <label>
                {t("Resume after inactivity", "الاستئناف بعد التوقف")}
                <select
                  value={b.idle}
                  onChange={(e) =>
                    edit((x) => (x.behavior.idle = Number(e.target.value)))
                  }
                >
                  {[2, 5, 10, 15, 30, 60].map((n) => (
                    <option key={n} value={n}>
                      {n} {t("sec", "ث")}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {flag("video", t("Pause during videos", "التوقف أثناء الفيديو"))}
            {flag(
              "sharing",
              t(
                "Pause while sharing a browser screen",
                "التوقف أثناء مشاركة الشاشة عبر المتصفح",
              ),
            )}
            <small>
              {t(
                "For desktop meetings, turn on Presentation mode before sharing.",
                "للاجتماعات عبر تطبيقات سطح المكتب، فعّل وضع العرض قبل المشاركة.",
              )}
            </small>
          </article>
          <article>
            <h2>{t("Excluded websites", "المواقع المستثناة")}</h2>
            <p>
              {t(
                "A domain includes its subdomains.",
                "يشمل النطاق جميع نطاقاته الفرعية.",
              )}
            </p>
            <div className="row">
              <input
                dir="ltr"
                placeholder="example.com"
                value={input}
                onKeyDown={(e) => {
                  if (e.key === "Enter") add();
                }}
                onChange={(e) => {
                  type(e.target.value);
                  warn("");
                }}
              />
              <button onClick={add}>{t("Add", "إضافة")}</button>
            </div>
            {error && <p role="alert">{error}</p>}
            {b.excluded.map((host) => (
              <div className="row" key={host}>
                <bdi>{host}</bdi>
                <button
                  className="secondary"
                  onClick={() =>
                    edit(
                      (x) =>
                        (x.behavior.excluded = b.excluded.filter(
                          (v) => v !== host,
                        )),
                    )
                  }
                >
                  {t("Remove", "إزالة")}
                </button>
              </div>
            ))}
          </article>
        </>
      )}
      {!behavior && (
        <>
          {" "}
          <article>
            <h2>{t("Keyboard shortcuts", "اختصارات لوحة المفاتيح")}</h2>
            {flag("shortcuts", t("Enable shortcuts", "تفعيل الاختصارات"))}
            {keys
              .filter((k) => k.name && !k.name.startsWith("_"))
              .map((k) => (
                <div className="row" key={k.name}>
                  {k.name === "dismiss"
                    ? t("Hide reminder", "إخفاء التذكير")
                    : k.name === "show-now"
                      ? t("Show now", "عرض الآن")
                      : t("Pause or resume", "إيقاف أو استئناف")}
                  <kbd>{k.shortcut || t("Unassigned", "غير معيّن")}</kbd>
                </div>
              ))}
            <button
              className="secondary"
              onClick={() =>
                api.tabs.create({ url: "chrome://extensions/shortcuts" })
              }
            >
              {t("Customize shortcuts", "تخصيص الاختصارات")}
            </button>
          </article>
          <article>
            <h2>{t("Settings backup", "نسخة احتياطية")}</h2>
            <p>
              {t(
                "Includes location, personal adhkar and preferences. Chrome manages shortcut keys separately.",
                "تشمل الموقع والأذكار الشخصية والتفضيلات. يدير المتصفح مفاتيح الاختصارات بشكل منفصل.",
              )}
            </p>
            <div className="tools">
              <button onClick={() => download(s, size)}>
                {t("Export JSON", "تصدير JSON")}
              </button>
              <label className="import">
                {t("Import JSON", "استيراد JSON")}
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    try {
                      if (file.size > 5000000) throw Error();
                      const data = parseBackup(await file.text());
                      restore(data.prefs, data.textSize);
                    } catch {
                      note(
                        t(
                          "Invalid backup. Choose a DikrCursor JSON file.",
                          "ملف غير صالح. اختر نسخة DikrCursor.",
                        ),
                      );
                    }
                  }}
                />
              </label>
            </div>
          </article>
        </>
      )}
    </>
  );
}
