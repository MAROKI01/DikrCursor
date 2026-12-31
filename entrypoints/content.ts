import { cursorValue } from "../src/core/cursor";
import { excluded } from "../src/core/model";
import { api } from "../src/core/extension-api";
import { cardTypography, layoutLabel, upgrade } from "../src/core/model";
import { cardPosition, cardStyle, reminderColors } from "../src/core/model";
import arabicFont from "@fontsource-variable/noto-naskh-arabic/files/noto-naskh-arabic-arabic-wght-normal.woff2?inline";
import {
  watchTextSize,
  read,
  ink,
  type Settings,
  type FloatingReminder,
} from "../src/core/model";
export default defineContentScript({
  matches: ["https://*/*", "http://*/*"],
  main(ctx) {
    const scope = globalThis as typeof globalThis & { dikrLoaded?: boolean };
    if (scope.dikrLoaded) return;
    scope.dikrLoaded = true;
    const host = document.createElement("div");
    host.style.cssText =
      "all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important";
    const face = new FontFace("DikrNaskh", "url(" + arabicFont + ")");
    document.fonts.add(face);
    ctx.onInvalidated(() => document.fonts.delete(face));
    const shadow = host.attachShadow({ mode: "closed" });
    const card = document.createElement("div");
    shadow.append(card);

    ctx.onInvalidated(
      watchTextSize((size) => {
        host.style.setProperty("--scale", String(size / 36));
        if (active) position();
      }),
    );
    let prefs: Settings;
    let x = -1,
      y = -1,
      pause = 0,
      until = 0;
    let active: FloatingReminder | undefined;
    let still = false;
    function send(type: string) {
      api.runtime.sendMessage({ type }).catch(() => {});
    }
    function sync() {
      send("sync");
    }
    let stopObserving = () => {};
    function hide() {
      stopObserving();
      active = undefined;
      host.remove();
      clearTimeout(until);
    }
    function visible() {
      return !!prefs && !document.hidden && document.hasFocus();
    }
    function position() {
      if (!active) return;
      const pos = cardPosition(
        x,
        y,
        card.offsetWidth,
        card.offsetHeight,
        innerWidth,
        innerHeight,
        prefs[active.kind].corner ?? "bottom-right",
        prefs[active.kind].distance,
      );
      card.style.left = pos.left + "px";
      card.style.top = pos.top + "px";
    }

    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const pointerSheet = new CSSStyleSheet();
    function removePointer() {
      if (!document.adoptedStyleSheets.includes(pointerSheet)) return;
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (sheet) => sheet !== pointerSheet,
      );
    }
    function applyPointer() {
      removePointer();
      if (
        !prefs?.design.cursor ||
        !prefs.ready ||
        !prefs.running ||
        prefs.behavior.dnd ||
        excluded(location.hostname, prefs.behavior.excluded)
      )
        return;
      const mode = prefs.design.mode;
      const value = cursorValue(
        prefs.design.cursor,
        mode === "clay"
          ? 2
          : mode === "dark" || (mode === "system" && scheme.matches)
            ? 1
            : 0,
      );
      pointerSheet.replaceSync(
        ":where(html,body){cursor:" +
          value +
          "} :where(a[href],button,[role=button],summary){cursor:pointer} :where(input,textarea,select,[contenteditable],video,canvas,iframe){cursor:auto}",
      );
      document.adoptedStyleSheets.push(pointerSheet);
    }
    ctx.onInvalidated(removePointer);
    function redraw() {
      applyPointer();
      if (active) {
        const item = active;
        hide();
        render(item);
      }
    }
    scheme.addEventListener("change", redraw);
    reduced.addEventListener("change", redraw);
    ctx.onInvalidated(() => {
      scheme.removeEventListener("change", redraw);
      reduced.removeEventListener("change", redraw);
    });
    function render(item?: FloatingReminder) {
      if (
        !item ||
        !visible() ||
        !prefs.running ||
        prefs.behavior?.dnd ||
        !prefs[item.kind].enabled
      ) {
        hide();
        return;
      }
      const { kind, title, sub, expires, duration } = item;
      if (expires && expires <= Date.now()) {
        hide();
        sync();
        return;
      }
      if (
        active &&
        active.kind === kind &&
        active.title === title &&
        active.expires === expires
      )
        return;
      hide();
      active = item;
      const theme = prefs[kind];
      if (x < 0) {
        x = innerWidth / 2;
        y = innerHeight / 2;
      }
      card.style.cssText =
        "position:absolute;text-align:center;padding:12px 18px;border-radius:17px;box-shadow:0 6px 25px #001c1833;max-width:min(420px,80vw);overflow-wrap:anywhere;width:max-content;font:calc(14px * var(--scale,1))/1.5 system-ui;background:" +
        theme.fill +
        ";color:" +
        ink(theme.fill);
      card.dir = prefs.ar ? "rtl" : "ltr";
      const design = prefs.design;
      const dark =
        design.mode === "dark" || (design.mode === "system" && scheme.matches);
      const motion =
        design.motion === "system"
          ? reduced.matches
            ? "reduced"
            : "full"
          : design.motion;
      Object.assign(card.style, cardStyle(theme, dark, design.mode === "clay"));
      if (motion === "full")
        card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      const main = document.createElement("div");
      main.dir = "auto";
      Object.assign(main.style, cardTypography(design, true, true));
      main.textContent = title;
      const viewport = document.createElement("div");
      viewport.style.cssText = "max-height:min(42vh,360px);overflow:hidden";
      const body = document.createElement("div");
      body.append(main);
      if (theme.layout !== "minimal" && sub) {
        const detail = document.createElement("div");
        detail.dir = "auto";
        detail.textContent = sub;
        Object.assign(detail.style, cardTypography(design, false, true));
        body.append(detail);
      }
      viewport.append(body);
      card.replaceChildren(viewport);
      if (theme.layout === "detailed") {
        const heading = document.createElement("b");
        heading.textContent = layoutLabel(kind, prefs);
        heading.style.cssText =
          "display:block;font-size:.88em;margin-bottom:6px;font-weight:650";
        card.prepend(heading);
      }
      document.documentElement.append(host);
      {
        function scrollText() {
          body.getAnimations().forEach((animation) => animation.cancel());
          const distance = body.offsetHeight - viewport.clientHeight;
          if (distance > 0)
            body.animate(
              [
                { transform: "translateY(0)", offset: 0.08 },
                { transform: "translateY(-" + distance + "px)", offset: 0.92 },
              ],
              {
                duration: duration || 12000,
                iterations: expires ? 1 : Infinity,
                easing:
                  motion === "full"
                    ? "linear"
                    : "steps(" +
                      Math.ceil(
                        distance / Math.max(1, viewport.clientHeight * 0.75),
                      ) +
                      ",end)",
                delay: expires ? expires - Date.now() - duration : 0,
                fill: "forwards",
              },
            );
        }
        const observer = new ResizeObserver(() => {
          scrollText();
          position();
        });
        observer.observe(body);
        observer.observe(viewport);
        stopObserving = () => observer.disconnect();
        if (!expires) return;
        if (theme.progress && theme.layout !== "minimal" && motion !== "none") {
          const bar = document.createElement("div");
          bar.style.cssText =
            "height:4px;border-radius:5px;margin-top:10px;transform-origin:" +
            (prefs.ar ? "right" : "left") +
            ";background:" +
            reminderColors(theme, dark, design.mode === "clay").stripe;
          card.append(bar);
          bar.animate(
            [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
            {
              duration,
              easing: motion === "reduced" ? "steps(5,end)" : "linear",
              delay: expires - Date.now() - duration,
              fill: "forwards",
            },
          );
        }
        until = window.setTimeout(
          () => {
            hide();
            sync();
          },
          Math.max(0, expires - Date.now()),
        );
      }
      position();
    }
    api.runtime.onMessage.addListener(({ type, card }, sender, reply) => {
      if (type === "probe")
        reply({ visible: visible(), fullscreen: !!document.fullscreenElement });
      if (type === "render") {
        render(card);
        reply(true);
      }
    });
    function suspend() {
      hide();
      clearTimeout(pause);
    }
    ctx.addEventListener(document, "pointermove", (event) => {
      const entering = x < 0;
      x = event.clientX;
      y = event.clientY;
      if (entering) sync();
      if (
        prefs?.dhikr.mode === "pause" &&
        prefs.dhikr.enabled &&
        prefs.running
      ) {
        if (still || active?.kind === "dhikr") {
          still = false;
          send("move");
        }
        clearTimeout(pause);
        pause = window.setTimeout(
          () => {
            still = true;
            send("pause");
          },
          (prefs.dhikr.pauseSeconds ?? 0.8) * 1000,
        );
      }
      if (active) position();
    });
    ctx.addEventListener(document, "pointerleave", () => {
      x = -1;
      suspend();
    });
    ctx.addEventListener(document, "visibilitychange", () => {
      if (document.hidden) suspend();
      else sync();
    });
    ctx.addEventListener(document, "fullscreenchange", sync);
    ctx.addEventListener(window, "resize", position);
    ctx.addEventListener(window, "blur", suspend);
    ctx.addEventListener(window, "focus", sync);
    ctx.addEventListener(window, "pageshow", sync);
    api.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.prefs) {
        prefs = upgrade(changes.prefs.newValue as Settings);
        suspend();
        applyPointer();
        sync();
      }
    });
    ctx.onInvalidated(suspend);
    read().then((s) => {
      prefs = s;
      applyPointer();
      sync();
    });
  },
});
