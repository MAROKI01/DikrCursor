const chapters = [
  [
    "Dhikr",
    "Find a rhythm that fits.",
    "Choose from the adhkar library or add a phrase of your own. Try a reminder when your mouse rests between tasks, or keep one beside you as you read.",
    "dhikr-beads",
    "Tasbih beads",
  ],
  [
    "Salah",
    "Plan around prayer.",
    "Check all five prayer times in the toolbar. Choose a city, calculation method and Asr preference. Set an advance reminder so you have time to wrap up a call.",
    "mint-valley-popup",
    "Prayer times at a glance",
  ],
  [
    "Ayah",
    "Stay with a verse.",
    "Pick a surah or individual ayat from the full Quran. Read the Arabic with its reference and optional English translation. Automatic reading time gives longer verses more time on screen.",
    "ayah-trace",
    "Arabic and English",
  ],
  [
    "Personalization",
    "Make the reminder feel familiar.",
    "Preview different frames and six countdown styles. Adjust each card separately. Choose a system cursor or try Olive, Crescent or Star with hover, click and loading states.",
    "midnight-gold",
    "Live preview",
  ],
  [
    "Quiet mode",
    "Keep the meeting quiet.",
    "Pause reminders during typing, video playback, screen sharing or full screen. Exclude a work site entirely, then let reminders return when you switch to a supported tab.",
    "midnight-gold-popup",
    "Snooze and presentation mode",
  ],
  [
    "Daily tools",
    "End the day with a reflection.",
    "Set a tasbih goal and count at your own pace. Write a private note in the local journal. The mobile companion has its own counter and journal, stored separately on that device.",
    "dark-mobile",
    "Mobile companion",
  ],
];
const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
const ar = (new URLSearchParams(location.search).get("lang") || document.documentElement.lang) === "ar";
const root = document.documentElement;
root.lang = ar ? "ar" : "en";
root.dir = ar ? "rtl" : "ltr";
$("#language").title = ar ? "English" : "العربية";
$("#language").setAttribute("aria-label", $("#language").title);
$("#language").onclick = () => {
  const url = new URL(location.href);
  url.pathname = url.pathname.replace(/[^/]*$/, ar ? "index.html" : "ar.html");
  url.searchParams.delete("lang");
  location.assign(url);
};
function theme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  const btn = $("#theme");
  btn.innerHTML =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
    (dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>'
      : '<path d="M21 13A9 9 0 0 1 11 3A9 9 0 1 0 21 13Z"/>') +
    "</svg>";
  btn.title = dark
    ? ar
      ? "الوضع الفاتح"
      : "Mint Valley · Light mode"
    : ar
      ? "الوضع الداكن"
      : "Midnight Gold · Dark mode";
  btn.setAttribute("aria-label", btn.title);
}
const scheme = matchMedia("(prefers-color-scheme:dark)");
function syncTheme() {
  let saved;
  try {
    saved = localStorage.getItem("wa-site-theme");
  } catch {}
  theme(saved ? saved === "dark" : scheme.matches);
}
syncTheme();
scheme.addEventListener("change", syncTheme);
$("#theme").onclick = () => {
  theme(root.dataset.theme !== "dark");
  try {
    localStorage.setItem("wa-site-theme", root.dataset.theme);
  } catch {}
};
const arabicChapters = [
  [
    "الذكر",
    "إيقاع يناسب يومك",
    "اختر من مكتبة الأذكار أو أضف ذكرك الخاص. اعرضه عند توقّف المؤشر بين مهمتين، أو أبقه ظاهرًا أثناء القراءة.",
    "حبّات المسبحة",
  ],
  [
    "الصلاة",
    "رتّب يومك حول صلاتك",
    "اطّلع على أوقات الصلوات الخمس. حدّد مدينتك وطريقة الحساب ومذهبك في حساب العصر، واختر تنبيهًا قبل الأذان بوقت يكفي لإنهاء مكالمتك.",
    "مواقيت الصلاة",
  ],
  [
    "القرآن",
    "تمهّل مع آية",
    "اختر سورة أو آيات من القرآن الكريم. اقرأ النص العربي مع رقم الآية والترجمة الإنجليزية الاختيارية. تمنحك القراءة التلقائية وقتًا أطول للآيات الطويلة.",
    "الآية وترجمتها",
  ],
  [
    "التخصيص",
    "بطاقة على ذوقك",
    "جرّب الإطارات وستة أشكال للعدّ التنازلي. خصّص كل بطاقة على حدة وعاين شكل المؤشر عند المرور والنقر والتحميل.",
    "معاينة مباشرة",
  ],
  [
    "وضع الهدوء",
    "اجتماع بلا مقاطعات",
    "أوقف التذكيرات أثناء الكتابة أو تشغيل الفيديو أو مشاركة الشاشة أو العرض بملء الشاشة. استثنِ مواقع العمل واستأنف التذكيرات في الصفحات المدعومة.",
    "غفوة ووضع العرض",
  ],
  [
    "أدوات يومية",
    "اختم يومك بتأمّل",
    "حدّد هدف التسبيح واكتب خواطرك في دفتر محفوظ محليًا. لنسخة الهاتف عدّاد ودفتر مستقلان على الجهاز.",
    "رفيق الهاتف",
  ],
];
const word = (en, arabic) => (ar ? arabic : en);
const pointer =
  '<svg class="lead" viewBox="0 0 32 32"><g stroke="white" stroke-width="1.6" stroke-linejoin="round"><path fill="#075342" d="M2 2L23 16L14 17L19 27L13 30L8 19L2 25Z"/><path fill="#ffce63" d="M22 5a8 8 0 1 0 8 10Q19 16 22 5Z"/></g></svg>';
