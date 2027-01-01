## English

<p align="center"><a href="#english"><img src="docs/language-en.svg" alt="English" width="116" height="40"></a> &nbsp; <a href="#العربية"><img src="docs/language-ar.svg" alt="العربية" width="116" height="40"></a></p>

<p align="center">
  <img src="public/wainqall.svg" width="96" height="96" alt="WaInQall Qalam Q logo">
</p>

<h1 align="center">WaInQall</h1>

<h2 align="center" dir="rtl" lang="ar">وَإِنْ قَلَّ</h2>
<p align="center">A little, every day. · <a href="https://sunnah.com/bukhari:6464">Sahih al-Bukhari 6464</a></p>

<p align="center">
  Dhikr, prayer times and Quran verses beside your cursor.<br>
  <strong>WaInQall 1.1.0 · Previously DikrCursor</strong><br>
  <a href="https://maroki01.github.io/WaInQall/WaInQall.zip"><strong>Download WaInQall for Chrome</strong></a> ·
  <a href="https://maroki01.github.io/WaInQall/#solution">Try the live demo</a> ·
  <a href="#install-in-chrome">Installation</a> ·
  <a href="#themes">Screenshots</a> ·
  <a href="https://github.com/MAROKI01/WaInQall/releases/tag/v1.1.0">Release notes</a> ·
  <a href="https://github.com/MAROKI01/WaInQall/issues/new?template=feedback.yml">Send feedback</a>
</p>

## Install in Chrome

