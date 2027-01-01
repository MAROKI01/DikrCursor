import {
  countdownStyles,
  profiles,
  upgrade,
  defaults,
  hostName,
  types,
  type Settings,
} from "./model";
import texts from "../data/texts.json";
import { CalculationMethod } from "adhan";

function ensure(condition: unknown): asserts condition {
  if (!condition) throw Error("Invalid WaInQall backup");
}
function shape(value: unknown, example: unknown) {
  if (Array.isArray(example)) {
    ensure(Array.isArray(value));
    return;
  }
  if (example && typeof example === "object") {
    ensure(value && typeof value === "object");
    for (const [key, child] of Object.entries(example))
      shape((value as Record<string, unknown>)[key], child);
  } else ensure(typeof value === typeof example);
}
function validSelection(ids: number[], limit: number) {
  return (
    ids.length > 0 &&
    new Set(ids).size === ids.length &&
    ids.every((i) => Number.isInteger(i) && i >= 0 && i < limit)
  );
}
export function parseBackup(json: string) {
  const file = JSON.parse(json);
  ensure(file.format === "WaInQall/1" || file.format === "DikrCursor/1");
  const s: Settings = upgrade(file.prefs);
  shape(s, defaults);
  ensure(
    ["en", "ar", "fr", "id"].includes(s.extras.language) &&
      Number.isInteger(s.extras.goal) &&
      s.extras.goal >= 1 &&
      s.extras.goal <= 9999,
  );
  ensure(profiles.includes(s.profile) && !Array.isArray(s.profiles));
  for (const [key, value] of Object.entries(s.profiles)) {
    ensure(
      profiles.some((name) => key === name) &&
        key !== s.profile &&
        value &&
        !("profiles" in value),
    );
    parseBackup(
      JSON.stringify({
        ...file,
        prefs: { ...value, profile: key, profiles: {} },
      }),
    );
  }
  const design = s.design;
  ensure(
    [0, 1, 2, 3].includes(design.cursor) &&
      ["system", "light", "dark", "clay"].includes(design.mode) &&
      ["system", "full", "reduced", "none"].includes(design.motion),
  );
  ensure(
    ["naskh", "tahoma", "arial"].includes(design.arabicFont) &&
      ["system", "serif", "sans"].includes(design.englishFont),
  );
  ensure(
    [design.arabicSize, design.englishSize].every((n) => n >= 75 && n <= 150),
  );
  ensure(
    s.ready &&
      Number.isInteger(file.textSize) &&
      file.textSize >= 24 &&
      file.textSize <= 52,
  );
  const { dhikr: d, ayah: a, salah: p, behavior: b } = s;
  ensure(
    d.custom.every((x) => typeof x === "string" && x.trim() && x.length <= 120),
  );
  ensure(
    ((!d.enabled && d.selected.length === 0) ||
      validSelection(d.selected, texts.dhikr.length + d.custom.length)) &&
      ((!a.enabled && a.selection.length === 0) ||
        validSelection(a.selection, 6236)),
  );
  ensure(["fixed", "random", "pause", "persistent"].includes(d.mode));
  ensure(
    p.alerts.length === 5 && p.alerts.every((v) => typeof v === "boolean"),
  );
  ensure(
    Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && (!p.enabled || p.zone),
  );
  if (p.zone) new Intl.DateTimeFormat("en", { timeZone: p.zone });
  ensure(
    Object.hasOwn(CalculationMethod, p.method) &&
      typeof CalculationMethod[p.method as keyof typeof CalculationMethod] ===
        "function",
  );
  ensure(
    b.excluded.every((x) => typeof x === "string" && x && hostName(x) === x),
  );
  ensure(b.wpm >= 60 && b.wpm <= 360 && b.idle >= 1 && b.idle <= 300);
  ensure([p.lead * 60, b.gap].every((x) => x >= 0 && x < 86460));
  ensure(
    [a.minutes * 60, d.minutes * 60, d.pauseSeconds].every(
      (x) => x >= 0.1 && x < 86460,
    ),
  );
  for (const k of types) {
    const theme = s[k];
    ensure(
      countdownStyles.includes(theme.countdown) &&
        ["auto", "ltr", "rtl"].includes(theme.direction) &&
        ["top", "bottom"].includes(theme.placement) &&
        Number.isInteger(theme.weight) &&
        theme.weight >= 2 &&
        theme.weight <= 7,
    );
    ensure(
      ["auto", "bubble", "arch", "page"].includes(theme.frame) &&
        ["minimal", "standard", "detailed"].includes(theme.layout) &&
        theme.distance >= 4 &&
        theme.distance <= 80 &&
        theme.opacity >= 40 &&
        theme.opacity <= 100,
    );
    ensure([theme.fill, theme.stripe].every((x) => /^#[0-9a-f]{6}$/i.test(x)));
    ensure(
      theme.scale >= 70 &&
        theme.scale <= 150 &&
        theme.seconds >= 1 &&
        theme.seconds < 86460,
    );
    ensure(
      ["bottom-left", "bottom-right", "top-right", "top-left"].includes(
        theme.corner,
      ),
    );
  }
  return { prefs: s, textSize: file.textSize as number };
}
export function download(prefs: Settings, textSize: number) {
  const file = new Blob(
    [JSON.stringify({ format: "WaInQall/1", prefs, textSize })],
    { type: "application/json" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "WaInQall-settings.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
