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
    api.storage.local
      .get("prefs")
      .then(
        ({ prefs }) =>
          (idle =
            (prefs as { behavior?: { idle: number } })?.behavior?.idle ?? 5),
      );
    api.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.prefs)
        idle =
          (changes.prefs.newValue as { behavior?: { idle: number } })?.behavior
            ?.idle ?? 5;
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
