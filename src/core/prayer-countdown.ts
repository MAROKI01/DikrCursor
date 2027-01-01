export function prayerCountdown(time: number, now: number, arabic: boolean) {
  const minutes = Math.ceil((time - now) / 60000);
  if (minutes <= 0) return "";
  if (!arabic) return minutes === 1 ? "1 minute left" : `${minutes} minutes left`;
  if (minutes === 1) return "بقيت دقيقة";
  if (minutes === 2) return "بقيت دقيقتان";
  return minutes <= 10 ? `بقيت ${minutes} دقائق` : `بقيت ${minutes} دقيقة`;
}