const valley = `<svg class="horizon" viewBox="0 0 600 220" aria-hidden="true">
 <circle cx="411" cy="74" r="42" fill="#ffdb82"/>
 <path class="flight" d="M87 41q12-6 20 7q5-13 21-11m17-18q8-3 14 5q4-10 15-8" stroke="var(--pine)" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path fill="var(--far)" d="M0 102Q135 24 311 112T600 59V220H0"/>
 <path fill="var(--hill)" d="M0 68Q160 205 367 108T600 114V220H0"/>
 <path fill="var(--mid)" d="M0 140Q126 73 350 157T600 112V220H0"/>
 <use href="#cypress" x="58" y="180"/><use href="#cypress" transform="translate(85 181) scale(.74)"/>
 <g transform="translate(479 162) scale(.53)"><use href="#minaret" x="-98"/><use href="#house"/><use href="#minaret" x="95"/></g>
 <path fill="var(--pine)" d="M0 155Q135 207 404 163T600 161V220H0"/>
 <path fill="var(--near)" d="M0 174Q183 143 322 193T600 167V220H0"/></svg>`;
const page = '<div class="scriptLines">' + "<i></i>".repeat(12) + "</div>";
const paper = (content) =>
  '<div class="folio"><div class="bar"></div>' + content + "</div>";
const reminder = (phrase, meaning) =>
  `<div class="miniReminder"><div lang="ar" dir="rtl">${phrase}</div>${ar ? "" : "<small>" + meaning + "</small>"}<div class="timerStrip"></div></div>`;
