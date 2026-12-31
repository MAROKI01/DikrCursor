import type { appearance } from "./model";

export function countdownFrame(style: string) {
  if (style === "trace") return { borderInlineStart: "none", outline: "none" };
  if (style === "ring") return { paddingInline: "40px" };
  return {};
}

// Both the isolated website card and the React preview use this renderer.
export function mountCountdown(
  card: HTMLElement,
  theme: typeof appearance,
  color: string,
  ar: boolean,
  duration: number,
  reduced: boolean,
  expires?: number,
) {
  const { countdown: style, weight: w, placement } = theme;
  const reverse = theme.direction === "auto" ? ar : theme.direction === "rtl";
  const trace = style === "trace",
    ring = style === "ring",
    top = placement === "top";
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "pointer-events:none;direction:ltr;color:" + color + ";";
  let trackNode: HTMLElement | undefined;
  let draw: (fraction: number) => void;
  if (trace) {
    Object.assign(box.style, {
      position: "absolute",
      inset: "0",
      borderRadius: "inherit",
      border: w + "px solid currentColor",
      boxSizing: "border-box",
    });
    const track = box.cloneNode() as HTMLElement;
    track.style.opacity = ".18";

    card.append(track);

    draw = (f) => {
      box.style.maskImage =
        "conic-gradient(from " +
        (top ? 0 : 180) +
        "deg,black " +
        f * 360 +
        "deg,transparent 0deg)";
      if (reverse)
        box.style.maskImage =
          "conic-gradient(from " +
          (top ? 0 : 180) +
          "deg,transparent " +
          (1 - f) * 360 +
          "deg,black 0deg)";
    };
    trackNode = track;
  } else {
    const svg = (tag: string, attrs: Record<string, number | string>) => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [key, value] of Object.entries(attrs))
        el.setAttribute(key, String(value));
      return el;
    };
    const root = svg("svg", {
      viewBox: ring ? "0 0 32 32" : "0 0 200 20",
      fill: "none",
      stroke: "currentColor",
      "stroke-linecap": "round",
      "stroke-width": style === "arches" ? w * 0.68 : w,
    });
    root.style.cssText =
      "display:block;width:100%;height:100%;overflow:visible;" +
      (reverse ? "transform:scaleX(-1)" : "");
    if (ring) {
      Object.assign(box.style, {
        position: "absolute",
        width: "22px",
        height: "22px",
        [reverse ? "left" : "right"]: "10px",
        [top ? "top" : "bottom"]: "10px",
      });
    } else {
      Object.assign(box.style, {
        width: "100%",
        maxWidth: "240px",
        height: style === "line" ? w + "px" : "18px",
        margin: top ? "0 auto 8px" : "8px auto 0",
      });
      if (style === "line") root.setAttribute("preserveAspectRatio", "none");
    }
    const group = svg("g", {});
    if (style === "beads")
      for (let i = 0; i < 17; i++)
        group.append(
          svg("circle", {
            cx: 6 + i * 11.75,
            cy: 10,
            r: 2 + w * 0.5,
            fill: "currentColor",
            stroke: "none",
          }),
        );
    else if (style === "arches")
      for (let i = 0; i < 10; i++)
        group.append(
          svg("path", { d: "M" + (5 + i * 19) + " 16q0 -7 9 -12q9 5 9 12" }),
        );
    else if (ring)
      group.append(
        svg("circle", {
          cx: 16,
          cy: 16,
          r: 12,
          pathLength: 1,
          transform: "rotate(-90 16 16)",
        }),
      );
    else
      group.append(
        svg("path", {
          d: style === "crescent" ? "M6 12Q53 0 100 10T194 8" : "M5 10H195",
          "vector-effect": "non-scaling-stroke",
        }),
      );
    const track = group.cloneNode(true) as SVGElement;
    track.style.opacity = ".18";
    root.append(track, group);
    const moon = svg("path", {
      d: "M3 -9A9 9 0 1 0 9 4Q-3 5 3 -9",
      fill: "currentColor",
      stroke: "none",
    });
    if (style === "crescent") root.append(moon);
    box.append(root);
    draw = (f) => {
      if (ring) group.style.strokeDasharray = f + " 1";
      else {
        group.style.clipPath = "inset(-20% " + (1 - f) * 100 + "% -20% 0)";
        if (style === "crescent") {
          const path = group.firstChild as SVGPathElement;
          const point = path.getPointAtLength(path.getTotalLength() * f);
          moon.setAttribute(
            "transform",
            "translate(" + point.x + " " + point.y + ")",
          );
          moon.style.opacity = f ? "1" : "0";
        }
      }
    };
  }
  if (top && !ring && !trace) card.prepend(box);
  else card.append(box);
  duration = Math.max(1, duration);
  const start = Date.now();
  let frame = 0,
    last = -1;
  function tick() {
    const now = Date.now();
    const remaining = expires
      ? Math.min(1, Math.max(0, (expires - now) / duration))
      : 1 - ((now - start) % duration) / duration;
    const f = reduced ? Math.ceil(remaining * 5) / 5 : remaining;
    if (f !== last) {
      draw(f);
      last = f;
    }
    if (remaining > 0) frame = requestAnimationFrame(tick);
  }
  tick();
  return () => {
    cancelAnimationFrame(frame);
    trackNode?.remove();
    box.remove();
  };
}
