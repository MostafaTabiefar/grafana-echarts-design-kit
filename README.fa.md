<div dir="rtl">

<div align="center">

# کیت طراحی داشبورد Grafana با Business Text و Apache ECharts

**داشبوردهای Grafana با ظاهر حرفه‌ای و مناسب ارائه، فقط با سه نوع پنل: کارت‌های KPI، روند تجمعی
در برابر هدف با پیش‌بینی run rate، نوار تحقق هدف، دونات، نمودار میله‌ای رتبه‌ای و تب‌های فیلتر،
همراه با تمی که ظاهر خود Grafana را فقط وقتی همین داشبورد باز است تغییر می‌دهد.**

[![Grafana](https://img.shields.io/badge/Grafana-dashboard-F46800?logo=grafana&logoColor=white)](https://grafana.com/docs/grafana/latest/dashboards/)
[![Apache ECharts](https://img.shields.io/badge/Apache%20ECharts-panels-AA344D?logo=apacheecharts&logoColor=white)](https://grafana.com/grafana/plugins/volkovlabs-echarts-panel/)
[![Business Text](https://img.shields.io/badge/Business%20Text-Handlebars-7C5CFF)](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/)
[![No database needed](https://img.shields.io/badge/demo-no%20database%20needed-38BDF8)](#شروع-سریع)
[![AGENTS.md](https://img.shields.io/badge/AGENTS.md-Claude%20%C2%B7%20Codex%20%C2%B7%20Gemini%20%C2%B7%20Cursor%20%C2%B7%20Copilot-6E56CF)](docs/working-with-ai.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

[English](README.md) · **فارسی**

<img src="assets/screenshots/dashboard.png" alt="داشبورد فروش در Grafana ساخته‌شده با کیت طراحی: هدر با نشان LIVE، تب‌های فیلتر، پنج کارت KPI، روند تجمعی سفارش و درآمد در برابر هدف با پیش‌بینی run rate، نوار تحقق هدف، دونات وضعیت سفارش و نمودار میله‌ای کانال و دسته‌بندی" width="900">

</div>

---

## چرا این کیت؟

پنل‌های stat، pie و bar gauge در Grafana برای مانیتورینگ ساخته شده‌اند و روی تلویزیون یا در جلسه‌ی
مدیریتی شبیه کنسول عملیات به نظر می‌رسند. این کیت آن‌ها را با یک دیزاین‌سیستم کوچک و یکدست جایگزین
می‌کند که فقط از **سه نوع پنل** ساخته شده است: Business Text (Handlebars + CSS + JS)،
Apache ECharts و جدول خود Grafana.

- **یک زبان بصری:** توکن‌های طراحی، یک رنگ برند، یک رنگ برای «امروز» و رنگ‌هایی که در همه‌ی نمودارها یک معنی دارند.
- **پاسخ، نه فقط عدد:** هر نمودار روند، مقدار تجمعی واقعی را با هدف مقایسه می‌کند و پایان روز را پیش‌بینی می‌کند.
- **نصب بی‌خطر:** تم فقط زیر `body.gx-on` اعمال می‌شود و روی داشبوردهای دیگر در همان تب مرورگر اثری ندارد.
- **مقاوم:** همه‌ی پنل‌ها داده‌ی خالی را درست نمایش می‌دهند، پس شروع روز جدید یا یک فیلتر محدود هیچ‌وقت پنل خراب نشان نمی‌دهد.

## امکانات

| | کامپوننت | چه چیزی نشان می‌دهد |
|---|---|---|
| 🔢 | **کارت‌های KPI** | آیکون، عنوان، عدد بزرگ و دو زیرشاخص. عددهایی که از رفرش قبلی تغییر کرده‌اند با انیمیشن شمرده می‌شوند و سبز یا قرمز می‌شوند |
| 📈 | **روند در برابر هدف** | مقدار تجمعی واقعی در برابر هدف تجمعی، میله‌های ساعتی، نشانگر «الان»، **پیش‌بینی run rate** و برچسب انتهای خط به جای legend |
| 🎯 | **نوار تحقق هدف** | درصد تحقق روی بازه‌ی ۰ تا ۱۲۵٪ با خط ۱۰۰٪ و رنگ وضعیت (بالای ۹۰٪، ۷۰ تا ۹۰٪، زیر ۷۰٪) |
| 🍩 | **دونات** | سهم اصلی در وسط و legend مرتب با مقدار و درصد |
| 📊 | **میله‌ای رتبه‌ای** | سهم هر دسته با رنگ معنادار؛ دسته‌های کوچک انتهای لیست در «Other (n)» جمع می‌شوند |
| 🗂️ | **تب‌های فیلتر** | تب‌هایی داخل داشبورد که متغیرهای مخفی داشبورد را تغییر می‌دهند |
| 🟢 | **هدر و نشان تازگی داده** | عنوان، بازه، فیلترهای فعال و نشان LIVE / late / stale بر اساس تأخیر داده |
| 🎨 | **تم محدود به داشبورد** | ظاهر Grafana و پس‌زمینه‌ی صفحه را فقط وقتی همین داشبورد باز است تغییر می‌دهد |

## تصاویر

> همه‌ی تصاویر با داده‌ی ساختگی دیتاسورس TestData گرفته شده‌اند.

<table>
  <tr>
    <td colspan="2"><img src="assets/screenshots/kpi-cards.png" alt="کارت‌های KPI در Grafana با Business Text: سفارش، درآمد خالص، تعداد کالا، میانگین ارزش سفارش و تخفیف"><p align="center"><b>کارت‌های KPI:</b> یک پنل Business Text کل ردیف را می‌سازد</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screenshots/trend-vs-target.png" alt="نمودار Apache ECharts در Grafana: مقدار تجمعی سفارش در برابر هدف با میله‌های ساعتی، خط‌چین هدف و پیش‌بینی run rate"><p align="center"><b>روند در برابر هدف:</b> مقدار تجمعی، هدف و run rate</p></td>
    <td width="50%"><img src="assets/screenshots/target-bullets.png" alt="نوارهای تحقق هدف سفارش و درآمد خالص در Grafana با خط ۱۰۰٪ و رنگ وضعیت"><p align="center"><b>تحقق هدف:</b> درصد تحقق و run rate هر شاخص</p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="assets/screenshots/breakdowns.png" alt="دونات وضعیت سفارش و نمودار میله‌ای سفارش بر اساس کانال در Grafana"><p align="center"><b>تفکیک‌ها:</b> دونات با legend مقدار، و میله‌ای رتبه‌ای</p></td>
  </tr>
</table>

## شروع سریع

در حدود دو دقیقه و بدون دیتابیس:

۱. پلاگین‌های [Business Text](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/) و [Apache ECharts](https://grafana.com/grafana/plugins/volkovlabs-echarts-panel/) را نصب کنید.

۲. JSON داشبورد را بسازید (یا از فایل آماده در [`examples/`](examples/demo-dashboard.json) استفاده کنید):

<div dir="ltr">

```bash
node build/build_demo.mjs
```

</div>

فقط Node.js 22 یا جدیدتر لازم است و هیچ پکیجی نصب نمی‌شود.

۳. در Grafana از مسیر **Dashboards ← New ← Import** فایل `examples/demo-dashboard.json` را بارگذاری کنید و یک دیتاسورس **TestData** انتخاب کنید.

۴. برای ظاهر اصلی، داشبورد را در حالت kiosk و رزولوشن 1920×1080 باز کنید.

## استفاده روی داده‌ی واقعی

- **فایل‌های اصلی را ویرایش کنید، نه JSON را.** JSON داشبورد خروجی build است: فایل‌های `theme/` و `panels/` (و چیدمان و اتصال پنل‌ها در [`build/demo-spec.json`](build/demo-spec.json)) را تغییر دهید و builder را دوباره اجرا کنید.
- **برای بازطراحی داشبورد موجود** یک کپی از همان داشبورد را با کامپوننت‌های لازم اصلاح کنید، نه اینکه آن را از روی دمو از نو بسازید.
- **کوئری‌های CSV را با SQL جایگزین کنید.** برای کارت‌های KPI، SQL باید ستون‌های **آماده‌ی نمایش** برگرداند (عدد فرمت‌شده، نام کلاس CSS مثل `live_cls`) تا قالب‌ها ساده بمانند؛ برای نمودارها عدد خام. قرارداد دقیق هر کامپوننت در [`docs/components.md`](docs/components.md) است.
- **یک کوئری سنگین را بین چند پنل مشترک کنید** با دیتاسورس `-- Dashboard --`.
- **برای تغییر برند** توکن‌های `--gx-*` در [`theme/theme.css`](theme/theme.css) و پالت `C` در [`panels/echarts/prelude.js`](panels/echarts/prelude.js) را عوض کنید.

## ساختار مخزن

| مسیر | محتوا |
|---|---|
| [`theme/`](theme/theme.css) | توکن‌های طراحی، تم محدود به داشبورد، تب‌های فیلتر و انیمیشن شمارش اعداد |
| [`panels/echarts/`](panels/echarts/prelude.js) | نمودارهای ECharts: روند در برابر هدف، دونات و میله‌ای رتبه‌ای، به‌همراه توابع مشترک |
| [`panels/business-text/`](panels/business-text/kpi-cards.html) | قالب‌های هدر، فیلتر، کارت‌های KPI، فوتر و نوار تحقق هدف |
| [`build/demo-spec.json`](build/demo-spec.json) | چیدمان دمو، متغیرها، داده‌ی CSV ساختگی و اتصال هر پنل به فایل‌های اصلی |
| [`build/build_demo.mjs`](build/build_demo.mjs) | ساخت JSON داشبورد، داده‌ی نمونه و manifest از فایل‌های اصلی |
| [`tools/check_panels.mjs`](tools/check_panels.mjs) | اجرای آفلاین کد همه‌ی پنل‌ها روی داده‌ی نمونه، بدون ردیف و بدون فریم |
| [`tests/`](tests/build.test.mjs) | تست‌های build، پنل‌ها، run rate، تم و فایل‌های AI |
| [`examples/`](examples/demo-dashboard.json) | داشبورد دمو، داده‌ی نمونه‌ی ساختگی و manifest |
| [`docs/components.md`](docs/components.md) | قرارداد داده، کلیدهای `CFG` و اتصال هر کامپوننت |
| [`docs/design-system.md`](docs/design-system.md) | توکن‌ها، قواعد بصری و گرید چیدمان |
| [`docs/techniques.md`](docs/techniques.md) | نحوه‌ی کار هر تکنیک و نکات و مشکلات رایج |
| [`docs/lessons-learned.md`](docs/lessons-learned.md) | ۳۷ درس آموخته از یک داشبورد زنده‌ی واقعی: به‌روز بودن داده، نیمه‌شب، بازه‌های ناقص، فرمت اعداد و متن کارت‌ها |
| [`AGENTS.md`](AGENTS.md) | دستورالعمل همه‌ی ابزارهای هوش مصنوعی در یک فایل |
| [`ai/`](ai/context-lite.md) | کل کیت در قالب یک فایل برای اپ‌های چت، API و مدل‌های محلی |

> توضیحات فنی داخل پوشه‌ی `docs/` به زبان انگلیسی است.

## استفاده با هر ابزار هوش مصنوعی

دستورالعمل‌های کیت فقط در **یک** فایل هستند: [`AGENTS.md`](AGENTS.md)، و قرارداد دقیق کامپوننت‌ها در [`docs/components.md`](docs/components.md). فایل مخصوص هر ابزار فقط به آن‌ها اشاره می‌کند، پس قواعد از هم جدا نمی‌شوند.

| ابزار | چه فایلی را می‌خواند |
|---|---|
| Claude Code | `CLAUDE.md` ← `AGENTS.md` و Skill در `.claude/skills/grafana-design-kit/` |
| OpenAI Codex | `AGENTS.md` و Skill در `.agents/skills/grafana-design-kit/` |
| Gemini CLI | `GEMINI.md` ← `AGENTS.md` |
| Cursor | `.cursor/rules/grafana-design-kit.mdc` ← `AGENTS.md` و `docs/components.md` |
| GitHub Copilot | `.github/copilot-instructions.md` ← `AGENTS.md` |
| ChatGPT، Claude.ai، Gemini، API یا مدل محلی | یک فایل از `ai/` به‌صورت پیوست یا System Prompt |

- [`ai/context-lite.md`](ai/context-lite.md): قواعد، قراردادها و سیستم طراحی؛ برای مدل‌هایی با context کوتاه.
- [`ai/context-full.md`](ai/context-full.md): همه‌ی موارد بالا به‌علاوه‌ی کد همه‌ی فایل‌ها، builder و checker، تا مدل کد واقعی را کپی کند و از خودش نسازد.

نمونه‌ی درخواست برای اپ‌های چت: فایل `ai/context-full.md` را همراه export داشبورد پیوست کنید و بنویسید:

<div dir="ltr">

```text
این فایل دستورالعمل کیت طراحی Grafana من است. از بخش AGENTS.md آن پیروی کن.
فایل‌های کیت را عیناً کپی کن و از خودت کد نساز. تغییر را روی یک کپی از export پیوست‌شده
انجام بده و هر چکی را که نتوانستی اجرا کنی pending بنویس.
تغییر موردنظر: [توضیح تغییر]
```

</div>

بعد از تغییر docs یا فایل‌های اصلی، `node build/build_ai_bundle.mjs` را اجرا کنید؛ اگر فایل‌های `ai/` به‌روز نباشند تست‌ها خطا می‌دهند.

## پرسش‌های رایج

### به چه نسخه‌ای از Grafana نیاز دارد؟

دمو روی Grafana نسخه‌ی 13.3.2 با Business Text نسخه‌ی 6.1.0 و Apache ECharts نسخه‌ی 7.1.0 تست شده است.
تم از طریق ویژگی‌های پایدار `data-testid` ظاهر Grafana را تغییر می‌دهد، نه نام کلاس‌ها، پس با به‌روزرسانی Grafana کمتر خراب می‌شود.

### آیا تم روی داشبوردهای دیگرم اثر می‌گذارد؟

خیر. همه‌ی تغییرات ظاهری زیر `body.gx-on` تعریف شده‌اند و این کلاس به محض رفتن به داشبورد دیگر برداشته می‌شود.

### چرا Business Text و ECharts به جای پنل‌های stat و pie خود Grafana؟

پنل‌های پیش‌فرض نمی‌توانند کارت KPI با دو زیرشاخص، روند تجمعی در برابر هدف با پیش‌بینی، یا نوار تحقق هدف با رنگ وضعیت بسازند. Business Text کنترل کامل markup کارت‌ها و هدر را می‌دهد، ECharts کنترل کامل نمودارها را، و جدول خود Grafana برای جزئیات می‌ماند.

### برای امتحان کردن دیتابیس لازم است؟

خیر. دمو از دیتاسورس داخلی TestData با داده‌ی CSV ساختگی استفاده می‌کند. برای داده‌ی واقعی، کوئری‌های CSV را با کوئری SQL که همان ستون‌ها را برمی‌گرداند جایگزین کنید.

### پیش‌بینی run rate چطور حساب می‌شود؟

مقدار واقعی تا الان، به‌علاوه‌ی هدف ساعت‌های باقی‌مانده ضرب در میانگین درصد تحقق روزهای مرجع (دیروز، همین روز هفته‌ی قبل، همین روز ماه قبل و میانگین روزهای کامل این ماه). جزئیات در [Techniques](docs/techniques.md#run-rate-projection).

### با ChatGPT، Gemini یا هوش مصنوعی دیگری کار می‌کند؟

بله. ایجنت‌های کدنویسی (Claude Code، Codex، Gemini CLI، Cursor و Copilot) فایل `AGENTS.md` را از مخزن می‌خوانند. اپ‌های چت همین دستورالعمل‌ها را به‌صورت یک فایل می‌گیرند: `ai/context-full.md` را همراه export داشبورد پیوست کنید و تغییر را توضیح دهید.

### از متن فارسی پشتیبانی می‌کند؟

بله. متنی که کلاس `fa` دارد با فونت وزیرمتن و جهت راست‌به‌چپ نمایش داده می‌شود و کنار اعداد انگلیسی درست قرار می‌گیرد.

## مشارکت

گزارش باگ و کامپوننت‌های جدید با کمال میل پذیرفته می‌شوند. یک Issue با تصویر و نسخه‌ی Grafana و پلاگین‌ها ثبت کنید، یا Pull Request بفرستید که فایل‌های `theme/` یا `panels/` را تغییر می‌دهد (نه JSON ساخته‌شده را) و `node --test tests/*.test.mjs` را با موفقیت می‌گذراند.

اگر این کیت به ساخت داشبورد بهتری کمکتان کرد، با دادن ⭐ به این مخزن کمک کنید تا کاربران دیگر Grafana هم آن را پیدا کنند.

## مجوز

این پروژه تحت [مجوز MIT](LICENSE) منتشر شده است.

</div>