const scenes = [
  paper(page) + pointer + reminder("سُبْحَانَ اللَّهِ", "Glory be to Allah"),
  `<div class="prayerDial"><svg class="arc" viewBox="0 0 600 366" aria-hidden="true">
    <defs><path id="sunRoute" pathLength="100" d="M36 338 A264 296 0 0 1 564 338"/></defs>
    <use href="#sunRoute" stroke-width="11"/>
    <g class="sunMarker" stroke-dasharray="0 110">
      <use href="#sunRoute" stroke-width="52" stroke-opacity=".32"/>
      <use href="#sunRoute" stroke-width="40" stroke="var(--dial-bg)"/>
      <use href="#sunRoute" stroke-width="30"/>
    </g>
  </svg><div class="hour" dir="ltr">18:42</div>${word("Maghrib", "المغرب")}</div>
 <div class="alertChip">${word("Maghrib in 10 minutes", "بقيت 10 دقائق على المغرب")}</div>`,
  paper(
    '<div class="surah">' +
      word("Ash-Sharh · 94:5", "سورة الشرح · 5") +
      '</div><div class="verseText" dir="rtl">فَإِنَّ مَعَ الْعُسْرِ يُسْرًا</div>' +
      (ar ? "" : "<small>But lo! with hardship goeth ease</small>") +
      '<div class="readingProgress"></div>',
  ) + pointer,
  reminder("الْحَمْدُ لِلَّهِ", "All praise is due to Allah") +
    '<div class="palette"><i></i><i></i><i></i></div>' +
    pointer,
  paper(
    '<div class="meeting">' +
      ["#ffcf83", "#9be3c6", "#d6c0ff", "#9fd3ff"]
        .map((c) => '<i style="--avatar:' + c + '"></i>')
        .join("") +
      "</div>",
  ) +
    `<div class="alertChip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zm6 3q2 3 4 0"/><path class="silence" d="M2 2l20 20"/></svg>${word("Reminders paused", "التذكيرات متوقفة")}</div>` +
    pointer,
  `<div class="journal">${word("Daily journal", "دفتر اليوم")}<i></i><i></i><i></i></div><div class="tally"><span lang="ar">سُبْحَانَ اللَّهِ</span><div class="dial"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg><div class="ticks"><div>30<br>31<br>32<br>33</div></div></div><small>${word("Goal · 33", "الهدف · 33")}</small></div>` +
    pointer,
];
chapters.forEach(([label, title, copy, file, caption], i) => {
  if (ar) [label, title, copy, caption] = arabicChapters[i];
  const el = document.createElement("section");
  el.className = "feature reveal";
  el.innerHTML =
    '<figure aria-label="' +
    caption +
    '">' +
    valley +
    '<div aria-hidden="true" class="vignette demo-' +
    i +
    '">' +
    scenes[i] +
    "</div>" +
    "</figure><div><b>" +
    label +
    "</b><h2>" +
    title +
    "</h2><p>" +
    copy +
    "</p></div>";
  $("#features").append(el);
});
if (ar) {
  document.title = "وإن قلّ | تذكير بالأذكار والصلاة وآيات القرآن";
  const translate = (selector, ...strings) =>
    all(selector).forEach((el, i) => (el.innerHTML = strings[i]));
  translate("nav a", "تجربة مباشرة", "المزايا", "طريقة التثبيت");
  translate("header .btn", "احصل على الإضافة");
  translate("h1", "نهارٌ مزدحم وليلٌ طويل<br><em>لا تنسَ ذكر الله</em>");
  translate(".center p", "أذكار ومواقيت الصلاة وآيات من القرآن بجوار مؤشرك.");
  $(".actions a").lastChild.textContent = "تحميل مجاني";
  translate(".center small", "كروم للحاسوب · تثبيت يدوي · دون حساب");
  translate(".workday h2", "قلتَ سأتوقّف قليلًا<br><em>بعد هذه الرسالة.</em>");
  translate(
    ".workday p",
    "ثم جاء الاجتماع، ثم موعد التسليم، ثم التعديلات الأخيرة. وحين أغلقت الحاسوب كان الليل قد حلّ. متى توقّفت آخر مرة لذكر الله؟",
  );
  translate(".pause h2", "جرّب التذكيرات<br><em>بجانب المؤشّر</em>");
  translate(
    ".pause p",
    "حرّك المؤشّر داخل الصفحة التجريبية أو انقر عليها لمشاهدة مثال آخر.",
  );
  translate(".choose button", "الذكر", "الصلاة", "الآية");
  translate(".cycle span", "التبديل التلقائي بين التذكيرات");
  $("#sandbox").ariaLabel = "عرض مثال آخر";
  translate(".details h2", "على طريقتك");
  translate(
    "summary",
    "متى تظهر التذكيرات؟",
    "كيف أخصّص البطاقة؟",
    "هل يمكن فصل إعدادات العمل عن الإعدادات الشخصية؟",
    "ما اللغات والسمات المتاحة؟",
    "أين تُحفظ بياناتي؟",
  );
  translate(
    "details p",
    "اضبط المدة بالدقائق والثواني. اختر عرضًا عشوائيًا أو دوريًا أو عند توقّف المؤشر أو باستمرار. نظّم الفاصل بين التذكيرات وقرّر إن كنت تريد استئناف التذكير بعد مقاطعته.",
    "اختر شكل البطاقة وإطارها وحجمها وشفافيتها وبُعدها عن المؤشر. جرّب الخط الحريري أو حبّات المسبحة أو الأقواس أو الهلال أو الحلقة أو محيط الإطار، وغيّر اللون والسماكة والاتجاه.",
    "بدّل بين الملف الشخصي والعمل والدراسة. استثنِ مواقع معيّنة أو فعّل الغفوة ووضع العرض. استخدم Alt + Shift مع Y للتذكير أو H للإخفاء أو D للإيقاف والاستئناف.",
    "تدعم الإضافة العربية والإنجليزية والفرنسية والإندونيسية. يمكنك تغيير الخطوط وتقليل الحركة. بدّل بين المظهر الفاتح والداكن في الموقع من زر الشمس أو القمر.",
    "تُحفظ الإعدادات في المتصفّح ويمكن تصدير نسخة احتياطية أو مزامنتها اختياريًا. تبقى اليوميات والعدّادات محلية. يمكنك إدخال المدينة يدويًا. تحتاج الإضافة إلى إذن الوصول للمواقع لإظهار التذكيرات.",
  );
  translate("#install h2", "ابدأ بتذكير واحد");
  translate(
    "#install li",
    "حمّل الملف المضغوط وفكّه في مجلّد دائم.",
    "افتح <bdi>chrome://extensions</bdi> وفعّل وضع المطوّر.",
    "اختر «تحميل إضافة غير مضغوطة» ثم حدّد المجلّد الذي يحتوي على <bdi>manifest.json</bdi>.",
  );
  $(".policy").href = "privacy.html#ar";
  translate(".policy", "سياسة الخصوصية");
  translate("#install>.btn", "تحميل WaInQall");
  translate("footer a:last-child", "أرسل ملاحظاتك");
}
const desktopLink = new URL(ar ? "ar.html" : "./", "https://maroki01.github.io/WaInQall/").href;
for (const download of all("a[download]")) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn desktop-link";
  const label = ar ? "نسخ الرابط للكمبيوتر" : "Copy link for desktop";
  button.textContent = label;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.className = "copy-status";
  download.after(button, status);
  let reset;
  button.onclick = async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(desktopLink);
      status.textContent = ar ? "تم نسخ الرابط" : "Link copied";
      reset = setTimeout(() => { status.textContent = ""; }, 3000);
    } catch {
      status.textContent = ar ? "اضغط مطولًا لنسخ الرابط" : "Press and hold to copy";
      const field = document.createElement("input");
      field.readOnly = true;
      field.dir = "ltr";
      field.value = desktopLink;
      field.setAttribute("aria-label", label);
      status.append(field);
      field.select();
    }
  };
}
$("#sandbox").insertAdjacentHTML("beforeend", page + pointer);
function motion(off) {
  root.classList.toggle("still", off);
  root.classList.toggle("motion-enabled", !off);
  $("#motion").textContent = off
    ? ar
      ? "تشغيل الحركة"
      : "Play motion"
    : ar
      ? "إيقاف الحركة"
      : "Pause motion";
  $("#motion").setAttribute("aria-pressed", off);
  if (off) document.getAnimations().forEach((a) => a.cancel());
}
motion(matchMedia("(prefers-reduced-motion: reduce)").matches);
$("#motion").onclick = () => motion(!root.classList.contains("still"));
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      e.target.classList.toggle("seen", e.isIntersecting);
      if (!e.isIntersecting) e.target.querySelector("video")?.pause();
    }),
  { threshold: 0.06 },
);
all(".reveal").forEach((el) => observer.observe(el));
const landscape = matchMedia("(orientation: landscape)");
function selectFilm() {
  const version = landscape.matches ? "desktop" : "mobile";
  const file = (ar ? "ar-" : "en-") + version;
  const video = $("#workFilm");
  const resume = !video.paused;
  const time = video.currentTime;
  video.ariaLabel = ar ? "قصة وإن قلّ بالعربية" : "WaInQall demo";
  video.poster = file + ".jpg";
  video.src = file + ".mp4";
  if (time) video.currentTime = time;
  if (resume) video.play().catch(() => {});
}
selectFilm();
landscape.addEventListener("change", selectFilm);

