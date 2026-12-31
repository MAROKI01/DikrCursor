const icons: Record<string, string> = {
  play: "M6 4l13 8-13 8Z",
  pause: "M8 5v14m8-14v14",
  dawn: "M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 7V2m-3 3 3-3 3 3",
  dusk: "M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 2v5m-3-3 3 3 3-3",
  afternoon: "M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 3v3M4 6l2 2m12 0 2-2",
  Appearance:
    "M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6 7 0 6-12-4-12ZM7 11h.1M10 7h.1M15 8h.1M17 11h.1",
  Behavior: "M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z",
  Dhikr:
    "M11 17a7 7 0 1 1 2 0m-1 0v3m-2 2 2-3 2 3M7 6l2 2m6 0 2-2M5 11h2m10 0h2M12 3v2",
  Salah:
    "M3 21V10l2-4 2 4v11m2-9c-1-4 4-5 6-8 2 3 7 4 6 8Zm0 9v-7h12v7M2 21h20m-9 0v-3q2-4 4 0v3",
  Ayah: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  General:
    "M12 2l3 2 4 .5 1 4 2 3.5-2 3.5-1 4-4 .5-3 2-3-2-4-.5-1-4L2 12l2-3.5 1-4L9 4ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  "Daily tools": "M3 5h18v16H3zM3 10h18M8 3v4m8-4v4m-8 8 3 3 5-5",
  cursor: "M4 3l16 10-7 1 4 6-4 2-3-7-5 5Z",
  check: "M5 12l5 5L20 7",
  eye: "M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  replay: "M4 10a8 8 0 1 1 2 8M4 4v6h6",
  frame: "M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  moon: "M12 3a9 9 0 1 0 9 10Q11 15 12 3Z",
};
const icon = (k: string) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[k] +
  '"/></svg>';
