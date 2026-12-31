import { Scene, Icon } from "../src/ui/scenery";
import { Brand } from "../src/ui/Brand";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Practice, words } from "../src/ui/practice";
import "../src/styles/style.css";
import "../src/styles/visual.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-naskh-arabic";
function Mobile() {
  const [expanded, expand] = useState(false);
  const [prefs, set] = useState(() => ({
    goal: 33,
    journal: true,
    counter: true,
    dark: matchMedia("(prefers-color-scheme:dark)").matches,
    language: navigator.language
      .split("-")[0]
      .replace(/^(?!ar$|fr$|id$).*/, "en"),
    ...JSON.parse(localStorage.getItem("prefs") || "{}"),
  }));
  const t = words(prefs.language);
  function update(change: object) {
    const next = { ...prefs, ...change };
    localStorage.setItem("prefs", JSON.stringify(next));
    set(next);
  }
  document.documentElement.dataset.theme =
    prefs.theme ?? (prefs.dark ? "dark" : "light");
  document.documentElement.lang = prefs.language;
  document.documentElement.dir = prefs.language === "ar" ? "rtl" : "ltr";
  const theme = document.documentElement.dataset.theme;
  const settings = t("Settings", "الإعدادات", "Réglages", "Pengaturan");
  React.useLayoutEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        getComputedStyle(document.documentElement)
          .getPropertyValue("--hero")
          .trim(),
      );
  }, [theme]);
  return (
    <main className="companion" style={{ minHeight: "100dvh" }}>
      <header>
        <Scene tone={theme === "dark" ? 1 : theme === "clay" ? 2 : 0} cover />
        <div className="mobileHead">
          <div className="row">
            <b className="popupBrand">
              <Brand />
              DikrCursor
            </b>
            <button
              aria-label={settings}
              aria-expanded={expanded}
              aria-controls="preferences"
              onClick={() => expand(!expanded)}
            >
              <Icon name="General" />
            </button>
          </div>
          <h1>
            {t("Daily tools", "أدوات يومية", "Outils du jour", "Alat harian")}
          </h1>
        </div>
      </header>
      <section>
        <article hidden={!expanded} id="preferences">
          <label className="row">
            {t("Language", "اللغة", "Langue", "Bahasa")}
            <select
              value={prefs.language}
              onChange={(e) => update({ language: e.target.value })}
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </label>
          <label className="row">
            {t("Theme", "السمة", "Thème", "Tema")}
            <select
              value={prefs.theme ?? (prefs.dark ? "dark" : "light")}
              onChange={(e) => update({ theme: e.target.value })}
            >
              <option value="light">Mint Valley</option>
              <option value="dark">Midnight Gold</option>
              <option value="clay">Atlas Clay</option>
            </select>
          </label>
        </article>
        <div className="general practice">
          <Practice prefs={prefs} update={update} />
        </div>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Mobile />);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
