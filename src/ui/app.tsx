import { mountCountdown, countdownFrame } from "../core/countdown";
import { countdownStyles } from "../core/model";
import { Brand } from "./Brand";
import { api } from "../core/extension-api";
import { translate } from "../core/translate";
import { PracticeSettings } from "./practice-settings";
import { words } from "./practice";
import {
  profiles,
  switchProfile,
  appearance,
  cardTypography,
  layoutLabel,
  type Profile,
} from "../core/model";
import { Tools, Quick } from "./controls";
import { readingTime } from "../core/model";
import { cardPosition, cardStyle, reminderColors } from "../core/model";
import { watchTextSize } from "../core/model";
import "@fontsource-variable/noto-naskh-arabic";
import { verses, dailyIndex, reference, chapters, starts } from "../core/quran";
import { Credit, QuranPicker, DhikrPicker } from "./library";

import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  types,
  defaults,
  ink,
  labels,
  names,
  phrases,
  read,
  type Settings,
} from "../core/model";
import { schedule, clock } from "../core/times";
import { prayerCountdown } from "../core/prayer-countdown";
import "@fontsource-variable/inter";
import "../styles/style.css";
import "../styles/visual.css";
import "../styles/connected.css";
import { Scene, Icon, Illustration, SettingsScene } from "./scenery";
import { pointer, cursorValue, type CursorState } from "../core/cursor";