const local = (en, arabic) => (ar ? arabic : en);
const glyph = {
  play: '<path fill="currentColor" stroke="none" d="M6 3Q6 1 8 2L22 11Q23 12 22 13L8 22Q6 23 6 21Z"/>',
  pause:
    '<rect x="5" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="15" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
  speaker: '<path d="M3 9h4l5-5v16l-5-5H3z"/>',
  mute: '<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  unmute: '<path d="m16 9 6 6m0-6-6 6"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  collapse: '<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
};
function player(video) {
  const box = document.createElement("div");
  box.className = "cinema";
  video.before(box);
  box.append(video);
  video.controls = false;
  box.insertAdjacentHTML(
    "beforeend",
    '<div class="transport"><button></button><button></button></div><div class="scrub" dir="ltr"><time></time><input type="range" min="0" step="0.1" value="0"><button></button></div>',
  );
  const [toggle, sound, full] = box.querySelectorAll("button");
  const range = box.querySelector("input");
  range.setAttribute("aria-label", local("Seek", "موضع التشغيل"));
  const icon = (button, name, label) => {
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none">' +
      (button === sound ? glyph.speaker : "") +
      glyph[name] +
      "</svg>";
  };
  let timer;
  function wake() {
    clearTimeout(timer);
    box.classList.add("awake");
    timer = setTimeout(() => box.classList.remove("awake"), 2100);
  }
  function sync() {
    box.classList.toggle("paused", video.paused);
    icon(
      toggle,
      video.paused ? "play" : "pause",
      video.paused ? local("Play", "تشغيل") : local("Pause", "إيقاف مؤقت"),
    );
    icon(
      sound,
      video.muted ? "unmute" : "mute",
      video.muted ? local("Unmute", "تشغيل الصوت") : local("Mute", "كتم الصوت"),
    );
    const expanded = document.fullscreenElement === box;
    icon(
      full,
      expanded ? "collapse" : "expand",
      expanded
        ? local("Exit fullscreen", "الخروج من ملء الشاشة")
        : local("Fullscreen", "ملء الشاشة"),
    );
  }
  function progress() {
    const duration = Number.isFinite(video.duration)
      ? video.duration
      : ar
        ? 46.625
        : 43.333;
    const format = (t) =>
      Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    range.max = duration;
    range.value = video.currentTime;
    box.querySelector("time").textContent =
      format(video.currentTime) + " / " + format(duration);
    range.setAttribute("aria-valuetext", format(video.currentTime));
  }
  toggle.onclick = () =>
    video.paused
      ? video.play().catch(() => (video.controls = true))
      : video.pause();
  sound.onclick = () => {
    video.muted = !video.muted;
    wake();
  };
  range.oninput = () => {
    video.currentTime = Number(range.value);
    wake();
  };
  full.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  full.onclick = async () => {
    if (document.fullscreenElement === box) return document.exitFullscreen();
    try {
      await box.requestFullscreen();
    } catch {
      video.webkitEnterFullscreen?.();
    }
  };
  document.addEventListener("fullscreenchange", sync);
  box.addEventListener("pointermove", wake);
  box.addEventListener("pointerleave", () => box.classList.remove("awake"));
  video.addEventListener("play", wake);
  video.addEventListener("click", (e) => {
    if (e.pointerType === "touch" || matchMedia("(hover:none)").matches) wake();
    else toggle.click();
  });
  for (const event of ["play", "pause", "volumechange", "ended"])
    video.addEventListener(event, sync);
  for (const event of ["loadedmetadata", "timeupdate", "emptied"])
    video.addEventListener(event, progress);
  sync();
  progress();
}
player($("#workFilm"));

