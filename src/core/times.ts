import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";
import { prayers, type Settings } from "./model";
export function schedule(s: Settings, offset = 0) {
  const { lat, lng, zone, method, hanafi } = s.salah;
  if (!zone) return [];
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
    .format(new Date())
    .split("/")
    .map(Number);
  const day = new Date(parts[2], parts[0] - 1, parts[1] + offset, 12);
  const params = CalculationMethod[method as keyof typeof CalculationMethod]();
  params.madhab = hanafi ? Madhab.Hanafi : Madhab.Shafi;
  const times = new PrayerTimes(new Coordinates(lat, lng), day, params);
  return prayers.map((p) => times[p].getTime());
}
export function clock(s: Settings, time: number) {
  return Number.isFinite(time)
    ? new Intl.DateTimeFormat(s.ar ? "ar" : "en-US", {
        numberingSystem: "latn",
        hour: "numeric",
        minute: "2-digit",
        timeZone: s.salah.zone || undefined,
      }).format(time)
    : "—";
}
