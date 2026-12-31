import { verses, reference, dailyIndex } from "./quran";
import {
  readingTime,
  phrases,
  type FloatingReminder as Card,
  type Settings,
} from "./model";

export interface Queue {
  active?: Card;
  waiting: Card[];
  previous: number;
  versePosition?: number;
  gapUntil: number;
  frozen: number;
}
export function emptyQueue(): Queue {
  return { waiting: [], previous: -1, gapUntil: 0, frozen: 0 };
}

export function enqueue(
  q: Queue,
  s: Settings,
  kind: Card["kind"],
  prayer?: { title: string; sub: string; time: number; upcoming: boolean },
) {
  const priority = prayer ? (prayer.upcoming ? 3 : 4) : kind === "ayah" ? 2 : 1;
  const pending = q.waiting.find((item) => item.kind === kind);
  if (pending && pending.priority >= priority) return;
  if (pending) q.waiting = q.waiting.filter((item) => item !== pending);
  let title = "",
    sub = "",
    stale = 0;
  let remaining = s[kind].seconds * 1000;
  if (prayer) {
    title = prayer.title;
    sub = prayer.sub;
    stale = prayer.time + (prayer.upcoming ? 0 : 90000);
  } else if (kind === "ayah") {
    const pool = s.ayah.selection;
    const position = (q.versePosition ?? 0) % pool.length;
    const [arabic, english, ref] =
      verses[s.ayah.daily ? dailyIndex(pool) : pool[position]];
    q.versePosition = position + 1;
    title = arabic;
    sub = [
      s.ayah.translation ? english : "",
      s.ayah.reference ? reference(ref, s.ar) : "",
    ]
      .filter(Boolean)
      .join(" · ");
  } else {
    const choices = s.dhikr.selected.filter(
      (i) => s.dhikr.selected.length === 1 || i !== q.previous,
    );
    q.previous = choices[Math.floor(Math.random() * choices.length)];
    const phrase = phrases(s)[q.previous];
    title = phrase[0];
    sub = s.dhikr.translation ? phrase[1] : "";
    if (["persistent", "pause"].includes(s.dhikr.mode)) remaining = 0;
  }
  if (kind === "ayah") remaining = readingTime(s, title, sub) * 1000;
  q.waiting.push({
    kind,
    priority,
    title,
    sub,
    stale,
    remaining,
    duration: remaining,
    expires: 0,
  });
}

export function advance(
  q: Queue,
  s: Settings,
  now: number,
  visible: boolean,
  blocked: boolean,
) {
  if (blocked) {
    if (!q.frozen) q.frozen = now;
    return;
  }
  if (q.frozen) {
    if (q.active?.expires) q.active.expires += now - q.frozen;
    if (q.gapUntil > q.frozen) q.gapUntil += now - q.frozen;
    q.frozen = 0;
  }
  q.waiting = q.waiting.filter((item) => !item.stale || item.stale > now);
  const current = q.active;
  if (current?.expires && current.expires <= now) {
    q.gapUntil = current.expires + s.behavior.gap * 1000;
    delete q.active;
  } else if (current?.stale && current.stale <= now) delete q.active;
  if (!visible) return;
  if (
    !q.active &&
    !q.waiting.length &&
    s.dhikr.enabled &&
    s.dhikr.mode === "persistent"
  )
    enqueue(q, s, "dhikr");
  q.waiting.sort((a, b) => b.priority - a.priority);
  const first = q.waiting[0];
  if (!first) return;
  if (q.active) {
    const prior = q.active;
    const urgent = first.kind === "salah" && s.behavior.interrupt;
    if (first.priority <= prior.priority || (!urgent && prior.expires)) return;
    if (s.behavior.resume && prior.kind !== "salah") {
      prior.remaining = prior.expires ? prior.expires - now : 0;
      q.waiting = q.waiting.filter((item) => item.kind !== prior.kind);
      q.waiting.push(prior);
    }
  } else if (
    now < q.gapUntil &&
    !(first.kind === "salah" && s.behavior.interrupt)
  )
    return;
  q.waiting.shift();
  q.active = first;
  q.gapUntil = 0;
  first.expires = first.remaining ? now + first.remaining : 0;
}
