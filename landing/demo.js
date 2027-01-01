import {
  cardPosition,
  cardStyle,
  cardTypography,
  defaults,
  reminderColors,
} from "../src/core/model";
import { mountCountdown, countdownFrame } from "../src/core/countdown";

const arabic = document.documentElement.lang === "ar";
const pick = (en, ar) => (arabic ? ar : en);
const examples = {
  dhikr: [
    ["سُبْحَانَ اللَّهِ", pick("Glory be to Allah", "")],
    ["الْحَمْدُ لِلَّهِ", pick("All praise is due to Allah", "")],
    ["اللَّهُ أَكْبَرُ", pick("Allah is the Greatest", "")],
  ],
  salah: [
    [
      pick("Fajr", "الفجر") + " · 05:12",
      pick("Sample prayer time", "وقت توضيحي للصلاة"),
    ],
    [
      pick("Dhuhr", "الظهر") + " · 12:36",
      pick("Sample prayer time", "وقت توضيحي للصلاة"),
    ],
    [
      pick("Maghrib", "المغرب") + " · 18:42",
      pick("Sample prayer time", "وقت توضيحي للصلاة"),
    ],
  ],
  ayah: [
    [
      "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
      pick("But lo! with hardship goeth ease · 94:5", "سورة الشرح · 5"),
    ],
    [
      "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
      pick("Lo! with hardship goeth ease · 94:6", "سورة الشرح · 6"),
    ],
  ],
};
const area = document.querySelector("#sandbox"),
  card = area.querySelector(".liveCard"),
  cursor = area.querySelector(".lead");
const buttons = [...document.querySelectorAll("[data-kind]")],
  kinds = buttons.map((b) => b.dataset.kind);
const positions = { dhikr: 0, salah: 0, ayah: 0 };
let kind = "dhikr",
  point,
  visible = false,
  interval,
  dispose;
function place() {
  const w = area.clientWidth,
    h = area.clientHeight;
  const x = point ? point.x * w : Math.max(9, (w - card.offsetWidth) / 2 - 20),
    y = point ? point.y * h : Math.max(9, (h - card.offsetHeight) / 2 - 19);
  const pos = cardPosition(
    x,
    y,
    card.offsetWidth,
    card.offsetHeight,
    w,
    h,
    "bottom-right",
    19,
  );
  Object.assign(card.style, { left: pos.left + "px", top: pos.top + "px" });
  Object.assign(cursor.style, { left: x - 3 + "px", top: y - 3 + "px" });
}
function show(next) {
  kind = next;
  for (const button of buttons)
    button.setAttribute("aria-pressed", button.dataset.kind === kind);
  clearTimeout(interval);
  dispose?.();
  const theme = defaults[kind],
    dark = document.documentElement.dataset.theme === "dark",
    still = document.documentElement.classList.contains("still");
  rotate.disabled = still;
  card.removeAttribute("style");
  Object.assign(
    card.style,
    cardStyle(theme, dark),
    countdownFrame(theme.countdown),
  );
  const [text, note] = examples[kind][positions[kind]];
  card.replaceChildren();
  for (const [str, title] of [
    [text, true],
    [note, false],
  ]) {
    if (!str) continue;
    const div = document.createElement("div");
    div.textContent = str;
    div.dir = "auto";
    Object.assign(
      div.style,
      cardTypography(
        defaults.design,
        title && (kind !== "salah" || arabic),
        true,
      ),
    );
    if (title && kind === "salah" && !arabic)
      div.style.font = "650 22px/1.6 Inter";
    card.append(div);
  }
  if (visible && !still) {
    dispose = mountCountdown(
      card,
      theme,
      reminderColors(theme, dark).stripe,
      arabic,
      6500,
      false,
    );
    card.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 230 },
    );
    if (rotate.checked)
      interval = setTimeout(() => {
        const upcoming = kinds[(kinds.indexOf(kind) + 1) % kinds.length];
        positions[kind] = (positions[kind] + 1) % examples[kind].length;
        show(upcoming);
      }, 6500);
  }
  place();
}
const rotate = document.querySelector("#cycleDemo");
rotate.onchange = () => show(kind);
for (const b of buttons)
  b.onclick = () => {
    rotate.checked = false;
    if (kind === b.dataset.kind)
      positions[kind] = (positions[kind] + 1) % examples[kind].length;
    show(b.dataset.kind);
  };
area.onclick = () => {
  positions[kind] = (positions[kind] + 1) % examples[kind].length;
  show(kind);
};
function follow(ev) {
  const rect = area.getBoundingClientRect();
  point = {
    x: (ev.clientX - rect.left) / rect.width,
    y: (ev.clientY - rect.top) / rect.height,
  };
  place();
}
area.onpointermove = follow;
area.onpointerdown = follow;
area.onpointerleave = (ev) => {
  if (ev.pointerType === "mouse") {
    point = null;
    place();
  }
};
new ResizeObserver(place).observe(area);
new ResizeObserver(place).observe(card);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  show(kind);
}).observe(area);
new MutationObserver(() => show(kind)).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class", "data-theme"],
});
show(kind);