1. On desktop Chrome, [download the latest WaInQall ZIP](https://maroki01.github.io/WaInQall/WaInQall.zip).
2. Extract the ZIP into a folder you plan to keep.
3. Open `chrome://extensions` in desktop Chrome and turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Choose your reminders, set your prayer location if using Salah, and finish setup. Pin WaInQall from Chrome’s **Extensions** menu for quick access.

**Try it now.** Open a regular website, refresh it if it was already open, and press **Alt + Shift + Y** to request a reminder. Chrome’s internal pages and the Chrome Web Store restrict extensions. If the shortcut is unavailable, check `chrome://extensions/shortcuts`.

To update, replace the files in the same folder with the new release and click **Reload** on WaInQall’s extension card.

## Floating reminders

Open **Settings → Reminders**, choose **Dhikr**, **Salah** or **Ayah**, then open **Floating card**. Each reminder remembers its own countdown style, color, thickness, direction and position.

| Dhikr · Tasbih beads | Salah · Crescent trail | Ayah · Frame trace |
| :---: | :---: | :---: |
| ![Dhikr with Tasbih beads in Mint Valley](docs/screenshots/dhikr-beads.png) | ![Salah with Crescent trail in Midnight Gold](docs/screenshots/salah-crescent.png) | ![Ayah with Frame trace in Atlas Clay](docs/screenshots/ayah-trace.png) |

These are the three defaults. You can also choose **Silk line**, **Prayer arches** or **Corner ring** for any reminder. Move your pointer over the live preview and use **Replay** to watch the countdown. It appears on timed reminders with motion enabled. For Dhikr, choose a random or fixed interval.

The **cursor** is shared across reminders. Keep your system pointer or try Olive, Crescent or Star. The preview lets you compare the default, hover, click and loading states. Text fields and resizing controls retain their native cursors.

## Themes

| Mint Valley | Midnight Gold | Atlas Clay |
| :---: | :---: | :---: |
| ![Mint Valley prayer times](docs/screenshots/mint-valley-popup.png) | ![Midnight Gold prayer times](docs/screenshots/midnight-gold-popup.png) | ![Atlas Clay prayer times](docs/screenshots/atlas-clay-popup.png) |
| [Mobile companion](docs/screenshots/light-mobile.png) | [Mobile companion](docs/screenshots/dark-mobile.png) | [Mobile companion](docs/screenshots/clay-mobile.png) |
| [Dhikr card design](docs/screenshots/mint-valley.png) | [Salah settings](docs/screenshots/midnight-gold.png) | [Ayah timing](docs/screenshots/atlas-clay.png) |

[Watch the 18-second introduction](landing/WaInQall.mp4)

## What you can do

- **Dhikr** — Choose adhkar or add your own. Show them at random, on a schedule, when the cursor pauses, or continuously.
- **Salah** — Configure your city, calculation method, individual prayer alerts and advance reminders.
- **Ayah** — Select surahs or individual verses from the full Quran. Read Arabic with an optional English translation and verse references.
- **Customize each reminder** — Adjust its frame, colors, size, opacity and cursor position in the live preview. Copy a design across reminders while keeping their schedules separate.
- **Control interruptions** — Exclude websites, snooze alerts, or pause reminders while typing, sharing your screen or watching video.
- **Daily tools** — Set a Tasbih goal and keep a reflection journal. These tools are also available in the standalone mobile companion.

The interface supports English, Arabic, French and Indonesian.

![Dhikr settings with a floating reminder preview in Mint Valley](docs/screenshots/mint-valley.png)

## Feedback

[Open the feedback form](https://github.com/MAROKI01/WaInQall/issues/new?template=feedback.yml) to report a bug, suggest a feature or request a content correction. You need a GitHub account to submit a report. [Browse existing reports](https://github.com/MAROKI01/WaInQall/issues) to follow progress.

Reports are public. Please omit personal details, precise locations, private notes and settings backups.

## Privacy and permissions

WaInQall uses website access to display the floating card on supported pages. You can enter a city manually instead of granting location access. Journal entries and counts stay in the local browser profile. Anyone with access to that profile can read them.

## Development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run check
node tests/snapshot.test.mjs
npm run zip
npm run landing
```

The WaInQall ZIP is in `.output/`. Open `.output/landing/index.html` for the landing page.

Load `.output/chrome-mv3` using **Load unpacked**. Use `npm run zip`, `npm run edge` or `npm run firefox` to package the extension. For the mobile companion, run `npm run mobile` and serve `.output/mobile` over localhost or HTTPS for offline support.

## Project structure

| Directory | Contents |
| --- | --- |
| `entrypoints/` | WXT background worker, content scripts and browser pages |
| `src/ui/` | React views, reminder controls and SVG illustrations |
| `src/core/` | Settings, scheduling, reminder queue and backups |
| `src/data/` | Quran, translations, adhkar and interface strings |
| `src/styles/` | Shared styles, themes and settings layouts |
| `public/` | Logo, extension icons and city database |
| `landing/` | Product page, interactive demo and reel |
| `mobile/` | Offline mobile companion and build script |
| `tests/` | Automated checks |

## Credits

See the in-app credits and the notice in [the Quran dataset](src/data/quran.json) for text and translation attribution. City data includes GeoNames information under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

---

## العربية

<p align="center"><a href="#english"><img src="docs/language-en.svg" alt="English" width="116" height="40"></a> &nbsp; <a href="#العربية"><img src="docs/language-ar.svg" alt="العربية" width="116" height="40"></a></p>

<p align="center"><img src="public/wainqall.svg" width="96" height="96" alt="شعار وإن قلّ"></p>
<h1 align="center">وَإِنْ قَلَّ · WaInQall</h1>
<p align="center" dir="rtl">قليلٌ كل يوم · <a href="https://sunnah.com/bukhari:6464">صحيح البخاري 6464</a><br>
أذكار ومواقيت الصلاة وآيات من القرآن بجانب مؤشّر الفأرة.<br>
<strong>WaInQall 1.1.0 · عُرفت سابقًا باسم DikrCursor</strong><br>
<a href="https://maroki01.github.io/WaInQall/WaInQall.zip">تحميل الإضافة لكروم</a> ·
<a href="https://maroki01.github.io/WaInQall/ar.html#solution">جرّبها مباشرة</a> ·
<a href="#التثبيت">التثبيت</a> · <a href="#السمات">الصور</a> ·
<a href="https://github.com/MAROKI01/WaInQall/releases/tag/v1.1.0">ملاحظات الإصدار</a> ·
<a href="https://github.com/MAROKI01/WaInQall/issues/new?template=feedback.yml">أرسل ملاحظاتك</a></p>

## التثبيت

<ol dir="rtl">
<li>على الكمبيوتر، افتح كروم و<a href="https://maroki01.github.io/WaInQall/WaInQall.zip">حمّل أحدث إصدار بصيغة ZIP</a>.</li>
<li>فكّ الضغط في مجلّد دائم.</li>
<li>افتح <code>chrome://extensions</code> وفعّل <strong>وضع المطوّر</strong>.</li>
<li>اختر <strong>تحميل إضافة غير مضغوطة</strong> وحدّد المجلّد الذي يحتوي على <code>manifest.json</code>.</li>
<li>اختر التذكيرات وحدّد موقعك إن كنت تستخدم مواقيت الصلاة، ثم أكمل الإعداد. ثبّت الإضافة في شريط الأدوات من قائمة الإضافات للوصول إليها بسرعة.</li>
</ol>

<p dir="rtl"><strong>جرّبها الآن.</strong> افتح موقعًا عاديًا أو حدّثه إن كان مفتوحًا، ثم اضغط <kbd>Alt + Shift + Y</kbd> لعرض تذكير. تقيّد صفحات كروم الداخلية ومتجر كروم الإلكتروني عمل الإضافات. إذا لم يعمل الاختصار، راجع <code>chrome://extensions/shortcuts</code>.</p>
<p dir="rtl">للتحديث، استبدل الملفات في المجلّد نفسه بملفات الإصدار الجديد واضغط على <strong>إعادة التحميل</strong> في بطاقة الإضافة.</p>

## التذكيرات العائمة

<p dir="rtl">افتح <strong>الإعدادات ← التذكيرات</strong> واختر الذكر أو الصلاة أو الآية، ثم افتح <strong>البطاقة العائمة</strong>. يُحفظ لكل تذكير شكل العدّ التنازلي ولونه وسُمكه واتجاهه وموضعه.</p>

| الذكر · حبّات السبحة | الصلاة · مسار الهلال | الآية · محيط الإطار |
| :---: | :---: | :---: |
| ![ذكر بحبّات السبحة في Mint Valley](docs/screenshots/dhikr-beads.png) | ![صلاة بمسار الهلال في Midnight Gold](docs/screenshots/salah-crescent.png) | ![آية بمحيط الإطار في Atlas Clay](docs/screenshots/ayah-trace.png) |

<p dir="rtl">هذه الأنماط الافتراضية الثلاثة. يمكنك أيضًا اختيار الخط الحريري أو أقواس الصلاة أو حلقة الزاوية لأي تذكير. حرّك المؤشّر فوق المعاينة واضغط على <strong>إعادة التشغيل</strong> لمشاهدة العدّ التنازلي. يظهر عند تحديد مدة للتذكير وتفعيل الحركة. للذكر، اختر فاصلًا عشوائيًا أو ثابتًا.</p>
<p dir="rtl">تشترك التذكيرات في <strong>مؤشّر واحد</strong>. احتفظ بمؤشّر النظام أو جرّب الزيتون أو الهلال أو النجمة. قارن في المعاينة شكل المؤشّر في الوضع العادي وعند المرور والنقر والتحميل. تحتفظ حقول النص وأدوات تغيير الحجم بمؤشّراتها الأصلية.</p>

## السمات

| Mint Valley | Midnight Gold | Atlas Clay |
| :---: | :---: | :---: |
| ![مواقيت الصلاة في Mint Valley](docs/screenshots/mint-valley-popup.png) | ![مواقيت الصلاة في Midnight Gold](docs/screenshots/midnight-gold-popup.png) | ![مواقيت الصلاة في Atlas Clay](docs/screenshots/atlas-clay-popup.png) |
| [تطبيق الهاتف المرافق](docs/screenshots/light-mobile.png) | [تطبيق الهاتف المرافق](docs/screenshots/dark-mobile.png) | [تطبيق الهاتف المرافق](docs/screenshots/clay-mobile.png) |
| [تصميم بطاقة الذكر](docs/screenshots/mint-valley.png) | [إعدادات الصلاة](docs/screenshots/midnight-gold.png) | [توقيت الآية](docs/screenshots/atlas-clay.png) |

[شاهد الفيديو التعريفي ومدته 18 ثانية](landing/WaInQall.mp4)

## ما الذي يمكنك فعله؟

<ul dir="rtl">
<li><strong>الذكر</strong> — اختر أذكارًا أو أضف أذكارك الخاصة. اعرضها عشوائيًا أو في أوقات محدّدة أو عند توقّف المؤشّر أو باستمرار.</li>
<li><strong>الصلاة</strong> — حدّد مدينتك وطريقة الحساب واضبط تنبيهات كل صلاة والتذكيرات المسبقة.</li>
<li><strong>الآية</strong> — اختر سورًا أو آيات من القرآن الكريم كاملًا. اقرأ النص العربي مع ترجمة إنجليزية اختيارية ومرجع كل آية.</li>
<li><strong>تخصيص كل تذكير</strong> — اضبط الإطار والألوان والحجم والشفافية والموضع بالنسبة إلى المؤشّر في المعاينة المباشرة. انسخ التصميم إلى تذكيرات أخرى مع الاحتفاظ بتوقيت كل منها.</li>
<li><strong>التحكّم في المقاطعات</strong> — استثنِ مواقع أو أجّل التنبيهات أو أوقف التذكيرات مؤقتًا أثناء الكتابة أو مشاركة الشاشة أو مشاهدة الفيديو.</li>
<li><strong>أدوات يومية</strong> — حدّد هدفًا للتسبيح ودوّن تأملاتك. تتوفر الأداتان أيضًا في تطبيق الهاتف المرافق المستقل.</li>
</ul>

<p dir="rtl">تدعم الواجهة الإنجليزية والعربية والفرنسية والإندونيسية.</p>

![إعدادات الذكر ومعاينة التذكير العائم في Mint Valley](docs/screenshots/mint-valley.png)

## الملاحظات

<p dir="rtl"><a href="https://github.com/MAROKI01/WaInQall/issues/new?template=feedback.yml">افتح نموذج الملاحظات</a> للإبلاغ عن خلل أو اقتراح ميزة أو طلب تصحيح محتوى. تحتاج إلى حساب GitHub لإرسال البلاغ. <a href="https://github.com/MAROKI01/WaInQall/issues">تصفّح البلاغات الحالية</a> لمتابعة التقدّم.</p>
<p dir="rtl">البلاغات علنية. تجنّب مشاركة بياناتك الشخصية وموقعك الدقيق وملاحظاتك الخاصة والنسخ الاحتياطية للإعدادات.</p>

## الخصوصية والأذونات

<p dir="rtl">تحتاج الإضافة إلى الوصول إلى المواقع لعرض البطاقة العائمة على الصفحات المدعومة. يمكنك إدخال المدينة يدويًا دون منح إذن الموقع. تبقى اليوميات والعدّادات في ملفّ المتصفّح المحلي، ويمكن لأي شخص لديه وصول إليه قراءتها.</p>

## التطوير

<p dir="rtl">استخدم Node.js 24 وnpm، ونفّذ الأوامر التالية من المجلّد الرئيسي للمستودع.</p>

```sh
npm ci
npm run check
node tests/snapshot.test.mjs
npm run zip
npm run landing
```

<p dir="rtl">ستجد ملفّ ZIP في <code>.output/</code>. افتح <code>.output/landing/index.html</code> لعرض صفحة الموقع.</p>
<p dir="rtl">حمّل <code>.output/chrome-mv3</code> باستخدام <strong>تحميل إضافة غير مضغوطة</strong>. استخدم <code>npm run zip</code> أو <code>npm run edge</code> أو <code>npm run firefox</code> لحزم الإضافة. لتطبيق الهاتف المرافق، نفّذ <code>npm run mobile</code> وقدّم محتويات <code>.output/mobile</code> عبر localhost أو HTTPS لدعم العمل دون اتصال.</p>

## بنية المشروع

| المجلّد | المحتويات |
| --- | --- |
| `entrypoints/` | عامل WXT في الخلفية وسكربتات المحتوى وصفحات المتصفّح |
| `src/ui/` | واجهات React وعناصر التحكّم في التذكيرات ورسوم SVG |
| `src/core/` | الإعدادات والجدولة وطابور التذكيرات والنسخ الاحتياطية |
| `src/data/` | القرآن والترجمات والأذكار ونصوص الواجهة |
| `src/styles/` | الأنماط المشتركة والسمات وتخطيطات الإعدادات |
| `public/` | الشعار وأيقونات الإضافة وقاعدة بيانات المدن |
| `landing/` | صفحة المنتج والعرض التفاعلي والفيديو القصير |
| `mobile/` | تطبيق الهاتف المرافق دون اتصال وسكربت البناء |
| `tests/` | الاختبارات الآلية |

## المصادر

<p dir="rtl">راجع قسم المصادر داخل التطبيق والتنبيه في <a href="src/data/quran.json">ملفّ بيانات القرآن</a> للاطلاع على مصادر النصوص والترجمات. تشمل بيانات المدن معلومات من GeoNames بترخيص <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>

<p align="center"><a href="#english"><img src="docs/language-en.svg" alt="English" width="116" height="40"></a> &nbsp; <a href="#العربية"><img src="docs/language-ar.svg" alt="العربية" width="116" height="40"></a></p>
