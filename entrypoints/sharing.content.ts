// Only track the lifetime of page-initiated display sharing. Never request a capture.
export default defineContentScript({
  matches: ["https://*/*", "http://*/*"],
  world: "MAIN",
  runAt: "document_start",
  allFrames: true,
  main() {
    const media = navigator.mediaDevices;
    if (!media?.getDisplayMedia) return;
    const original = media.getDisplayMedia;
    const tracks = new Set<MediaStreamTrack>();
    let check = 0;
    function report() {
      for (const track of tracks)
        if (track.readyState === "ended") tracks.delete(track);
      document.dispatchEvent(
        new Event(tracks.size ? "dikr-sharing-start" : "dikr-sharing-stop"),
      );
      if (!tracks.size) {
        clearInterval(check);
        check = 0;
      }
    }
    media.getDisplayMedia = function (...args) {
      const result = original.apply(this, args);
      result.then(
        (stream) => {
          for (const track of stream.getVideoTracks()) tracks.add(track);
          if (!check)
            check = window.setInterval(() => {
              if ([...tracks].some((t) => t.readyState === "ended")) report();
            }, 1000);
          report();
        },
        () => {},
      );
      return result;
    };
  },
});
