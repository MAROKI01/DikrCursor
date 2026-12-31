import dict from "../data/locale.json";
export function translate(ar: boolean, language: string) {
  return (key: string, arabic: string) =>
    ar
      ? arabic
      : language === "fr" || language === "id"
        ? ((dict as Record<string, string[]>)[key]?.[
            language === "fr" ? 0 : 1
          ] ?? key)
        : key;
}