export function landscape(
  n: number,
  big = false,
  cover = false,
  portrait = false,
) {
  const [bg, sky, far, mid, near, wall, roof, gold] = sceneryColors(n);
  const tower =
    '<path fill="' +
    wall +
    '" d="M-5 0v-78h10V0M-7-81l7-18 7 18Z"/><path stroke="' +
    roof +
    '" stroke-width="3" d="M-8-79H8M-7-59H7M0-74v10M0-99v-6"/>';
  const trees = (x: number, y: number) =>
    Array.from(
      { length: 9 },
      (_, i) =>
        '<path transform="translate(' +
        (x + 12 * i) +
        " " +
        (y + (i % 4) * 3) +
        ") scale(" +
        (0.42 + ((i * 11) % 8) / 10) +
        ')" fill="' +
        (i % 2 ? near : mid) +
        '" d="M0 0Q-15 0-4-46Q0-69 4-46Q15 0 0 0"/>',
    ).join("");
  const foreground = `
${n === 1 ? '<path fill="' + gold + '" d="M742 44a25 25 0 1 0 23 32Q734 80 742 44Z"/>' : '<circle fill="' + gold + '" cx="739" cy="74" r="30"/>'}
<path fill="${far}" d="M512 144Q620 26 718 83T1000 35V144Z"/><path fill="${mid}" d="M516 144Q587 78 692 106T1000 58V144Z"/>
${trees(596, 135)}${trees(914, 124)}
<g transform="translate(${n === 2 ? 809 : 843} 122)">
<g transform="translate(-57 0) scale(.77)">${tower}</g><g transform="translate(56 0)">${tower}</g>
<path fill="${wall}" d="M-52 0v-29H52V0M-33-28v-14h66v14"/>
<path fill="${roof}" d="M-34-42C-40-65-8-68 0-85C8-68 40-65 34-42Z"/>
<path fill="${mid}" d="M0-85Q-15-54-7-42H-29Q-34-60 0-85"/>
<path fill="${gold}" d="M0-97a6 6 0 1 0 6 7Q-1-90 0-97ZM-36-44H36V-40H-36Z"/>
${[-42, -22, 0, 22, 42].map((x) => '<path fill="' + roof + '" transform="translate(' + x + ' 0)" d="M-6 0v-14q0-5 6-9 6 4 6 9V0"/>').join("")}</g>
<path fill="${near}" d="M443 144Q572 99 709 125C808 146 913 78 1000 109V144Z"/>
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<path transform="translate(' + (421 + i * 69) + " " + (17 + ((i * 23) % 61)) + ')" fill="' + gold + '" d="M0-5Q0 0 4 0Q0 0 0 5Q0 0-4 0Q0 0 0-5"/>').join("")}
<path fill="none" stroke="${near}" stroke-width="2" stroke-linecap="round" d="M654 54q6 0 9 5 2-6 8-7m9-9q5 0 7 4 3-5 7-5"/>`;
  if (portrait) {
    const stars = Array.from(
      { length: 36 },
      (_, i) =>
        '<path transform="translate(' +
        ((i * 153 + 22) % 400) +
        " " +
        ((i * 89 + 13) % 701) +
        ") scale(" +
        (i % 3 === 0 ? 1 : 0.5) +
        ')" fill="' +
        gold +
        '" opacity=".58" d="M0-5Q0 0 4 0Q0 0 0 5Q0 0-4 0Q0 0 0-5"/>',
    ).join("");
    return `<svg aria-hidden="true" width="100%" height="100%">
      <defs><linearGradient id="onboardingSky" x2="0" y2="1">
      <stop stop-color="${bg}"/><stop offset=".48" stop-color="${bg}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#onboardingSky)"/>
      <svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="none">
       <path fill="${sky}" opacity=".12" d="M0 0H400V345C315 25 120 212 0 82Z"/>
       <path fill="${sky}" opacity=".08" d="M0 432C122 670 345 440 400 350V800H0Z"/>
       ${stars}
      </svg>
      <svg width="100%" height="100%" viewBox="588 -84 384 228" preserveAspectRatio="xMidYMax meet">
        <path fill="${sky}" d="M530 126C634 -41 749 83 845 0Q924 -64 1000 -42V145H530Z"/>
        ${foreground}
      </svg></svg>`;
  }
  if (cover) {
    // Stretch only the sky. Keep the skyline proportional and anchored to the trailing edge.
    return `<svg aria-hidden="true" width="100%" height="100%">
      <defs>
        <linearGradient id="headerSky" x2="1" y2=".45">
          <stop stop-color="${bg}"/><stop offset=".42" stop-color="${bg}"/>
          <stop offset=".78" stop-color="${mid}"/><stop offset="1" stop-color="${sky}"/>
        </linearGradient>
        <linearGradient id="headerShade">
          <stop stop-color="${bg}" stop-opacity=".16"/><stop offset=".34" stop-color="${bg}" stop-opacity=".65"/>
          <stop offset=".62" stop-color="${bg}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#headerSky)"/>
      <svg width="100%" height="100%" viewBox="0 0 600 220" preserveAspectRatio="none">
        <path fill="${sky}" opacity=".24" d="M0 0H452C283 164 167 -12 0 74Z"/>
        <path fill="${sky}" opacity=".17" d="M0 112C88 206 217 180 310 99S489 53 600 0V220H0Z"/>
        <path fill="${sky}" d="M305 220C374 70 468 142 532 59Q561 16 600 12V220Z"/>
        <path fill="${near}" opacity=".44" d="M0 164Q108 105 241 177T600 139V220H0Z"/>
      </svg>
      <svg width="100%" height="100%" viewBox="423 -62 553 206" preserveAspectRatio="xMaxYMax meet">
        ${foreground}
      </svg>
      <rect width="100%" height="100%" fill="url(#headerShade)"/>
    </svg>`;
  }
  return `<svg aria-hidden="true" viewBox="${big ? "0 0 1000 144" : "588 0 384 144"}" preserveAspectRatio="none"><path fill="${bg}" d="M0 0h1000v144H0Z"/><path fill="${mid}" opacity=".28" d="M0 85Q60 30 185 92T410 144H0ZM310 0Q460 88 558 0Z"/><path fill="${sky}" d="M465 144C610 132 520 24 683 31Q776 35 817 0H1000V144Z"/>
${foreground}</svg>`;
}

function sceneryColors(n: number) {
  return [
    [
      "#064b3c",
      "#87dbb6",
      "#52ad88",
      "#298869",
      "#0a5848",
      "#ffefcb",
      "#13674d",
      "#ffe28a",
    ],
    [
      "#161c39",
      "#686198",
      "#504e81",
      "#343c70",
      "#1c2549",
      "#f4dba6",
      "#252b54",
      "#ffe29b",
    ],
    [
      "#783a25",
      "#ffcd98",
      "#e29564",
      "#c46c46",
      "#88432e",
      "#ffebc6",
      "#9e452b",
      "#ffea9c",
    ],
  ][n];
}
export function Icon({ name }: { name: string }) {
  return (
    <span
      className="glyph"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon(name) }}
    />
  );
}
export function Scene({
  tone,
  portrait = false,
  wide = false,
  cover = false,
}: {
  tone: number;
  portrait?: boolean;
  wide?: boolean;
  cover?: boolean;
}) {
  return (
    <span
      className="scene"
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: landscape(tone, wide, cover, portrait),
      }}
    />
  );
}

