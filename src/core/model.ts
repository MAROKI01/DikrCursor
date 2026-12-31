import { api } from "./extension-api";
import { translate } from "./translate";
import texts from "../data/texts.json";
export const types = ["dhikr", "salah", "ayah"] as const;
export type Kind = (typeof types)[number];
export const prayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export const labels = [
  ["Dhikr", "الذكر"],
  ["Salah", "الصلاة"],
  ["Ayah", "آية"],
];
export const names = [
  ["Fajr", "الفجر"],
  ["Dhuhr", "الظهر"],
  ["Asr", "العصر"],
  ["Maghrib", "المغرب"],
  ["Isha", "العشاء"],
];
export const countdownStyles = [
  "line",
  "beads",
  "arches",
  "crescent",
  "ring",
  "trace",
];
export const appearance = {
  countdown: "beads",
  weight: 4,
  direction: "auto",
  placement: "bottom",
  frame: "auto",
  progress: true,
  layout: "standard",
  opacity: 100,
  distance: 16,
};
const theme = {
  ...appearance,
  scale: 100,
  corner: "bottom-right",
  enabled: true,
  fill: "#00452f",
  stripe: "#83dfaa",
  seconds: 5,
};
export const personalization = {
  cursor: 0,
  mode: "system",
  motion: "system",
  arabicFont: "naskh",
  englishFont: "system",
  arabicSize: 100,
  englishSize: 100,
};
export const extras = {
  language: "en",
  stats: false,
  counter: true,
  journal: true,
  sync: false,
  goal: 33,
};
const base = {
  extras,
  design: personalization,
  behavior: {
    excluded: [] as string[],
    typing: true,
    idle: 5,
    video: true,
    sharing: true,
    autoRead: true,
    wpm: 150,
    shortcuts: true,
    gap: 3,
    interrupt: true,
    resume: true,
    fullscreen: true,
    dnd: false,
  },
  ar: false,
  ready: false,
  running: true,
  dhikr: {
    ...theme,
    mode: "random",
    pauseSeconds: 0.8,
    minutes: 5,
    translation: true,
    selected: [0, 1, 2],
    custom: [] as string[],
  },
  salah: {
    ...theme,
    countdown: "crescent",
    fill: "#914009",
    stripe: "#ffd16a",
    city: "",
    lat: 0,
    lng: 0,
    zone: "",
    method: "MuslimWorldLeague",
    hanafi: false,
    lead: 20,
    alerts: prayers.map(() => true),
  },
  ayah: {
    ...theme,
    countdown: "trace",
    fill: "#174e89",
    stripe: "#9fdcff",
    seconds: 12,
    selection: Array.from({ length: 6236 }, (_, i) => i),
    daily: false,
    minutes: 60,
    translation: true,
    reference: true,
  },
};
export const profiles = ["personal", "work", "study"] as const;
export type Profile = (typeof profiles)[number];
export const defaults = {
  ...base,
  profile: "personal" as Profile,
  profiles: {} as Partial<Record<Profile, typeof base>>,
};
export type Settings = typeof defaults;
export function upgrade(s: Settings) {
  s.extras = { ...extras, ...s.extras };
  for (const p of Object.values(s.profiles ?? {})) {
    if (p) {
      p.design = { ...personalization, ...p.design };
      for (const k of types) {
        Object.assign(p[k], {
          ...appearance,
          ...p[k],
          countdown: p[k].countdown ?? base[k].countdown,
        });
      }
    }
  }
  s.profile ??= "personal";
  s.profiles ??= {};
  s.design = { ...personalization, ...s.design };
  for (const kind of types)
    Object.assign(s[kind], {
      ...appearance,
      ...s[kind],
      countdown: s[kind].countdown ?? base[kind].countdown,
    });
  return s;
}
export function switchProfile(s: Settings, next: Profile) {
  if (next === s.profile) return s;
  const { profile, profiles, ...current } = s;
  const stored = { ...profiles, [profile]: current };
  const target = structuredClone(stored[next] ?? current);
  if (!stored[next] && next !== "personal") {
    target.dhikr.mode = "random";
    target.dhikr.minutes = next === "work" ? 20 : 10;
    target.dhikr.layout = next === "work" ? "minimal" : "standard";
    target.ayah.layout = next === "study" ? "detailed" : "minimal";
    target.ayah.minutes = next === "study" ? 30 : 120;
  }
  delete stored[next];
  return {
    ...target,
    design: { ...personalization, ...target.design },
    extras: s.extras,
    ready: s.ready,
    ar: s.ar,
    running: s.running,
    profile: next,
    profiles: stored,
  };
}
export async function read(): Promise<Settings> {
  const prefs = (await api.storage.local.get("prefs")).prefs as
    Settings | undefined;
  if (prefs)
    for (const kind of types)
      Object.assign(prefs[kind], {
        scale: prefs[kind].scale ?? 100,
        corner: prefs[kind].corner ?? "bottom-right",
      });
  if (prefs && !prefs.ayah.selection) {
    // In 0.4, positions 0 and 1 represented 94:5 and 94:6. Personal entries followed three defaults.
    const legacy = (prefs.ayah as { verse?: number }).verse;
    prefs.ayah.selection =
      legacy === 0 ? [6094] : legacy === 1 ? [6095] : [6094, 6095];
    prefs.ayah.daily = true;
    prefs.dhikr.selected = prefs.dhikr.selected.map((i) =>
      i < 3 ? i : i + texts.dhikr.length - 3,
    );
  }
  if (prefs && !prefs.behavior) {
    for (const k of types) {
      if (prefs[k].fill === theme.fill) prefs[k].fill = defaults[k].fill;
      if (prefs[k].stripe === theme.stripe)
        prefs[k].stripe = defaults[k].stripe;
    }
  }
  return prefs
    ? upgrade({
        ...prefs,
        behavior: { ...defaults.behavior, ...prefs.behavior },
      })
    : defaults;
}
export function phrases(s: Settings) {
  return [...texts.dhikr, ...s.dhikr.custom.map((x) => [x, ""])];
}
export function ink(color: string) {
  const [r, g, b] = color
    .slice(1)
    .match(/../g)!
    .map((x) => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? "#101612" : "#fff";
}

export interface FloatingReminder {
  counted?: boolean;
  kind: Kind;
  title: string;
  sub: string;
  expires: number;
  duration: number;
  priority: number;
  remaining: number;
  stale: number;
}

export function watchTextSize(update: (size: number) => void) {
  let changed = false;
  function listener(
    changes: Record<string, chrome.storage.StorageChange>,
    area: string,
  ) {
    if (area === "local" && changes.textSize) {
      changed = true;
      update(Number(changes.textSize.newValue) || 36);
    }
  }
  api.storage.onChanged.addListener(listener);
  api.storage.local.get("textSize").then(({ textSize }) => {
    if (!changed) update(Number(textSize) || 36);
  });
  return () => api.storage.onChanged.removeListener(listener);
}

export function cardPosition(
  x: number,
  y: number,
  w: number,
  h: number,
  width: number,
  height: number,
  corner: string,
  distance = 16,
) {
  function axis(point: number, length: number, limit: number, before: boolean) {
    const low = point - length - distance,
      high = point + distance;
    const position = before
      ? low >= 4
        ? low
        : high
      : high + length <= limit - 4
        ? high
        : low;
    return Math.max(4, Math.min(position, limit - length - 4));
  }
  return {
    left: axis(x, w, width, corner.endsWith("left")),
    top: axis(y, h, height, corner.startsWith("top")),
  };
}
const reminderPalette = {
  dhikr: ["#363255", "#f8e3e6", "#c6b6ff", "#8a4056"],
  salah: ["#49311f", "#fff0d7", "#ffc381", "#914009"],
  ayah: ["#1b3954", "#e5f2ff", "#9ecfff", "#174e89"],
};
export function reminderColors(
  theme: Settings[Kind],
  dark: boolean,
  clay: boolean,
) {
  const kind =
    "alerts" in theme ? "salah" : "selection" in theme ? "ayah" : "dhikr";
  const palette = reminderPalette[kind];
  const index = dark ? 0 : 1;
  const autoFill = theme.fill === base[kind].fill && (dark || clay);
  const fill = autoFill ? palette[index] : theme.fill;
  const edge = autoFill
    ? palette[index + 2]
    : ink(fill) === "#fff"
      ? "#faf2d7"
      : "#342e28";
  const stripe =
    theme.stripe === base[kind].stripe && (dark || clay) ? edge : theme.stripe;
  return { fill, edge, stripe };
}
export function cardStyle(
  theme: typeof base.dhikr | typeof base.ayah | typeof base.salah,
  dark: boolean,
  clay = false,
) {
  const minimal = theme.layout === "minimal";
  const ratio = theme.scale / 100;
  const pad = ratio * (minimal ? 0.6 : 1);
  const frame =
    theme.frame === "auto"
      ? dark
        ? "arch"
        : clay
          ? "page"
          : "bubble"
      : theme.frame;
  const { fill, edge } = reminderColors(theme, dark, clay);

  return {
    fontSize: "calc(" + 14 * ratio + "px * var(--scale,1))",
    background:
      "color-mix(in srgb, " + fill + " " + theme.opacity + "%, transparent)",
    color: ink(fill),
    textShadow:
      theme.opacity < 85
        ? "0 1px 3px " + (ink(fill) === "#fff" ? "#000" : "white")
        : "none",
    padding: 12 * pad + "px " + 18 * pad + "px",
    ...(frame === "arch"
      ? {
          borderRadius: "50% 50% 16px 16px / 32px 32px 16px 16px",
          paddingTop: 28 * pad + "px",
          outline: "1px solid " + edge,
          outlineOffset: "-5px",
        }
      : frame === "page"
        ? { borderRadius: "10px", borderInlineStart: "5px solid " + edge }
        : {
            borderRadius:
              theme.corner === "bottom-left"
                ? "28px 7px 28px 28px"
                : theme.corner === "top-right"
                  ? "28px 28px 28px 7px"
                  : theme.corner === "top-left"
                    ? "28px 28px 7px 28px"
                    : "7px 28px 28px 28px",
          }),
    width: "max-content",
    maxWidth: "min(" + 420 * ratio + "px, 95%)",
    boxSizing: "border-box" as const,
  };
}

export function hostName(value: string) {
  try {
    const raw = value.trim().replace(/^\*\./, "");
    const url = new URL(raw.includes("://") ? raw : "https://" + raw);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.hostname.includes("*")
    )
      return "";
    return url.hostname.replace(/\.$/, "");
  } catch {
    return "";
  }
}
export { excluded } from "./exclusions";
export function readingTime(s: Settings, arabic: string, sub: string) {
  const words = (arabic + " " + (s.ayah.layout === "minimal" ? "" : sub))
    .trim()
    .split(/\s+/).length;
  return s.behavior.autoRead
    ? Math.max(s.ayah.seconds, Math.ceil((words * 60) / s.behavior.wpm))
    : s.ayah.seconds;
}

export function cardTypography(
  design: typeof personalization,
  isArabic: boolean,
  content = false,
) {
  const english =
    design.englishFont === "serif"
      ? "Georgia,serif"
      : design.englishFont === "sans"
        ? "Arial,sans-serif"
        : "system-ui,sans-serif";
  const arabic =
    design.arabicFont === "naskh"
      ? content
        ? "DikrNaskh,Arial"
        : '"Noto Naskh Arabic Variable",Arial'
      : design.arabicFont === "tahoma"
        ? "Tahoma,Arial"
        : "Arial,sans-serif";
  return {
    fontFamily: isArabic ? arabic : english,
    fontSize:
      (isArabic
        ? (1.857 * design.arabicSize) / 100
        : design.englishSize / 100) + "em",
    lineHeight: isArabic ? "1.65" : "1.5",
  };
}
export function layoutLabel(kind: Kind, s: Settings) {
  const t = translate(s.ar, s.extras.language);
  const label = labels[types.indexOf(kind)];
  return (
    t(label[0], label[1]) +
    " · " +
    {
      personal: t("Personal", "شخصي"),
      work: t("Work", "العمل"),
      study: t("Study", "الدراسة"),
    }[s.profile]
  );
}