const popup = location.pathname.endsWith("popup.html");
type City = [string, number, number, string];
function LibrarySection({
  wizard,
  summary,
  children,
}: {
  wizard: boolean;
  summary: React.ReactNode;
  children: React.ReactNode;
}) {
  return wizard ? (
    <>{children}</>
  ) : (
    <details className="picker" open>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}
function PreviewText({
  title,
  sub,
  seconds,
  design,
  motion,
}: {
  title: string;
  sub: string;
  seconds: number;
  design: Settings["design"];
  motion: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const viewport = ref.current!;
    const body = viewport.firstElementChild as HTMLElement;
    const observer = new ResizeObserver(() => {
      body.getAnimations().forEach((a) => a.cancel());
      const distance = body.offsetHeight - viewport.clientHeight;
      if (distance > 0)
        body.animate(
          [
            { transform: "translateY(0)", offset: 0.08 },
            { transform: "translateY(-" + distance + "px)", offset: 0.92 },
          ],
          {
            duration: (seconds || 12) * 1000,
            easing:
              motion === "full"
                ? "linear"
                : "steps(" +
                  Math.ceil(
                    distance / Math.max(1, viewport.clientHeight * 0.75),
                  ) +
                  ",end)",
            iterations: seconds ? 1 : Infinity,
            fill: "forwards",
          },
        );
    });
    observer.observe(viewport);
    observer.observe(body);
    return () => observer.disconnect();
  }, [title, sub, seconds, motion]);
  return (
    <div ref={ref} className="previewText">
      <div>
        <div dir="auto" style={cardTypography(design, true)}>
          {title}
        </div>
        {sub && (
          <div dir="auto" style={cardTypography(design, false)}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}
function CountdownPreview({
  theme,
  color,
  ar,
  seconds,
  reduced,
}: {
  theme: Settings["dhikr" | "salah" | "ayah"];
  color: string;
  ar: boolean;
  seconds: number;
  reduced: boolean;
}) {
  const anchor = React.useRef<HTMLSpanElement>(null);
  const { countdown, weight, direction, placement } = theme;
  React.useLayoutEffect(
    () =>
      mountCountdown(
        anchor.current!.parentElement!,
        theme,
        color,
        ar,
        seconds * 1000,
        reduced,
      ),
    [countdown, weight, direction, placement, color, ar, seconds, reduced],
  );
  return <span hidden ref={anchor} />;
}
function CursorStage({
  children,
  corner,
  distance,
}: {
  children: React.ReactNode;
  corner: string;
  distance: number;
}) {
  const stage = React.useRef<HTMLDivElement>(null);
  const point = React.useRef<{ x: number; y: number } | null>(null);
  function place() {
    const area = stage.current;
    const sample = area?.querySelector<HTMLElement>(".sample");
    if (!area || !sample) return;
    const { clientWidth: w, clientHeight: h } = area;
    const { x, y } = point.current ?? {
      x:
        w / 2 +
        (corner.endsWith("left") ? 1 : -1) *
          (sample.offsetWidth / 2 + distance),
      y:
        h / 2 +
        (corner.startsWith("top") ? 1 : -1) *
          (sample.offsetHeight / 2 + distance),
    };
    const pos = cardPosition(
      x,
      y,
      sample.offsetWidth,
      sample.offsetHeight,
      w,
      h,
      corner,
      distance,
    );
    sample.style.left = pos.left + "px";
    sample.style.top = pos.top + "px";
    area.style.setProperty("--px", Math.max(1, Math.min(w - 32, x)) + "px");
    area.style.setProperty("--py", Math.max(1, Math.min(h - 32, y)) + "px");
  }
  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(place);
    observer.observe(stage.current!);
    observer.observe(stage.current!.querySelector(".sample")!);
    return () => observer.disconnect();
  }, [children, corner]);
  return (
    <div
      className="cursorStage"
      ref={stage}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        point.current = {
          x: event.clientX - box.left,
          y: event.clientY - box.top,
        };
        place();
      }}
      onPointerLeave={() => {
        point.current = null;
        place();
      }}
    >
      <div aria-hidden="true" className="pageMock">
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      {children}
    </div>
  );
}
function App({ initial }: { initial: Settings }) {
  const [s, set] = useState(initial);
  const [systemDark, setDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [systemMotion, setMotion] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setDark(dark.matches);
      setMotion(reduced.matches);
    };
    dark.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      dark.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);
  const dark =
    s.design.mode === "dark" || (s.design.mode === "system" && systemDark);
  const [cursorDemo, setCursorDemo] = useState<CursorState>("idle");
  const tone = dark ? 1 : s.design.mode === "clay" ? 2 : 0;
  const motion =
    s.design.motion === "system"
      ? systemMotion
        ? "reduced"
        : "full"
      : s.design.motion;
  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark
      ? "dark"
      : tone === 2
        ? "clay"
        : "light";
    const demo = s.design.cursor ? cursorDemo : "idle";
    document.documentElement.style.setProperty(
      "--pointer",
      cursorValue(s.design.cursor, tone, demo),
    );
    document.documentElement.style.setProperty(
      "--arrow",
      'url("data:image/svg+xml,' +
        encodeURIComponent(pointer(s.design.cursor, tone, demo)) +
        '")',
    );
    document.documentElement.style.setProperty(
      "--pressCursor",
      cursorValue(s.design.cursor, tone, "press"),
    );
    document.documentElement.dataset.motion = motion;
  }, [dark, motion, tone, s.design.cursor, cursorDemo]);
  const [saved, commit] = useState(initial);
  const [importSize, stageSize] = useState<number | null>(null);
  const dirty = React.useMemo(
    () => importSize !== null || JSON.stringify(s) !== JSON.stringify(saved),
    [s, saved, importSize],
  );
  const [step, go] = useState(
    initial.ready
      ? location.hash === "#ayah"
        ? 2
        : location.hash === "#salah"
          ? 1
          : 0
      : -1,
  );
  const [panel, setPanel] = useState(0);
  const editorRef = React.useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [paper, setPaper] = useState<boolean | null>(null);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [studio, setStudio] = useState(false);
  const [behavior, setBehavior] = useState(false);
  const [general, setGeneral] = useState(
    initial.ready && location.hash === "#practice",
  );
  const [practice, setPractice] = useState(
    initial.ready && location.hash === "#practice",
  );
  const tr = words(s.ar ? "ar" : s.extras.language);
  const practiceTitle = tr(
    "Daily tools",
    "أدوات يومية",
    "Outils du jour",
    "Alat harian",
  );
  const [wizard, onboard] = useState(!initial.ready);
  const [reader, open] = useState(false);
  React.useLayoutEffect(() => {
    if (popup || wizard) window.scrollTo(0, 0);
  }, [reader, wizard, step]);
  const [size, setSize] = useState(36);
  useEffect(
    () =>
      watchTextSize((value) => {
        document.documentElement.style.setProperty(
          "--scale",
          String(value / 36),
        );
        setSize(value);
      }),
    [],
  );
  const [translation, toggle] = useState(true);
  const [now, tick] = useState(Date.now());
  const [cities, load] = useState<City[]>([]);
  const [custom, type] = useState("");
  const [status, setStatus] = useState({ message: "" });
  function note(message: string) {
    setStatus({ message });
  }
  useEffect(() => {
    if (!status.message) return;
    const id = setTimeout(() => setStatus({ message: "" }), 3500);
    return () => clearTimeout(id);
  }, [status]);
  const [cycle, replay] = useState(0);

  const [locating, locate] = useState(false);

  const t = translate(s.ar, s.extras.language);
  const lang = Number(s.ar);
  const d = s.dhikr,
    p = s.salah,
    a = s.ayah;
  const selected = types
    .map((k, i) => (s[k].enabled ? i : -1))
    .filter((i) => i >= 0);
  const index =
    step >= 0 && step < 3 ? step : (selected[cycle % selected.length] ?? 0);
  const kind = types[index];
  const theme = s[kind];
  const list = phrases(s);
  const [reading, setReading] = useState<number | null>(null);
  const currentVerse =
    reading ??
    (a.selection.length
      ? popup || a.daily
        ? dailyIndex(a.selection, popup ? 0 : sampleIndex)
        : a.selection[sampleIndex % a.selection.length]
      : 0);
  const [arabic, meaning, ref] = verses[currentVerse];
  const surah = Number(ref.split(":")[0]);
  const missing =
    (a.enabled && !a.selection.length) || (d.enabled && !d.selected.length);
  function edit(fn: (draft: Settings) => void) {
    const draft = structuredClone(s);
    fn(draft);
    set(draft);
    note("");
  }
  async function save(next = s) {
    try {
      await api.storage.local.set({
        prefs: next,
        ...(importSize !== null ? { textSize: importSize } : {}),
      });
      stageSize(null);
      set(next);
      commit(next);
      note(t("Saved on this device", "تم الحفظ على الجهاز"));
      onboard(false);
      if (wizard) go(selected[0] ?? 0);
    } catch {
      note(t("Could not save. Please retry.", "تعذر الحفظ. حاول مجددًا"));
    }
  }
  useEffect(() => {
    document.documentElement.dir = s.ar ? "rtl" : "ltr";
    document.documentElement.lang = s.ar ? "ar" : s.extras.language;
  }, [s.ar, s.extras.language]);
  useEffect(() => {
    if (!popup)
      fetch("/cities.json")
        .then((r) => r.json())
        .then(load);
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  function check(
    value: boolean,
    change: (v: boolean) => void,
    title: string,
    disabled = false,
  ) {
    return (
      <label>
        {title}
        <input
          type="checkbox"
          role="switch"
          checked={value}
          disabled={disabled}
          onChange={(e) => change(e.target.checked)}
        />
      </label>
    );
  }
  function select(
    title: string,
    value: string,
    options: string[],
    change: (v: string) => void,
    display = options,
  ) {
    return (
      <label>
        {title}
        <select
          aria-label={title || t("Language", "اللغة")}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          {options.map((v, i) => (
            <option key={v} value={v}>
              {display[i]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const art = (i: number) => (
    <div className="art">
      <Illustration kind={i} />
    </div>
  );
  const settings = () => api.runtime.openOptionsPage();
  const times = schedule(s);
  const next = times.findIndex((time) => time > now);
  const nextTime = next === -1 ? schedule(s, 1)[0] : times[next];
  function timeLabel(seconds: number) {
    const value = Math.round(seconds);
    if (value >= 3600)
      return (
        Math.floor(value / 3600) +
        tr(" h ", " س ", " h ", " jam ") +
        (Math.floor(value / 60) % 60) +
        t(" min ", " د ") +
        (value % 60) +
        t(" sec", " ث")
      );
    return (
      Math.floor(value / 60) +
      t(" min ", " د ") +
      (value % 60) +
      t(" sec", " ث")
    );
  }
  function duration(
    title: string,
    total: number,
    update: (value: number) => void,
    min = 1,
  ) {
    const value = Math.round(total * 10) / 10;
    const minutes = Math.floor(value / 60);
    const seconds = +(value % 60).toFixed(1);
    function field(
      unit: string,
      n: number,
      max: number,
      scale: number,
      step = 1,
    ) {
      return (
        <label>
          <input
            aria-label={title + " " + unit}
            type="number"
            min="0"
            max={max}
            step={step}
            value={n}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const input = Math.max(
                0,
                Math.min(max, Math.round(Number(e.target.value) / step) * step),
              );
              update(
                Math.max(
                  min,
                  Math.round((value + (input - n) * scale) * 10) / 10,
                ),
              );
            }}
          />
          {unit}
        </label>
      );
    }
    return (
      <fieldset className="duration" aria-label={title}>
        <span>{title}</span>
        <div>
          {field(t("min", "د"), minutes, 1440, 60)}
          {field(
            t("sec", "ث"),
            seconds,
            min === 0.1 ? 59.9 : 59,
            1,
            min === 0.1 ? 0.1 : 1,
          )}
        </div>
      </fieldset>
    );
  }
  const nextLabel = nextTime
    ? names[Math.max(0, next)][lang] +
      " · " +
      timeLabel(Math.ceil((nextTime - now) / 1000))
    : "";
  const sizeControl = (
    <div className="row text-size">
      <span>{t("Text size", "حجم الخط")}</span>
      <div dir="ltr">
        <button
          aria-label={t("Smaller text", "تصغير الخط")}
          disabled={size <= 24}
          onClick={() => api.storage.local.set({ textSize: size - 4 })}
        >
          −
        </button>
        <output aria-live="polite">{Math.round((size / 36) * 100)}%</output>
        <button
          aria-label={t("Larger text", "تكبير الخط")}
          disabled={size >= 52}
          onClick={() => api.storage.local.set({ textSize: size + 4 })}
        >
          +
        </button>
      </div>
    </div>
  );
  const toast = status.message && (
    <div className="toast" role="status">
      {status.message}
      <button aria-label={t("Dismiss", "إغلاق")} onClick={() => note("")}>
        ×
      </button>
    </div>
  );
  if (popup) {
    if (reader)
      return (
        <main className="popup reader">
          <header>
            <div className="row">
              <b className="popupBrand">
                <Brand />
                {t("Today’s ayah", "آية اليوم")}
              </b>
              <button onClick={() => open(false)}>{t("Back", "رجوع")}</button>
            </div>
            <Scene tone={tone} wide cover />
          </header>
          <section>
            <article className="text-center">
              <div className="versePickers">
                <select
                  aria-label={t("Surah", "السورة")}
                  value={surah}
                  onChange={(e) => setReading(starts[+e.target.value - 1])}
                >
                  {chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}. {s.ar ? c.name : c.transliteration}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={t("Ayah", "الآية")}
                  value={currentVerse}
                  onChange={(e) => setReading(+e.target.value)}
                >
                  {Array.from(
                    { length: chapters[surah - 1].total_verses },
                    (_, i) => (
                      <option key={i} value={starts[surah - 1] + i}>
                        {i + 1}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div className="row verseNav">
                <button
                  aria-label={t("Previous ayah", "الآية السابقة")}
                  disabled={currentVerse === 0}
                  onClick={() => setReading(currentVerse - 1)}
                >
                  {s.ar ? "→" : "←"}
                </button>
                <b aria-live="polite">{reference(ref, s.ar)}</b>
                <button
                  aria-label={t("Next ayah", "الآية التالية")}
                  disabled={currentVerse === verses.length - 1}
                  onClick={() => setReading(currentVerse + 1)}
                >
                  {s.ar ? "←" : "→"}
                </button>
              </div>
              <p
                dir="rtl"
                lang="ar"
                style={{
                  ...cardTypography(s.design, true),
                  fontSize: (size * s.design.arabicSize) / 100,
                }}
              >
                {arabic}
              </p>
              {translation && (
                <p
                  dir="ltr"
                  lang="en"
                  style={{
                    ...cardTypography(s.design, false),
                    fontSize: ((size / 36) * 16 * s.design.englishSize) / 100,
                  }}
                >
                  {meaning}
                </p>
              )}
              <Credit />
            </article>
            {sizeControl}
            {check(
              translation,
              toggle,
              t("English translation", "الترجمة الإنجليزية"),
            )}
            <button
              className="w-full"
              onClick={() =>
                api.tabs.create({
                  url: api.runtime.getURL("options.html") + "#ayah",
                })
              }
            >
              {t("Ayah settings", "إعدادات الآية")}
            </button>
          </section>
        </main>
      );
    return (
      <main className="popup">
        {toast}
        <header>
          <div className="row">
            <b className="popupBrand">
              <Brand />
              WaInQall
            </b>
            <button
              title={practiceTitle}
              onClick={() =>
                api.tabs.create({
                  url: api.runtime.getURL("options.html#practice"),
                })
              }
            >
              <Icon name="Daily tools" />
              <span className="sr-only">{practiceTitle}</span>
            </button>
            <button title={t("Settings", "الإعدادات")} onClick={settings}>
              <Icon name="General" />
              <span className="sr-only">{t("Settings", "الإعدادات")}</span>
            </button>
          </div>
          <Scene tone={tone} wide cover />
          <div className="clockFace">
            <b>
              {p.zone ? p.city.split(",")[0] : t("Local time", "الوقت المحلي")}
            </b>
            <strong>{clock(s, now)}</strong>
            <span>{nextLabel}</span>
          </div>
        </header>
        <section>
          {check(
            s.running && !s.behavior.dnd,
            (v) =>
              save({
                ...s,
                running: v,
                behavior: { ...s.behavior, dnd: false },
              }),
            t("Reminders", "التذكيرات"),
            !s.ready,
          )}
          <Quick ar={s.ar} language={s.extras.language} compact />
          {!s.ready || !p.zone ? (
            <button
              className="w-full"
              onClick={() =>
                s.ready
                  ? api.tabs.create({
                      url: api.runtime.getURL("options.html") + "#salah",
                    })
                  : settings()
              }
            >
              {s.ready
                ? t("Set prayer location", "تحديد موقع الصلاة")
                : t("Complete setup", "أكمل الإعداد")}
            </button>
          ) : (
            names.map((name, i) => (
              <div
                key={i}
                aria-current={(next < 0 ? 0 : next) === i ? "time" : undefined}
                className={
                  "prayer row " + ((next < 0 ? 0 : next) === i ? "active" : "")
                }
              >
                <Icon name={["dawn", "sun", "afternoon", "dusk", "moon"][i]} />
                <b className="flex-1">{name[lang]}</b>
                {clock(s, times[i])}
                <button
                  disabled={!p.enabled}
                  aria-label={
                    name[lang] +
                    " · " +
                    tr(
                      "Prayer alert",
                      "تنبيه الصلاة",
                      "Alerte de prière",
                      "Pengingat salat",
                    )
                  }
                  aria-pressed={p.alerts[i]}
                  onClick={() => {
                    const draft = structuredClone(s);
                    draft.salah.alerts[i] = !p.alerts[i];
                    save(draft);
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M2 9H6L12 4V20L6 15H2Z" />
                    <path
                      d={
                        p.alerts[i]
                          ? "M15 9Q18 12 15 15M18 6Q24 12 18 18"
                          : "M16 10L21 15M16 15L21 10"
                      }
                    />
                  </svg>
                </button>
              </div>
            ))
          )}
          <button className="w-full" onClick={() => open(true)}>
            {t("Read today’s ayah", "اقرأ آية اليوم")}
          </button>
        </section>
      </main>
    );
  }

  const sections = [
    ...labels.map((pair) => t(pair[0], pair[1])),
    t("Appearance", "المظهر"),
    t("Reminder behavior", "سلوك التذكيرات"),
    t("General", "عام"),
    practiceTitle,
  ];
  const currentSection = !general
    ? index
    : studio
      ? 3
      : behavior
        ? 4
        : practice
          ? 6
          : 5;
  function navigate(i: number) {
    setSampleIndex(0);
    replay((c) => c + 1);
    setGeneral(i >= 3);
    setStudio(i === 3);
    setBehavior(i === 4);
    setPractice(i === 6);
    if (i < 3) go(i);
    note("");
  }
  const flow = [-1, ...selected, 3, 4];
  const cityError = p.enabled && !p.zone;
  const title =
    step === -1
      ? t("Welcome to WaInQall", "مرحبًا بك في WaInQall")
      : step === 3
        ? t("Review your reminders", "راجع تذكيراتك")
        : step === 4
          ? t("Try your reminders", "جرّب التذكيرات")
          : wizard
            ? t(labels[index][0], labels[index][1])
            : t("Settings", "الإعدادات");
  const heading = practice
    ? practiceTitle
    : !general
      ? t(labels[index][0], labels[index][1])
      : studio
        ? t("Appearance", "المظهر")
        : behavior
          ? t("Reminder behavior", "سلوك التذكيرات")
          : t("General", "عام");
  const prayerChoices = times
    .map((time, i) => ({ i, time }))
    .filter(({ i, time }) => p.alerts[i] && Number.isFinite(time));
  const upcoming = prayerChoices.findIndex(({ time }) => time > now);
  const prayer =
    prayerChoices[(Math.max(0, upcoming) + sampleIndex) % prayerChoices.length];
  const sample =
    index === 2 && !a.selection.length
      ? [t("Choose an ayah", "اختر آية"), ""]
      : index === 0
        ? (list[d.selected[sampleIndex % d.selected.length]] ?? [
            t("Choose a dhikr", "اختر ذكرًا"),
            "",
          ])
        : index === 1
          ? [
              prayer
                ? [
                    names[prayer.i][lang],
                    clock(s, prayer.time),
                    prayerCountdown(prayer.time, now, s.ar),
                  ].filter(Boolean).join(" · ")
                : t("Prayer time", "وقت الصلاة"),
              p.city,
            ]
          : [
              arabic,
              [
                a.translation ? meaning : "",
                a.reference ? reference(ref, s.ar) : "",
              ]
                .filter(Boolean)
                .join(" · "),
            ];
  const timed = index !== 0 || ["random", "fixed"].includes(d.mode);
  const displaySeconds =
    index === 2 ? readingTime(s, sample[0], sample[1]) : theme.seconds;
  const card = (
    <div
      className="sample"
      key={[
        cycle,
        kind,
        displaySeconds,
        theme.layout,
        theme.frame,
        theme.progress,
        theme.fill,
        panel,
        theme.scale,
        theme.corner,
        theme.stripe,
        sample[0],
      ].join("-")}
      style={{
        ...cardStyle(theme, dark, tone === 2),
        ...(timed && theme.progress && motion !== "none"
          ? countdownFrame(theme.countdown)
          : {}),
      }}
    >
      {theme.layout === "detailed" && (
        <b className="detailTitle">{layoutLabel(kind, s)}</b>
      )}
      <PreviewText
        design={s.design}
        motion={motion}
        title={sample[0]}
        sub={
          theme.layout !== "minimal" && (index !== 0 || d.translation)
            ? sample[1]
            : ""
        }
        seconds={timed ? displaySeconds : 0}
      />
      {timed && theme.progress && motion !== "none" && (
        <CountdownPreview
          theme={theme}
          color={reminderColors(theme, dark, tone === 2).stripe}
          ar={s.ar}
          seconds={displaySeconds}
          reduced={motion === "reduced"}
        />
      )}
    </div>
  );
  async function detect() {
    locate(true);
    try {
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 15000,
          }),
      );
      const { latitude: lat, longitude: lng } = position.coords;
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      set((old) => ({
        ...old,
        salah: {
          ...old.salah,
          city: t("My location", "موقعي"),
          lat,
          lng,
          zone,
        },
      }));
      note("");
    } catch {
      note(
        t(
          "Location unavailable. Choose a city manually.",
          "تعذر تحديد الموقع. اختر مدينة يدويًا.",
        ),
      );
    } finally {
      locate(false);
    }
  }
  const suggestions = (() => {
    if (index !== 1 || p.zone || !p.city.trim()) return [];
    const normalize = (v: string) =>
      v
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
    const query = normalize(p.city);
    const results: City[] = [];
    for (const item of cities) {
      if (normalize(item[0]).startsWith(query)) results.push(item);
      if (results.length === 30) break;
    }
    return results;
  })();

  const panels = [
    tr("Content", "المحتوى", "Contenu", "Isi"),
    tr("Timing", "التوقيت", "Horaires", "Waktu"),
    tr("Floating card", "البطاقة العائمة", "Carte flottante", "Kartu melayang"),
  ];
  const invalidSection =
    d.enabled && !d.selected.length
      ? 0
      : cityError
        ? 1
        : a.enabled && !a.selection.length
          ? 2
          : null;
  const invalidMessage =
    invalidSection === 0
      ? t("Select at least one dhikr.", "اختر ذكرًا واحدًا على الأقل.")
      : invalidSection === 1
        ? t("Set prayer location", "تحديد موقع الصلاة")
        : t("Select at least one ayah.", "اختر آية واحدة على الأقل.");
  const navigation = [index, 3, 4, 5, 6];
  const reminders = t("Reminders", "التذكيرات");
  const countText = [
    d.selected.length,
    p.alerts.filter(Boolean).length,
    a.selection.length,
  ];
  function brief(seconds: number) {
    const s = Math.round(seconds * 10) / 10,
      minutes = Math.floor(s / 60),
      rest = Number((s % 60).toFixed(1));
    return [
      minutes ? minutes + " " + t("min", "د") : "",
      rest || !minutes ? rest + " " + t("sec", "ث") : "",
    ]
      .filter(Boolean)
      .join(" ");
  }
  const intervals = [
    d.mode === "persistent"
      ? t("Persistent", "دائم")
      : d.mode === "pause"
        ? t("On pause", "عند التوقف")
        : t(
            d.mode === "random" ? "Average wait" : "Frequency",
            d.mode === "random" ? "متوسط الانتظار" : "التكرار",
          ) +
          " · " +
          brief(d.minutes * 60),
    p.lead
      ? t("Before prayer", "قبل الصلاة") + " · " + brief(p.lead * 60)
      : tr(
          "At prayer time",
          "وقت الصلاة",
          "À l’heure de la prière",
          "Saat salat",
        ),
    t("Frequency", "التكرار") + " · " + brief(a.minutes * 60),
  ];
  function copyDesign() {
    const { layout, frame, scale, corner, opacity, distance, progress } = theme;
    const { fill, stripe } = reminderColors(theme, dark, tone === 2);
    edit((x) => {
      for (const other of types)
        if (other !== kind)
          Object.assign(x[other], {
            layout,
            frame,
            scale,
            corner,
            opacity,
            distance,
            progress,
            countdown: theme.countdown,
            direction: theme.direction,
            placement: theme.placement,
            weight: theme.weight,
            fill,
            stripe,
          });
    });
    note(
      tr(
        "Design copied. Save to apply.",
        "نُسخ التصميم. احفظ لتطبيقه.",
        "Style copié. Enregistrez pour appliquer.",
        "Desain disalin. Simpan untuk menerapkan.",
      ),
    );
  }
  const cardEditor = (
    <>
      {!wizard && <h3>{t("Layout", "التصميم")}</h3>}
      <div className="layouts" role="group" aria-label={t("Layout", "التصميم")}>
        {["minimal", "standard", "detailed"].map((v, i) => (
          <button
            key={v}
            aria-pressed={theme.layout === v}
            onClick={() => edit((x) => (x[kind].layout = v))}
          >
            {
              [
                t("Minimal", "مختصر"),
                t("Standard", "عادي"),
                t("Detailed", "مفصل"),
              ][i]
            }
          </button>
        ))}
      </div>
      {!wizard && (
        <>
          <h3>
            {tr(
              "Reminder frame",
              "إطار التذكير",
              "Cadre du rappel",
              "Bingkai pengingat",
            )}
          </h3>
          <div className="segments">
            {["auto", "bubble", "arch", "page"].map((v, i) => (
              <button
                key={v}
                data-frame={v}
                aria-pressed={theme.frame === v}
                onClick={() => edit((x) => (x[kind].frame = v))}
              >
                {
                  [
                    tr("Auto", "تلقائي", "Auto", "Otomatis"),
                    tr("Bubble", "فقاعة", "Bulle", "Gelembung"),
                    tr("Arch", "قوس", "Arche", "Lengkung"),
                    tr("Bookplate", "بطاقة", "Carte", "Kartu"),
                  ][i]
                }
              </button>
            ))}
          </div>
        </>
      )}
      <label className="scaleControl">
        <span>{t("Card size", "حجم البطاقة")}</span>
        <input
          type="range"
          min="70"
          max="150"
          step="5"
          value={theme.scale}
          onChange={(e) => edit((x) => (x[kind].scale = +e.target.value))}
        />
        <output dir="ltr">{theme.scale}%</output>
      </label>
      {(["fill", "stripe"] as const).map((key) => {
        if (
          key === "stripe" &&
          (!timed || !theme.progress || motion === "none")
        )
          return null;
        const label =
          key === "fill"
            ? t("Card color", "لون البطاقة")
            : tr(
                "Bar color",
                "لون الشريط",
                "Couleur de la barre",
                "Warna bilah",
              );
        const value = reminderColors(theme, dark, tone === 2)[key];
        const palette =
          key === "fill"
            ? ["#066349", "#904322", "#22578d", "#554480", "#303b4c"]
            : ["#83dfaa", "#ffd16a", "#9fdcff", "#c6b6ff", "#ffffff"];
        return (
          <div className="colorRow" key={key} role="group" aria-label={label}>
            <span>{label}</span>
            <div>
              {!wizard &&
                palette.map((color) => (
                  <button
                    className="colorChoice"
                    key={color}
                    aria-pressed={value === color}
                    title={color}
                    aria-label={label + " " + color}
                    style={{ background: color }}
                    onClick={() => edit((x) => (x[kind][key] = color))}
                  />
                ))}
              <input
                type="color"
                aria-label={label}
                title={tr(
                  "Custom color",
                  "لون مخصص",
                  "Couleur personnalisée",
                  "Warna khusus",
                )}
                value={value}
                onChange={(e) => edit((x) => (x[kind][key] = e.target.value))}
              />
            </div>
          </div>
        );
      })}
      {!wizard && (
        <>
          {" "}
          {check(
            theme.progress,
            (v) => edit((x) => (x[kind].progress = v)),
            t("Progress bar", "شريط التقدم"),
            !timed || motion === "none",
          )}
          {theme.progress && (
            <>
              {select(
                tr(
                  "Countdown style",
                  "نمط العد التنازلي",
                  "Style du décompte",
                  "Gaya hitung mundur",
                ),
                theme.countdown,
                countdownStyles,
                (v) => edit((x) => (x[kind].countdown = v)),
                [
                  tr("Silk line", "خط حريري", "Fil de soie", "Garis sutra"),
                  tr(
                    "Tasbih beads",
                    "حبات المسبحة",
                    "Chapelet",
                    "Butiran tasbih",
                  ),
                  tr("Prayer arches", "أقواس المسجد", "Arcades", "Lengkungan"),
                  tr(
                    "Crescent trail",
                    "مسار الهلال",
                    "Croissant",
                    "Jejak bulan sabit",
                  ),
                  tr("Corner ring", "حلقة الزاوية", "Anneau", "Cincin sudut"),
                  tr("Frame trace", "محيط الإطار", "Contour", "Bingkai"),
                ],
              )}
              {select(
                tr("Direction", "الاتجاه", "Direction", "Arah"),
                theme.direction,
                ["auto", "ltr", "rtl"],
                (v) => edit((x) => (x[kind].direction = v)),
                [
                  tr("Automatic", "تلقائي", "Automatique", "Otomatis"),
                  tr(
                    "Left to right",
                    "من اليسار لليمين",
                    "Vers la droite",
                    "Ke kanan",
                  ),
                  tr(
                    "Right to left",
                    "من اليمين لليسار",
                    "Vers la gauche",
                    "Ke kiri",
                  ),
                ],
              )}
              {select(
                tr("Position", "الموضع", "Position", "Posisi"),
                theme.placement,
                ["top", "bottom"],
                (v) => edit((x) => (x[kind].placement = v)),
                [
                  tr("Top", "أعلى", "Haut", "Atas"),
                  tr("Bottom", "أسفل", "Bas", "Bawah"),
                ],
              )}
              <label className="scaleControl">
                {tr("Thickness", "السُمك", "Épaisseur", "Ketebalan")}
                <input
                  type="range"
                  min="2"
                  max="7"
                  value={theme.weight}
                  onChange={(e) =>
                    edit((x) => (x[kind].weight = Number(e.target.value)))
                  }
                />
                <output>{theme.weight}</output>
              </label>
            </>
          )}
          {(!timed || motion === "none") && (
            <p>
              {tr(
                "Use a timed reminder and enable motion to see the countdown.",
                "فعّل الحركة واختر تذكيرًا مؤقتًا لإظهار العد التنازلي.",
                "Activez une durée et les animations.",
                "Aktifkan pengingat berwaktu dan animasi.",
              )}
            </p>
          )}
        </>
      )}
      {select(
        t("Cursor position", "موضع البطاقة"),
        theme.corner,
        ["bottom-right", "bottom-left", "top-right", "top-left"],
        (v) => edit((x) => (x[kind].corner = v)),
        [
          t("Below right", "أسفل اليمين"),
          t("Below left", "أسفل اليسار"),
          t("Above right", "أعلى اليمين"),
          t("Above left", "أعلى اليسار"),
        ],
      )}
      {(["opacity", "distance"] as const).map((key) => (
        <label key={key} className="scaleControl">
          {key === "opacity"
            ? t("Background opacity", "عتامة الخلفية")
            : t("Cursor distance", "بعد المؤشر")}
          <input
            type="range"
            min={key === "opacity" ? 40 : 4}
            max={key === "opacity" ? 100 : 80}
            step={key === "opacity" ? 5 : 2}
            value={theme[key]}
            onChange={(e) => edit((x) => (x[kind][key] = +e.target.value))}
          />
          <output dir="ltr">
            {theme[key]}
            {key === "opacity" ? "%" : " px"}
          </output>
        </label>
      ))}
      {!wizard && (
        <div className="previewActions">
          <button className="secondary" onClick={copyDesign}>
            {tr(
              "Copy design to all reminders",
              "نسخ التصميم لكل التذكيرات",
              "Copier le style à tous les rappels",
              "Salin desain ke semua pengingat",
            )}
          </button>
          <button
            className="secondary"
            onClick={() =>
              edit((x) => {
                Object.assign(x[kind], appearance, {
                  countdown: defaults[kind].countdown,
                });
                x[kind].scale = 100;
                x[kind].corner = "bottom-right";
                x[kind].fill = defaults[kind].fill;
                x[kind].stripe = defaults[kind].stripe;
              })
            }
          >
            {t("Reset appearance", "إعادة ضبط المظهر")}
          </button>
        </div>
      )}{" "}
    </>
  );
  const buttonText =
    step === 4
      ? t("Finish setup", "إنهاء الإعداد")
      : step === 3
        ? t("Try my setup", "تجربة الإعدادات")
        : t("Continue", "متابعة");
  return (
    <main
      data-section={!general && step >= 0 && step < 3 ? kind : undefined}
      className={wizard ? "options wizard" : "options connected"}
    >
      <header>
        <div className="row">
          <b className="brand">
            <Brand />
            WaInQall
          </b>
          {wizard &&
            select(
              "",
              s.ar ? "ar" : s.extras.language,
              ["en", "ar", "fr", "id"],
              (v) =>
                edit((x) => {
                  x.ar = v === "ar";
                  x.extras.language = v;
                }),
              ["English", "العربية", "Français", "Bahasa Indonesia"],
            )}
        </div>
        <div className="row">
          <h1>{title}</h1>
          {!wizard && (
            <button
              className="runState"
              aria-pressed={s.running && !s.behavior.dnd}
              onClick={() =>
                edit((x) => {
                  x.running = !(x.running && !x.behavior.dnd);
                  x.behavior.dnd = false;
                })
              }
            >
              {s.running && !s.behavior.dnd
                ? tr(
                    "Reminders on",
                    "التذكيرات مفعلة",
                    "Rappels actifs",
                    "Pengingat aktif",
                  )
                : tr("Paused", "متوقف", "En pause", "Dijeda")}
            </button>
          )}
          {!wizard &&
            select(
              t("Profile", "الملف الشخصي"),
              s.profile,
              [...profiles],
              (v) => {
                if (!missing && !cityError) set(switchProfile(s, v as Profile));
                else
                  note(
                    t(
                      "Finish the current selection first",
                      "أكمل الاختيار أولًا",
                    ),
                  );
              },
              [
                t("Personal", "شخصي"),
                t("Work", "العمل"),
                t("Study", "الدراسة"),
              ],
            )}

          {wizard && (
            <span dir="ltr">
              {flow.indexOf(step) + 1} / {flow.length}
            </span>
          )}
        </div>
        {wizard && (
          <progress
            className="w-full"
            aria-label={title}
            max={flow.length}
            value={flow.indexOf(step) + 1}
          />
        )}
        {wizard && (
          <div className="sideArt" aria-hidden="true">
            <Scene tone={tone} portrait />
          </div>
        )}
      </header>
      <section>
        {!wizard && (
          <>
            <nav aria-label={title}>
              <select
                aria-label={title}
                value={currentSection}
                onChange={(e) => navigate(Number(e.target.value))}
              >
                {navigation.map((i) => (
                  <option key={i} value={i}>
                    {i < 3 ? reminders : sections[i]}
                  </option>
                ))}
              </select>
              {navigation.map((i) => (
                <button
                  key={i}
                  aria-pressed={currentSection === i}
                  onClick={() => navigate(i)}
                >
                  {i < 3 ? reminders : sections[i]}
                </button>
              ))}
            </nav>
            {general ? (
              <div className="banner">
                <SettingsScene tone={tone} section={currentSection} />
                <h2>{heading}</h2>
              </div>
            ) : (
              <>
                <div className="banner overviewHero">
                  <Scene tone={tone} cover />
                  <div>
                    <h2>
                      {tr(
                        "Your reminders",
                        "تذكيراتك",
                        "Vos rappels",
                        "Pengingat Anda",
                      )}
                    </h2>
                    <p>
                      {tr("Active", "مفعّلة", "Actifs", "Aktif")} ·{" "}
                      <bdi>
                        {s.running && !s.behavior.dnd ? selected.length : 0} / 3
                      </bdi>
                      {nextTime && p.enabled ? (
                        <span>
                          {" "}
                          · {names[Math.max(next, 0)][lang]}{" "}
                          {clock(s, nextTime)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <div
                  className="reminderCards"
                  role="group"
                  aria-label={reminders}
                >
                  {types.map((key, i) => (
                    <button
                      key={key}
                      data-kind={key}
                      aria-pressed={i === index}
                      onClick={() => navigate(i)}
                    >
                      <span className="choiceArt">
                        <Illustration kind={i} />
                      </span>
                      <span>
                        <b>{sections[i]}</b>
                        <small>
                          {s[key].enabled
                            ? countText[i].toLocaleString(
                                s.ar ? "ar" : s.extras.language,
                              ) +
                              " " +
                              t("selected", "محدد")
                            : tr("Paused", "متوقف", "En pause", "Dijeda")}
                        </small>
                        {s[key].enabled && <small>{intervals[i]}</small>}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {step === -1 ? (
          <>
            <p>
              {t(
                "Choose what you’d like to see beside your cursor.",
                "اختر ما تريد عرضه بجوار المؤشر.",
              )}
            </p>
            <div className="choices">
              {types.map((k, i) => (
                <article data-kind={k} key={k}>
                  {art(i)}
                  {check(
                    s[k].enabled,
                    (v) => edit((x) => (x[k].enabled = v)),
                    t(labels[i][0], labels[i][1]),
                  )}
                </article>
              ))}
            </div>
            <div className="firstTheme">
              {select(
                t("Theme", "السمة"),
                s.design.mode,
                ["system", "light", "dark", "clay"],
                (v) => edit((x) => (x.design.mode = v)),
                [
                  t("System", "النظام"),
                  "Mint Valley",
                  "Midnight Gold",
                  "Atlas Clay",
                ],
              )}
            </div>
          </>
        ) : step === 3 ? (
          <>
            {selected.map((i) => (
              <article data-kind={types[i]} className="row" key={i}>
                <b>{t(labels[i][0], labels[i][1])}</b>
                {
                  [
                    d.mode +
                      " · " +
                      (d.mode === "persistent"
                        ? d.selected.length
                        : d.mode === "pause"
                          ? (d.pauseSeconds ?? 0.8) + t(" sec", " ث")
                          : timeLabel(d.minutes * 60)),
                    p.city + " · " + timeLabel(p.lead * 60),
                    a.selection.length +
                      t(" ayat · ", " آيات · ") +
                      timeLabel(a.minutes * 60),
                  ][i]
                }
                <button onClick={() => go(i)}>{t("Edit", "تعديل")}</button>
              </article>
            ))}
          </>
        ) : step === 4 ? (
          <div className="trial" onClick={() => replay(cycle + 1)}>
            {t("Move here to try your reminder", "حرّك المؤشر هنا")}
            <CursorStage corner={theme.corner} distance={theme.distance}>
              {card}
            </CursorStage>
          </div>
        ) : general ? null : (
          <>
            <div key={kind} data-kind={kind} className="category grid gap-4">
              <article ref={editorRef}>
                {!wizard && (
                  <>
                    {check(
                      theme.enabled,
                      (v) => edit((x) => (x[kind].enabled = v)),
                      sections[index],
                    )}
                    <div
                      className="connectedTabs"
                      role="group"
                      aria-label={sections[index]}
                    >
                      {panels.map((name, i) => (
                        <button
                          key={i}
                          aria-pressed={panel === i}
                          onClick={() => setPanel(i)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {(wizard || panel === 0) && (
                  <>
                    {index === 0 ? (
                      <>
                        <LibrarySection
                          wizard={wizard}
                          summary={
                            <>
                              {t("Adhkar library", "مكتبة الأذكار")}
                              <span>
                                {d.selected.length} {t("selected", "محدد")}
                              </span>
                            </>
                          }
                        >
                          <DhikrPicker
                            ar={s.ar}
                            language={s.extras.language}
                            list={list}
                            selected={d.selected}
                            onChange={(ids) =>
                              edit((x) => (x.dhikr.selected = ids))
                            }
                          />
                          <div className="row">
                            <input
                              maxLength={120}
                              placeholder={t("Custom dhikr", "ذكر خاص")}
                              value={custom}
                              onChange={(e) => type(e.target.value)}
                            />
                            <button
                              disabled={!custom.trim()}
                              onClick={() => {
                                edit((x) => {
                                  x.dhikr.custom.push(custom.trim());
                                  x.dhikr.selected.push(list.length);
                                });
                                type("");
                              }}
                            >
                              +
                            </button>
                          </div>
                        </LibrarySection>
                      </>
                    ) : index === 1 ? (
                      <>
                        {" "}
                        {!wizard && <h3>{t("Location", "الموقع")}</h3>}
                        <label>
                          {t("City", "المدينة")}
                          <input
                            value={p.city}
                            disabled={locating}
                            placeholder="Casablanca"
                            onChange={(e) =>
                              edit((x) => {
                                x.salah.city = e.target.value;
                                x.salah.zone = "";
                              })
                            }
                          />
                        </label>
                        <button
                          className="secondary"
                          disabled={locating}
                          onClick={detect}
                        >
                          {locating
                            ? "…"
                            : t("Use my location", "استخدم موقعي")}
                        </button>
                        {!p.zone && p.city && (
                          <div className="cities">
                            {cities.length > 0 &&
                              !suggestions.length &&
                              t(
                                "No matches. Try a nearby city.",
                                "لا توجد نتائج. جرّب مدينة قريبة.",
                              )}
                            {suggestions.map(([city, lat, lng, zone], i) => (
                              <button
                                key={i}
                                className="secondary"
                                onClick={() =>
                                  edit((x) =>
                                    Object.assign(x.salah, {
                                      city,
                                      lat,
                                      lng,
                                      zone,
                                    }),
                                  )
                                }
                              >
                                {city}
                              </button>
                            ))}
                          </div>
                        )}
                        {p.zone && (
                          <details key={p.city}>
                            <summary>
                              {p.zone} · {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
                            </summary>
                            {(["lat", "lng"] as const).map((key) => {
                              const limit = key === "lat" ? 90 : 180;
                              return (
                                <label key={key}>
                                  {key === "lat"
                                    ? t("Latitude", "خط العرض")
                                    : t("Longitude", "خط الطول")}
                                  <input
                                    type="number"
                                    step="any"
                                    min={-limit}
                                    max={limit}
                                    defaultValue={p[key]}
                                    onBlur={(e) => {
                                      const value =
                                        e.currentTarget.valueAsNumber;
                                      if (
                                        !Number.isFinite(value) ||
                                        Math.abs(value) > limit
                                      )
                                        e.currentTarget.value = String(p[key]);
                                      else edit((x) => (x.salah[key] = value));
                                    }}
                                  />
                                </label>
                              );
                            })}
                          </details>
                        )}
                        <small>
                          ©{" "}
                          <a href="https://www.geonames.org/" target="_blank">
                            GeoNames
                          </a>{" "}
                          ·{" "}
                          <a
                            href="https://creativecommons.org/licenses/by/4.0/"
                            target="_blank"
                          >
                            CC BY 4.0
                          </a>{" "}
                          · cities.json + time zones
                        </small>
                        {!wizard && (
                          <h3>{t("Prayer calculation", "حساب الصلاة")}</h3>
                        )}
                        {select(
                          t("Calculation method", "طريقة الحساب"),
                          p.method,
                          [
                            "MuslimWorldLeague",
                            "Karachi",
                            "UmmAlQura",
                            "Egyptian",
                            "NorthAmerica",
                            "Turkey",
                            "Dubai",
                            "Singapore",
                            "MoonsightingCommittee",
                          ],
                          (v) => edit((x) => (x.salah.method = v)),
                          [
                            t("Muslim World League", "رابطة العالم الإسلامي"),
                            t("Karachi", "كراتشي"),
                            t("Umm al-Qura", "أم القرى"),
                            t("Egyptian", "المصرية"),
                            t("North America", "أمريكا الشمالية"),
                            t("Turkey", "تركيا"),
                            t("Dubai", "دبي"),
                            t("Singapore", "سنغافورة"),
                            t("Moonsighting Committee", "لجنة رؤية الهلال"),
                          ],
                        )}
                        {check(
                          p.hanafi,
                          (v) => edit((x) => (x.salah.hanafi = v)),
                          t("Hanafi Asr", "العصر الحنفي"),
                        )}
                        {!wizard && (
                          <h3>{t("Prayer alerts", "تنبيهات الصلاة")}</h3>
                        )}
                        {names.map((name, i) => (
                          <div key={i}>
                            {check(
                              p.alerts[i],
                              (v) => edit((x) => (x.salah.alerts[i] = v)),
                              name[lang] + " · " + clock(s, times[i]),
                            )}
                          </div>
                        ))}
                      </>
                    ) : (
                      <>
                        <LibrarySection
                          wizard={wizard}
                          summary={
                            <>
                              {t("Surahs and ayat", "السور والآيات")}
                              <span>
                                {a.selection.length} {t("selected", "محدد")}
                              </span>
                            </>
                          }
                        >
                          <QuranPicker
                            ar={s.ar}
                            language={s.extras.language}
                            selected={a.selection}
                            onChange={(ids) =>
                              edit((x) => (x.ayah.selection = ids))
                            }
                          />
                        </LibrarySection>{" "}
                        {check(
                          a.reference,
                          (v) => edit((x) => (x.ayah.reference = v)),
                          t("Verse reference", "رقم الآية"),
                        )}
                      </>
                    )}
                    {index !== 1 &&
                      check(
                        index === 0 ? d.translation : a.translation,
                        (v) =>
                          edit(
                            (x) =>
                              (x[index === 0 ? "dhikr" : "ayah"].translation =
                                v),
                          ),
                        t("Show translation", "عرض الترجمة"),
                      )}
                  </>
                )}
                {(wizard || panel === 1) && (
                  <>
                    {index === 0 ? (
                      <>
                        {" "}
                        {select(
                          t("Display mode", "وضع العرض"),
                          d.mode,
                          ["random", "fixed", "persistent", "pause"],
                          (v) => edit((x) => (x.dhikr.mode = v)),
                          [
                            t("Random", "عشوائي"),
                            t("Fixed interval", "فاصل ثابت"),
                            t("Persistent", "دائم"),
                            t("On pause", "عند التوقف"),
                          ],
                        )}
                        {["random", "fixed"].includes(d.mode) &&
                          duration(
                            d.mode === "fixed"
                              ? t("Frequency", "التكرار")
                              : t("Average wait", "متوسط الانتظار"),
                            d.minutes * 60,
                            (v) => edit((x) => (x.dhikr.minutes = v / 60)),
                          )}
                        {d.mode === "pause" &&
                          duration(
                            t("Pause delay", "مدة التوقف"),
                            d.pauseSeconds ?? 0.8,
                            (v) => edit((x) => (x.dhikr.pauseSeconds = v)),
                            0.1,
                          )}
                      </>
                    ) : index === 1 ? (
                      <>
                        {" "}
                        {duration(
                          t("Before prayer", "قبل الصلاة"),
                          p.lead * 60,
                          (v) => edit((x) => (x.salah.lead = v / 60)),
                          0,
                        )}
                      </>
                    ) : (
                      <>
                        {" "}
                        {select(
                          t("Verse rotation", "تبديل الآية"),
                          a.daily ? "daily" : "each",
                          ["each", "daily"],
                          (v) => edit((x) => (x.ayah.daily = v === "daily")),
                          [
                            t("Next selected verse", "الآية المحددة التالية"),
                            t("Rotate daily", "التناوب يوميًا"),
                          ],
                        )}
                        {duration(
                          t("Frequency", "التكرار"),
                          a.minutes * 60,
                          (v) => edit((x) => (x.ayah.minutes = v / 60)),
                        )}
                      </>
                    )}
                    {index === 2 && (
                      <>
                        {check(
                          s.behavior.autoRead,
                          (v) => edit((x) => (x.behavior.autoRead = v)),
                          t("Automatic reading time", "مدة القراءة التلقائية"),
                        )}
                        {s.behavior.autoRead && (
                          <>
                            {select(
                              t("Words per minute", "كلمات في الدقيقة"),
                              String(s.behavior.wpm),
                              [
                                "60",
                                "90",
                                "120",
                                "150",
                                "180",
                                "210",
                                "240",
                                "300",
                                "360",
                              ],
                              (v) => edit((x) => (x.behavior.wpm = Number(v))),
                            )}
                            <small>
                              {t("Preview duration", "مدة المعاينة")} ·{" "}
                              {brief(displaySeconds)}
                            </small>
                          </>
                        )}
                      </>
                    )}
                    {(index !== 0 || ["random", "fixed"].includes(d.mode)) &&
                      duration(
                        index === 2 && s.behavior.autoRead
                          ? t("Minimum display", "الحد الأدنى للعرض")
                          : t("Show for", "مدة العرض"),
                        theme.seconds,
                        (v) => edit((x) => (x[kind].seconds = v)),
                      )}
                  </>
                )}
                {!wizard && panel === 2 && cardEditor}
              </article>
              <article
                className="text-center self-start livePanel"
                data-collapsed={!wizard && collapsed}
                data-paper={(paper ?? dark) ? "dark" : "light"}
              >
                <div className="row previewHead">
                  <b>{t("Live preview", "معاينة مباشرة")}</b>
                  {!wizard && (
                    <button
                      className="secondary previewToggle"
                      aria-expanded={!collapsed}
                      onClick={() => setCollapsed(!collapsed)}
                    >
                      {collapsed
                        ? tr("Show", "إظهار", "Afficher", "Tampilkan")
                        : tr("Hide", "إخفاء", "Masquer", "Sembunyikan")}
                    </button>
                  )}
                  <div className="previewButtons">
                    {!wizard && (
                      <button
                        className="secondary"
                        onClick={() => setPaper(!(paper ?? dark))}
                      >
                        {(paper ?? dark)
                          ? tr(
                              "Light page",
                              "صفحة فاتحة",
                              "Page claire",
                              "Halaman terang",
                            )
                          : tr(
                              "Dark page",
                              "صفحة داكنة",
                              "Page sombre",
                              "Halaman gelap",
                            )}
                      </button>
                    )}
                    {!wizard &&
                      countText[index] > 1 &&
                      (index !== 1 || p.zone) && (
                        <button
                          className="secondary"
                          onClick={() => {
                            setSampleIndex((n) => n + 1);
                            replay((c) => c + 1);
                          }}
                        >
                          {tr("Next", "التالي", "Suivant", "Berikutnya")}
                        </button>
                      )}
                    {timed && (motion !== "none" || index === 2) && (
                      <button
                        className="secondary"
                        onClick={() => replay((c) => c + 1)}
                      >
                        {t("Replay", "إعادة")}
                      </button>
                    )}
                  </div>
                </div>
                <CursorStage corner={theme.corner} distance={theme.distance}>
                  {card}
                </CursorStage>
                <small>
                  {t(
                    "Move your pointer here to test the card.",
                    "حرّك المؤشر هنا لتجربة البطاقة.",
                  )}
                </small>
                {!wizard && panel === 2 && (
                  <>
                    {select(
                      tr(
                        "Cursor · all reminders",
                        "المؤشر · كل التذكيرات",
                        "Curseur · tous les rappels",
                        "Kursor · semua pengingat",
                      ),
                      String(s.design.cursor),
                      ["0", "1", "2", "3"],
                      (v) => edit((x) => (x.design.cursor = Number(v))),
                      [
                        t("System", "النظام"),
                        tr("Olive", "زيتون", "Olive", "Zaitun"),
                        tr("Crescent", "هلال", "Croissant", "Bulan sabit"),
                        tr("Star", "نجمة", "Étoile", "Bintang"),
                      ],
                    )}
                    {!!s.design.cursor &&
                      select(
                        tr(
                          "Preview state",
                          "حالة المعاينة",
                          "État aperçu",
                          "Status pratinjau",
                        ),
                        cursorDemo,
                        ["idle", "hover", "press", "busy"],
                        (v) => setCursorDemo(v as typeof cursorDemo),
                        [
                          tr("Default", "عادي", "Normal", "Normal"),
                          tr("Hover", "تمرير", "Survol", "Sorot"),
                          tr("Click", "نقر", "Clic", "Klik"),
                          tr("Loading", "تحميل", "Chargement", "Memuat"),
                        ],
                      )}
                  </>
                )}
                {wizard ? (
                  cardEditor
                ) : (
                  <div className="previewSummary">
                    <span>
                      {!theme.enabled
                        ? tr("Paused", "متوقف", "En pause", "Dijeda")
                        : intervals[index]}
                    </span>
                    {timed && (
                      <span>
                        {t("Show for", "مدة العرض")} · {brief(displaySeconds)}
                      </span>
                    )}
                  </div>
                )}
              </article>
            </div>
          </>
        )}
        {!wizard && practice && (
          <PracticeSettings
            s={s}
            size={importSize ?? size}
            update={(v) => edit((x) => Object.assign(x.extras, v))}
            load={(prefs, n) => {
              set(prefs);
              stageSize(n);
            }}
            note={note}
          />
        )}
        {!wizard && general && !practice && studio && (
          <div className="studio">
            <div className="column">
              <article>
                <h2>{t("Theme", "السمة")}</h2>
                <div className="swatches">
                  {["light", "dark", "clay"].map((m, i) => (
                    <button
                      key={m}
                      aria-pressed={tone === i}
                      onClick={() => edit((x) => (x.design.mode = m))}
                    >
                      <Scene tone={i} />
                      {["Mint Valley", "Midnight Gold", "Atlas Clay"][i]}
                    </button>
                  ))}
                </div>
                {check(
                  s.design.mode === "system",
                  (v) =>
                    edit(
                      (x) =>
                        (x.design.mode = v
                          ? "system"
                          : dark
                            ? "dark"
                            : "light"),
                    ),
                  tr(
                    "Follow device theme",
                    "اتباع سمة الجهاز",
                    "Thème de l’appareil",
                    "Ikuti tema perangkat",
                  ),
                )}
              </article>
              <article>
                <h2>{tr("Cursor style", "شكل المؤشر", "Curseur", "Kursor")}</h2>
                <div className="swatches pointers">
                  {[
                    t("System", "النظام"),
                    tr("Olive", "زيتون", "Olive", "Zaitun"),
                    tr("Crescent", "هلال", "Croissant", "Bulan sabit"),
                    tr("Star", "نجمة", "Étoile", "Bintang"),
                  ].map((name, i) => (
                    <button
                      key={i}
                      aria-pressed={s.design.cursor === i}
                      onClick={() => edit((x) => (x.design.cursor = i))}
                    >
                      <span
                        dangerouslySetInnerHTML={{ __html: pointer(i, tone) }}
                      />
                      {name}
                    </button>
                  ))}
                </div>
                <p>
                  {tr(
                    "Custom cursors respond to links, presses and loading. Text and resize tools keep their native shapes.",
                    "يتغير المؤشر عند المرور على الروابط والضغط والتحميل، مع الحفاظ على مؤشرات النص وتغيير الحجم.",
                    "Le curseur réagit aux liens, aux clics et au chargement. Les outils de texte et de taille restent natifs.",
                    "Kursor berubah saat menyorot tautan, menekan dan memuat. Teks dan pengubahan ukuran tetap asli.",
                  )}
                </p>
              </article>

              <article className="design">
                <h2>
                  {t("Reader and reminder fonts", "خطوط القارئ والتذكيرات")}
                </h2>
                {select(
                  t("Arabic", "العربية"),
                  s.design.arabicFont,
                  ["naskh", "tahoma", "arial"],
                  (v) => edit((x) => (x.design.arabicFont = v)),
                  ["Noto Naskh", "Tahoma", "Arial"],
                )}
                {select(
                  t("English", "الإنجليزية"),
                  s.design.englishFont,
                  ["system", "sans", "serif"],
                  (v) => edit((x) => (x.design.englishFont = v)),
                  [t("System", "النظام"), "Arial", "Georgia"],
                )}
                {(["arabicSize", "englishSize"] as const).map((key) => (
                  <label className="scaleControl" key={key}>
                    {key === "arabicSize"
                      ? t("Arabic size", "حجم العربية")
                      : t("English size", "حجم الإنجليزية")}
                    <input
                      type="range"
                      min="75"
                      max="150"
                      step="5"
                      value={s.design[key]}
                      onChange={(e) =>
                        edit((x) => (x.design[key] = +e.target.value))
                      }
                    />
                    <output dir="ltr">{s.design[key]}%</output>
                  </label>
                ))}
                <div className="text-center">
                  <div lang="ar" style={cardTypography(s.design, true)}>
                    سُبْحَانَ اللَّهِ
                  </div>
                  <div lang="en" style={cardTypography(s.design, false)}>
                    Glory be to Allah
                  </div>
                </div>
              </article>
            </div>
            <div className="column">
              <article>
                <div className="row">
                  <h2>{t("Live preview", "معاينة مباشرة")}</h2>
                  <button
                    disabled={!timed || motion === "none"}
                    className="secondary"
                    aria-label={t("Replay", "إعادة")}
                    onClick={() => replay(cycle + 1)}
                  >
                    <Icon name="replay" />
                  </button>
                </div>
                <div className="segments">
                  {types.map((k, i) => (
                    <button
                      key={k}
                      aria-pressed={index === i}
                      onClick={() => go(i)}
                    >
                      {t(labels[i][0], labels[i][1])}
                    </button>
                  ))}
                </div>
                <CursorStage corner={theme.corner} distance={theme.distance}>
                  {card}
                </CursorStage>
                <p>
                  {t(
                    "Move your pointer here to test the card.",
                    "حرّك المؤشر هنا لتجربة البطاقة.",
                  )}
                </p>
              </article>

              <article className="design">
                {select(
                  t("Motion", "الحركة"),
                  s.design.motion,
                  ["system", "full", "reduced", "none"],
                  (v) => edit((x) => (x.design.motion = v)),
                  [
                    t("System", "النظام"),
                    t("Full", "كاملة"),
                    t("Reduced", "مخففة"),
                    t("Off", "بدون"),
                  ],
                )}
                <p>
                  {t(
                    "Long passages advance in pages when motion is reduced or off.",
                    "تُعرض النصوص الطويلة على صفحات عند تقليل الحركة أو إيقافها.",
                  )}
                </p>
              </article>
            </div>
          </div>
        )}
        {!wizard && general && !practice && !studio && (
          <div className="general">
            <Tools
              behavior={behavior}
              s={s}
              edit={edit}
              size={importSize ?? size}
              note={note}
              restore={(data, scale) => {
                set(data);
                stageSize(scale);
                note(
                  t(
                    "Backup loaded. Save changes to apply.",
                    "تم تحميل النسخة. احفظ التغييرات للتطبيق.",
                  ),
                );
              }}
            />
            {!behavior && (
              <article>
                <h2>{t("Language and text", "اللغة والنص")}</h2>
                <div className="row">
                  {t("Language", "اللغة")}
                  {select(
                    "",
                    s.ar ? "ar" : s.extras.language,
                    ["en", "ar", "fr", "id"],
                    (v) =>
                      edit((x) => {
                        x.ar = v === "ar";
                        x.extras.language = v;
                      }),
                    ["English", "العربية", "Français", "Bahasa Indonesia"],
                  )}
                </div>
                {sizeControl}
              </article>
            )}
            {behavior && (
              <article className="behavior">
                <h2>{t("Reminder behavior", "سلوك التذكيرات")}</h2>
                {duration(
                  t("Gap between reminders", "الفاصل بين التذكيرات"),
                  s.behavior.gap,
                  (v) => edit((x) => (x.behavior.gap = v)),
                  0,
                )}
                {check(
                  s.behavior.interrupt,
                  (v) => edit((x) => (x.behavior.interrupt = v)),
                  t(
                    "Let Salah interrupt reminders",
                    "السماح للصلاة بمقاطعة التذكيرات",
                  ),
                )}
                {check(
                  s.behavior.resume,
                  (v) => edit((x) => (x.behavior.resume = v)),
                  t(
                    "Resume interrupted reminders",
                    "استئناف التذكيرات بعد المقاطعة",
                  ),
                )}
                {check(
                  s.behavior.fullscreen,
                  (v) => edit((x) => (x.behavior.fullscreen = v)),
                  t("Pause in full screen", "الإيقاف المؤقت في وضع ملء الشاشة"),
                )}
                {check(
                  s.behavior.dnd,
                  (v) => edit((x) => (x.behavior.dnd = v)),
                  t("Do not disturb", "عدم الإزعاج"),
                )}
              </article>
            )}
          </div>
        )}
        {wizard && missing && (
          <p role="alert">
            {a.enabled && !a.selection.length
              ? t("Select at least one ayah.", "اختر آية واحدة على الأقل.")
              : t("Select at least one dhikr.", "اختر ذكرًا واحدًا على الأقل.")}
          </p>
        )}
        {cityError && wizard && step === 1 && (
          <p>
            {t(
              "Salah needs a city. Search in English and select a result.",
              "اختر مدينة من نتائج البحث بالإنجليزية لتفعيل الصلاة.",
            )}
          </p>
        )}
        <div
          className="row saveRow"
          hidden={!wizard && !dirty}
          data-dirty={dirty}
        >
          {wizard ? (
            <>
              <button
                className="secondary"
                hidden={step === -1}
                disabled={step === -1}
                onClick={() => go(flow[flow.indexOf(step) - 1])}
              >
                {t("Back", "رجوع")}
              </button>
              <button
                disabled={
                  locating ||
                  !selected.length ||
                  missing ||
                  (step === 1 && cityError)
                }
                onClick={() =>
                  step === 4
                    ? save({ ...s, ready: true })
                    : go(flow[flow.indexOf(step) + 1])
                }
              >
                {buttonText}
              </button>
            </>
          ) : (
            <>
              {dirty && (
                <>
                  {invalidSection !== null ? (
                    <button
                      className="secondary issueLink"
                      onClick={() => {
                        navigate(invalidSection);
                        setPanel(0);
                        requestAnimationFrame(() => {
                          editorRef.current?.scrollIntoView({ block: "start" });
                          editorRef.current
                            ?.querySelector<HTMLInputElement>(
                              "input:not([type=checkbox])",
                            )
                            ?.focus({ preventScroll: true });
                        });
                      }}
                    >
                      {invalidMessage}
                    </button>
                  ) : (
                    <span>{t("Unsaved changes", "تغييرات غير محفوظة")}</span>
                  )}
                  <button
                    className="secondary"
                    onClick={() => {
                      set(saved);
                      stageSize(null);
                      type("");
                      note("");
                    }}
                  >
                    {t("Discard", "تراجع")}
                  </button>
                </>
              )}
              <button
                disabled={!dirty || locating || cityError || missing}
                onClick={() => save()}
              >
                {t("Save changes", "حفظ التغييرات")}
              </button>
            </>
          )}
        </div>
        {toast}
      </section>
    </main>
  );
}
read().then((initial) =>
  createRoot(document.getElementById("root")!).render(
    <App initial={initial} />,
  ),
);