export function Illustration({
  kind,
  subjectOnly = false,
}: {
  kind: number;
  subjectOnly?: boolean;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 184" width="100%" height="100%">
      {!subjectOnly && (
        <>
          {" "}
          <path
            fill="currentColor"
            opacity=".09"
            d="M0 138Q57 113 105 142T220 120V184H0Z"
          />
          <circle cx="154" cy="62" r="35" fill="#ffdb80" />
          <path
            fill="#fff"
            opacity=".86"
            d="M12 46q1-11 12-9 12-25 29-6 10-4 17 8 14-3 16 7Z"
          />
          <ellipse
            cx="110"
            cy="156"
            rx="73"
            ry="7"
            opacity=".13"
            fill="currentColor"
          />
        </>
      )}{" "}
      {kind === 0 ? (
        <g transform="rotate(-18 110 88)">
          {Array.from({ length: 22 }, (_, i) => {
            const x = 108 + 54 * Math.sin((i * Math.PI) / 11),
              y = 80 + 48 * Math.cos((i * Math.PI) / 11);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="8.2"
                  fill="var(--bead-shadow,#075940)"
                />
                <circle
                  cx={x - 1}
                  cy={y - 2}
                  r="6.3"
                  fill="var(--bead,#14906a)"
                />
                <circle
                  cx={x - 3}
                  cy={y - 4}
                  r="2.3"
                  fill="var(--bead-light,#90e5b2)"
                />
              </g>
            );
          })}
          <path fill="#da8527" d="M108 132l-15 31q14 8 30 0Z" />
          <path fill="#f9bd42" d="M107 134l-13 29 15 2Z" />
          <circle cx="108" cy="136" r="7" fill="#ffcf56" />
        </g>
      ) : kind === 1 ? (
        <g>
          <path fill="#fefcf1" d="M155 138V46h13v92M43 147V94h131v53Z" />
          <path
            fill="var(--dome,#208465)"
            d="M39 92Q30 66 52 51q17-8 36-30 12 16 35 30 25 15 16 41ZM151 45l11-23 10 23Z"
          />
          <path
            fill="var(--dome-shadow,#116449)"
            d="M88 21Q122 64 105 92H139Q149 64 123 51Z"
          />
          <path
            fill="#9a5728"
            d="M69 148v-22q0-11 19-20 19 9 19 20v22M122 134v-13q7-16 15 0v13M150 134v-13q7-16 15 0v13"
          />
          <path
            stroke="#d79843"
            strokeWidth="5"
            d="M36 94h107m7-46h24M34 149h147"
          />
          <path fill="#d79843" d="M89 4a10 10 0 1 0 9 12Q86 18 89 4Z" />
        </g>
      ) : (
        <g strokeLinejoin="round">
          <path
            stroke="#9a592e"
            strokeWidth="10"
            strokeLinecap="round"
            d="M64 153l103-54M156 153L53 99"
          />
          <path
            fill="#255d98"
            stroke="#134677"
            strokeWidth="6"
            d="M23 109l12-56q38-8 75 17 35-25 75-17l12 56q-53 2-87 22-34-20-87-22Z"
          />
          <path
            fill="#fff9e7"
            stroke="#efd5a6"
            strokeWidth="3"
            d="M110 121Q75 97 33 102l13-61q45-2 64 25 20-27 64-25l13 61q-42-5-77 19ZM110 66v55"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={"translate(0 " + i * 10 + ")"}
              d="M56 60q25 0 41 12m26 0q16-12 41-12"
              fill="none"
              stroke="#d6ba83"
              strokeWidth="3"
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export function SettingsScene({
  tone,
  section,
}: {
  tone: number;
  section: number;
}) {
  const [bg, sky, far, mid, near, wall, , gold] = sceneryColors(tone);
  const ink = tone === 1 ? "#413c70" : bg;
  const paper = "#fff6df";
  const motif = () => {
    switch (section) {
      case 3:
        return (
          <g transform="rotate(-12 110 92)">
            <path
              fill={ink}
              d="M39 101C30 5 193 0 183 89Q180 111 152 105C119 98 156 149 120 157Q52 169 39 101"
            />
            <path
              fill={paper}
              d="M39 93C30 -3 193 -8 183 81Q180 103 152 97C119 90 156 141 120 149Q52 161 39 93"
            />
            {["#cf6658", "#efae38", "#459f86", "#577fc0"].map((fill, i) => (
              <circle
                key={i}
                cx={[63, 84, 116, 150][i]}
                cy={[87, 55, 44, 61][i]}
                r="12"
                fill={fill}
              />
            ))}
            <circle cx="102" cy="117" r="12" fill={ink} />
            <g transform="rotate(45 166 97)">
              <path fill={ink} d="M156 117Q160 -42 176 117Z" />
              <path fill={gold} d="M156 107H176V129H156Z" />
              <path
                fill="#b95042"
                d="M156 129Q140 154 167 164Q164 154 176 144Q180 133 176 129"
              />
            </g>
          </g>
        );
      case 4:
        return (
          <g strokeLinecap="round">
            <circle cx="110" cy="134" r="19" fill={ink} />
            <circle cx="110" cy="35" r="13" fill={gold} />
            <path
              fill={paper}
              d="M50 126Q65 111 65 84C65 19 155 19 155 84Q155 111 170 126Z"
            />
            <path
              fill={wall}
              d="M110 36Q155 39 155 84Q155 109 170 126H122Q151 58 110 36"
            />
            <rect x="45" y="121" width="130" height="14" rx="7" fill={gold} />
            <path
              fill="none"
              stroke={paper}
              strokeWidth="6"
              d="M45 49Q31 66 36 88M29 37Q10 59 16 91M175 49Q189 66 184 88M191 37Q210 59 204 91"
            />
          </g>
        );
      case 5:
        return (
          <g>
            <rect x="25" y="34" width="170" height="123" rx="23" fill={ink} />
            <rect x="25" y="27" width="170" height="123" rx="23" fill={paper} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={"translate(0 " + (57 + i * 31) + ")"}>
                <rect x="47" y="-4" width="126" height="8" fill={mid} rx="4" />
                <circle
                  cx={[86, 144, 106][i]}
                  r="12"
                  fill={gold}
                  stroke={ink}
                  strokeWidth="5"
                />
              </g>
            ))}
          </g>
        );
      case 6:
        return (
          <g>
            <g transform="rotate(-9 103 94)">
              <rect x="48" y="22" width="121" height="144" rx="12" fill={ink} />
              <rect
                x="54"
                y="17"
                width="115"
                height="141"
                rx="11"
                fill={paper}
              />
              <path
                d="M78 54H146M78 72H135M78 90H146M78 108H119"
                stroke={far}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {[42, 67, 92, 117, 142].map((y) => (
                <path
                  key={y}
                  d={"M43 " + y + "h18"}
                  stroke={gold}
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              ))}
            </g>
            <circle cx="156" cy="127" r="37" fill={ink} />
            <circle
              cx="156"
              cy="127"
              r="29"
              fill={mid}
              stroke={gold}
              strokeWidth="4"
            />
            <path
              d="M141 126l10 11 20-21"
              fill="none"
              stroke={paper}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      default:
        return <Illustration kind={section} subjectOnly />;
    }
  };
  return (
    <span className="scene settingsScene" aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          <linearGradient id="settingsSky" x2="1" y2=".15">
            <stop stopColor={bg} />
            <stop offset=".41" stopColor={bg} />
            <stop offset=".76" stopColor={mid} />
            <stop offset="1" stopColor={sky} />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#settingsSky)" />
        <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
          <path fill={sky} opacity=".13" d="M0 55Q120 -2 250 40T540 0H0Z" />
          <path
            fill={sky}
            opacity=".72"
            d="M510 160C599 148 571 51 705 46S900 11 944 0H1000V160Z"
          />
          <path fill={far} d="M460 160Q575 76 700 104T1000 39V160Z" />
          <path fill={mid} d="M450 160Q541 104 720 127T1000 85V160Z" />
          <path
            fill={near}
            d="M0 116Q100 73 245 122T523 132Q599 111 735 145T1000 120V160H0Z"
            opacity=".84"
          />
        </svg>
        <svg x="57%" width="40%" height="100%" viewBox="0 0 220 184">
          <circle cx="110" cy="92" r="84" fill={wall} opacity=".19" />
          <ellipse cx="110" cy="157" rx="84" ry="9" fill={near} opacity=".32" />
          {motif()}
        </svg>
        {[51, 60, 92, 96].map((x, i) => (
          <svg
            key={x}
            x={x + "%"}
            y={[24, 60, 29, 48][i] + "%"}
            width="14"
            height="16"
            viewBox="-6 -7 12 14"
          >
            <path fill={gold} d="M0-7Q0 0 6 0Q0 0 0 7Q0 0-6 0Q0 0 0-7" />
          </svg>
        ))}
      </svg>
    </span>
  );
}
