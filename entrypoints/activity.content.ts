import { cursorValue } from "../src/core/cursor";
import type { Settings } from "../src/core/model";
import { excluded } from "../src/core/exclusions";
import { api } from "../src/core/extension-api";
export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  allFrames: true,
  runAt: "document_start",
  main(ctx) {
    const scope = globalThis as typeof globalThis & { dikrActivity?: boolean };
    if (scope.dikrActivity) return;
    scope.dikrActivity = true;
    let sharing = false,
      video = false,
      typing = false,
      timeout = 0;
    let idle = 5;
    function report() {
      api.runtime
        .sendMessage({ type: "activity", sharing, video, typing })
        .catch(() => {});
    }
    function playback() {
      const playing = [...document.querySelectorAll("video")].some(
        (v) => !v.paused && !v.ended && v.getClientRects().length,
      );
      if (video !== playing) {
        video = playing;
        report();
      }
    }
    function input(event: Event) {
      const el = event.composedPath()[0];
      if (
        !(el instanceof HTMLElement) ||
        !(
          el.isContentEditable ||
          el.matches(
            "input:not([type=checkbox],[type=radio],[type=range]),textarea,[role=textbox]",
          )
        )
      )
        return;
      if (!typing) {
        typing = true;
        report();
      }
      clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        typing = false;
        report();
      }, idle * 1000);
    }
    function stop() {
      video = false;
      typing = false;
      clearTimeout(timeout);
      report();
    }
    const topOrigin =
      location.ancestorOrigins?.[location.ancestorOrigins.length - 1];
    const topHost = topOrigin?.startsWith("http")
      ? new URL(topOrigin).hostname
      : location.hostname;
    let prefs: Settings | undefined;
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const pointerSheet = new CSSStyleSheet();
    const marker = "data-dikr-pointer";
    let target: Element | undefined,
      signature = "",
      pressed = false;
    // A button can enter a loading state while the mouse stays still.
    const stateChanges = new MutationObserver(() => {
      if (target) updatePointer(target);
    });
    function clearTarget() {
      stateChanges.disconnect();
      target?.removeAttribute(marker);
      target = undefined;
    }
    function removePointer() {
      clearTarget();
      signature = "";
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (sheet) => sheet !== pointerSheet,
      );
    }
    function updatePointer(el: Element | null) {
      if (!signature) return;
      clearTarget();
      if (
        !el ||
        el.closest(
          "textarea, input:not([type=button],[type=submit],[type=checkbox],[type=radio]), [contenteditable]:not([contenteditable=false]),iframe,canvas,video",
        )
      )
        return;
      if (
        el.closest(':disabled,[aria-disabled="true"]') &&
        !el.closest('[aria-busy="true"]')
      )
        return;
      const native = getComputedStyle(el).cursor;
      if (!["auto", "default", "pointer", "wait", "progress"].includes(native))
        return;
      const busy =
        document.readyState !== "complete" ||
        native === "wait" ||
        native === "progress" ||
        el.closest('[aria-busy="true"],[role=progressbar]');
      const link =
        native === "pointer" ||
        el.closest(
          "button,a[href],summary,select,label,[role=button],[role=link],input",
        );
      target = el;
      for (let node: Element | null = el; node; node = node.parentElement) {
        stateChanges.observe(node, {
          attributes: true,
          attributeFilter: [
            "aria-busy",
            "role",
            "class",
            "disabled",
            "aria-disabled",
          ],
        });
      }
      el.setAttribute(
        marker,
        busy ? "busy" : pressed ? "press" : link ? "hover" : "idle",
      );
    }
    function applyPointer() {
      if (
        !prefs?.design?.cursor ||
        !prefs.ready ||
        !prefs.running ||
        prefs.behavior?.dnd ||
        [location.hostname, topHost].some((host) =>
          excluded(host, prefs!.behavior?.excluded ?? []),
        )
      ) {
        if (signature) removePointer();
        return;
      }
      const mode = prefs.design.mode;
      const tone =
        mode === "clay"
          ? 2
          : mode === "dark" || (mode === "system" && scheme.matches)
            ? 1
            : 0;
      const id = prefs.design.cursor + "-" + tone;
      if (signature === id) return;
      signature = id;
      pointerSheet.replaceSync(
        (["idle", "hover", "press", "busy"] as const)
          .map(
            (state) =>
              "html [" +
              marker +
              "=" +
              state +
              "],html[" +
              marker +
              "=" +
              state +
              "]{cursor:" +
              cursorValue(prefs!.design.cursor, tone, state) +
              "!important}",
          )
          .join(""),
      );
      if (!document.adoptedStyleSheets.includes(pointerSheet))
        document.adoptedStyleSheets.push(pointerSheet);
      updatePointer(document.querySelector(":hover:not(:has(:hover))"));
    }
    const trackPointer = (e: PointerEvent) => {
      if (e.target instanceof Element && e.pointerType !== "touch")
        updatePointer(e.target);
    };
    ctx.addEventListener(document, "pointerover", trackPointer, {
      capture: true,
    });
    ctx.addEventListener(
      document,
      "pointerdown",
      (e) => {
        pressed = true;
        trackPointer(e);
      },
      { capture: true },
    );
    ctx.addEventListener(
      document,
      "pointerup",
      (e) => {
        pressed = false;
        trackPointer(e);
      },
      { capture: true },
    );
    ctx.addEventListener(document, "pointercancel", () => {
      pressed = false;
      clearTarget();
    });
    ctx.addEventListener(document, "readystatechange", () => {
      if (target) updatePointer(target);
    });
    function leave() {
      pressed = false;
      clearTarget();
    }
    ctx.addEventListener(document, "pointerleave", leave);
    ctx.addEventListener(window, "blur", leave);
    ctx.addEventListener(window, "focus", () => {
      if (signature)
        updatePointer(document.querySelector(":hover:not(:has(:hover))"));
    });
    scheme.addEventListener("change", applyPointer);
    ctx.onInvalidated(() => {
      scheme.removeEventListener("change", applyPointer);
      removePointer();
    });
    function configure(value: unknown) {
      prefs = value as Settings | undefined;
      idle = prefs?.behavior?.idle ?? 5;
      applyPointer();
    }
    api.storage.local.get("prefs").then((result) => configure(result.prefs));
    api.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.prefs) configure(changes.prefs.newValue);
    });

    ctx.addEventListener(document, "input", input, { capture: true });
    ctx.addEventListener(document, "beforeinput", input, { capture: true });
    for (const event of [
      "playing",
      "play",
      "pause",
      "ended",
      "emptied",
      "loadedmetadata",
    ] as const)
      ctx.addEventListener(document, event, playback, { capture: true });
    ctx.addEventListener(document, "visibilitychange", () =>
      document.hidden ? stop() : playback(),
    );
    ctx.addEventListener(window, "pagehide", () => {
      sharing = false;
      stop();
    });
    ctx.addEventListener(window, "pageshow", playback);
    const start = () => {
      sharing = true;
      report();
    };
    const end = () => {
      sharing = false;
      report();
    };
    document.addEventListener("dikr-sharing-start", start);
    document.addEventListener("dikr-sharing-stop", end);
    const timer = setInterval(() => {
      if (!document.hidden && (video || document.querySelector("video")))
        playback();
    }, 1200);
    ctx.onInvalidated(() => {
      clearTimeout(timeout);
      clearInterval(timer);
      document.removeEventListener("dikr-sharing-start", start);
      document.removeEventListener("dikr-sharing-stop", end);
    });
    playback();
  },
});