// Freeze the sky at its current frame until touch scrolling settles.
const touchScreen = matchMedia("(hover: none) and (pointer: coarse)");
// Mobile browsers can delay updating dvh while the address bar retracts.
const viewport = window.visualViewport;
if (viewport && touchScreen.matches) {
  let frame;
  function syncHeight() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (viewport.scale !== 1) return;
      const height = Math.ceil(viewport.height) + "px";
      if (root.style.getPropertyValue("--visible-height") !== height)
        root.style.setProperty("--visible-height", height);
    });
  }
  viewport.addEventListener("resize", syncHeight);
  window.addEventListener("scrollend", syncHeight);
  window.addEventListener("pageshow", syncHeight);
  syncHeight();
}
const hero = $(".vista");
let resumeSky;
function settleSky() {
  clearTimeout(resumeSky);
  hero.classList.remove("is-scrolling");
}
window.addEventListener("scroll", () => {
  if (!touchScreen.matches || window.scrollY > hero.offsetHeight) return;
  hero.classList.add("is-scrolling");
  clearTimeout(resumeSky);
  resumeSky = setTimeout(settleSky, 200);
}, { passive: true });
window.addEventListener("scrollend", settleSky);

// A short wheel step should reach the adjacent panel. Keep native touch,
// keyboard, zoom and scrolling within oversized panels.
const panels = [...all("main > section, #features > section")];
let wheelLocked = false;
let wheelTimer;
let wheelDistance = 0;
function releaseWheel() {
  wheelLocked = false;
  wheelDistance = 0;
}
window.addEventListener(
  "wheel",
  (event) => {
    if (
      event.ctrlKey ||
      event.shiftKey ||
      event.defaultPrevented ||
      !event.cancelable ||
      document.fullscreenElement ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    )
      return;
    const direction = Math.sign(event.deltaY);
    const rects = panels.map((panel) => panel.getBoundingClientRect());
    const edge = direction > 0 ? "bottom" : "top";
    const boundary = direction > 0 ? innerHeight : 0;
    const current = rects.findIndex(
      (rect) => Math.abs(rect[edge] - boundary) < 3,
    );
    if (wheelLocked) {
      event.preventDefault();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(releaseWheel, 180);
      return;
    }
    const next = panels[current + direction];
    if (current < 0 || !next) return;
    event.preventDefault();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(releaseWheel, 180);
    wheelDistance +=
      event.deltaY *
      (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (Math.abs(wheelDistance) < 12) return;
    wheelLocked = true;
    wheelDistance = 0;
    next.scrollIntoView({
      block: direction > 0 ? "start" : "end",
      behavior: "auto",
    });
  },
  { passive: false },
);

// Let the hills span the footer while keeping the landmarks proportional.
const landscapeFooter = $(".footArt");
new ResizeObserver(([{ contentRect: { width, height } }]) => {
  if (!width || !height) return;
  const x = width / 1440;
  const y = height / 240;
  const size = Math.min(y, width / 680);
  const place = (left, top, scale) =>
    `translate(${left} ${top}) scale(${size * scale / x} ${size * scale / y})`;
  landscapeFooter.querySelector("g").setAttribute("transform",
    place(width < 640 ? 1140 : 1210, 133, 0.64));
  landscapeFooter.querySelectorAll(':scope > use').forEach((tree, i) => {
    tree.removeAttribute("x");
    tree.removeAttribute("y");
    tree.setAttribute("transform", i ? place(190, 145, 0.78) : place(100, 136, 1));
  });
}).observe(landscapeFooter);
