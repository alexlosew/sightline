// Гайд «YouTube на экране «Домой»»: docs/youtube-home-screen/ (en) и docs/ru/youtube-home-screen/ (ru).
// Картинки и видео сняты в симуляторе iPhone (iOS 26.3), лежат в assets/guide/.
// Кружок на картинке — [x, y, ширина, высота] в процентах от снимка: куда нажать.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SLUG = "youtube-home-screen/";
const PICS = {
  menu: ["1-menu", [5, 79.2, 90, 5.6]], on: ["2-turn-on", [75, 21.6, 17.5, 4.2]], allow: ["3-allow", [16.6, 58.8, 67, 5.7]], always: ["4-always", [16.6, 51.9, 67, 5.7]],
  share: ["5-share", [39, 63.2, 50, 4.4]], add: ["6-add", [5.5, 66.2, 89, 4.8]], sw: ["7-switch", [79.5, 31.6, 17.6, 4.2]], icon: ["8-icon", [75.4, 20.6, 18, 10]]
};

const T = {
  en: {
    title: "Put YouTube on your Home Screen without Shorts or the feed",
    description: "How to add YouTube in Safari to your iPhone Home Screen, or to the Dock on a Mac, so it opens to a search page with no Shorts, feed or autoplay. Steps with pictures and a short video.",
    h1: "YouTube on your Home Screen, without the feed",
    lead: "The YouTube app has no switch for Shorts or the home feed. The website in Safari can be cleaned up with Sightline, and it can sit on your Home Screen like any other app. Setting it up takes a couple of minutes.",
    toc: [["iphone", "iPhone and iPad"], ["mac", "Mac, Safari"], ["chrome", "Mac or Windows, Chrome"], ["help", "If something is off"]],
    video: "Adding the icon, start to finish. 23 seconds, no sound.",
    iphone: "iPhone and iPad", note: "The pictures are from an iPhone with iOS 26. On an iPad the steps are the same, but the buttons are at the top: extensions open from the puzzle piece in the address bar, and Share is a separate button on the right.",
    h2a: "Turn on Sightline", h2b: "Add the icon",
    s0: ["Install Sightline from the App Store.", "It is a one-time purchase that covers iPhone, iPad and Mac."], soon: "The App Store version is not out yet. Until it is, the free Chrome version further down does the same on a computer.", store: "Open in the App Store",
    stepsA: [
      ["menu", "Open the page menu", "Open youtube.com in Safari, not in the YouTube app. Tap the icon to the left of the address, then **Manage Extensions**."],
      ["on", "Turn Sightline on", "Flip the switch and tap the check mark. Sightline now appears in the same menu. Tap it."],
      ["allow", "Choose Always Allow", "Safari asks whether Sightline may work on YouTube. The big blue button lasts one day only, so pick **Always Allow…** instead."],
      ["always", "Only on this website", "Tap **Always Allow on This Website**. Sightline doesn't need any other sites. The feed disappears right away."]
    ],
    stepsB: [
      ["share", "Tap •••, then Share", "Stay on the YouTube home page, so the icon opens there and not on some video."],
      ["add", "Add to Home Screen", "If you don't see it in the list, tap **View More** first."],
      ["sw", "Turn off Open as Web App", "This is the step people miss. The switch is on by default, and web apps on iPhone don't run Safari extensions, so Shorts and the feed would come back. Turn it off, then tap **Add**."],
      ["icon", "Open it from the icon", "It opens in Safari with Sightline working. You can move the YouTube app off the Home Screen, or delete it."]
    ],
    after: "What you see when you tap the icon",
    mac: "Mac: YouTube in the Dock", macP: ["On a Mac it is simpler, because web apps in the Dock do support Safari extensions. You need macOS Sonoma 14 or later."],
    macS: ["Install Sightline, open Safari → Settings → Extensions and tick it.", "Open youtube.com and allow Sightline to always work on this website.", "In the menu bar choose **File → Add to Dock**, then click **Add**.", "Open YouTube from the Dock. If the feed is still there, click the app's name in the menu bar, then **Settings → Extensions**, and turn Sightline on."],
    macN: "The Dock app keeps its own cookies, so you will need to sign in to YouTube once more. Apple describes these apps in [its support article](https://support.apple.com/en-us/104996).",
    chrome: "Mac or Windows: Chrome", chromeP: "The Chrome version of Sightline is free, and it keeps working when YouTube is installed as an app.",
    chromeS: ["Add [Sightline from the Chrome Web Store]({{CHROME}}).", "Open youtube.com and reload the page.", "Click **⋮ → Cast, save, and share → Install page as app…** and confirm. There may also be an install icon at the right end of the address bar.", "YouTube gets its own window and an icon you can keep in the Dock or on the taskbar."],
    deskAlt: "YouTube in its own Chrome window: a search box instead of the feed",
    help: "If something is off",
    qa: [
      ["The icon opens YouTube with Shorts and the feed", "It was added as a web app. Delete the icon, add it again and turn off Open as Web App before you tap Add."],
      ["It worked yesterday, and today the feed is back", "Sightline was probably allowed for one day. Open youtube.com in Safari, tap the icon next to the address, choose Sightline and then Always Allow."],
      ["The icon opens a different browser", "With Open as Web App off, the icon uses your default browser. Set it to Safari in Settings → Apps → Default Apps."],
      ["I have iOS 18 or earlier", "The menus look different there and the Open as Web App switch is missing. Sightline still runs in Safari, but we have only checked the icon on iOS 26."],
      ["Can I keep comments, or bring the feed back for a while?", "Yes. Tap the icon next to the address and choose Sightline. Every item has its own switch, and the one at the top turns everything off."],
      ["Does Sightline see what I watch?", "Safari shows the same broad warning for any extension that changes a page. Sightline has no server and no analytics, and your settings stay on your device."]
    ],
    getChrome: "Get Sightline", nav: "Guide", other: "Русский"
  },
  ru: {
    title: "YouTube на экране «Домой» без Shorts и ленты: как настроить",
    description: "Как добавить YouTube из Safari на экран «Домой» айфона или в Dock на Mac, чтобы он открывался на странице поиска: без Shorts, ленты и автовоспроизведения. Шаги с картинками и коротким видео.",
    h1: "YouTube на экране «Домой», но без ленты",
    lead: "В приложении YouTube нельзя выключить Shorts и ленту на главной. А вот сайт в Safari можно почистить с помощью Sightline и поставить на экран «Домой», как обычное приложение. На настройку уйдёт пара минут.",
    toc: [["iphone", "iPhone и iPad"], ["mac", "Mac, Safari"], ["chrome", "Mac или Windows, Chrome"], ["help", "Если что-то не так"]],
    video: "Как добавить значок, от начала до конца. 23 секунды, без звука.",
    iphone: "iPhone и iPad", note: "Снимки сделаны на iPhone с iOS 26, интерфейс на них английский, поэтому рядом указаны русские названия кнопок. На iPad шаги те же, но кнопки вверху: расширения открываются значком пазла в строке адреса, а «Поделиться» — отдельная кнопка справа.",
    h2a: "Включите Sightline", h2b: "Добавьте значок",
    s0: ["Установите Sightline из App Store.", "Это разовая покупка сразу для iPhone, iPad и Mac."], soon: "Версия для App Store ещё не вышла. Пока её нет, на компьютере то же самое делает бесплатная версия для Chrome, она описана ниже.", store: "Открыть в App Store",
    stepsA: [
      ["menu", "Откройте меню страницы", "Зайдите на youtube.com именно в Safari, а не в приложении YouTube. Нажмите значок слева от адреса, затем **«Управлять расширениями»**."],
      ["on", "Включите Sightline", "Передвиньте переключатель и нажмите галочку. Sightline появится в том же меню, нажмите на него."],
      ["allow", "Выберите «Разрешать всегда»", "Safari спросит, можно ли Sightline работать на YouTube. Большая синяя кнопка даёт доступ всего на день, поэтому нажмите **«Разрешать всегда…»** под ней."],
      ["always", "Только на этом сайте", "Нажмите **«Разрешать всегда на этом сайте»**. Другие сайты Sightline не нужны. Лента исчезнет сразу."]
    ],
    stepsB: [
      ["share", "Нажмите •••, затем «Поделиться»", "Оставайтесь на главной странице YouTube, чтобы значок открывал её, а не какое-нибудь видео."],
      ["add", "Добавьте на экран «Домой»", "Пункт называется **«Добавить на экран „Домой“»**. Если его не видно, сначала раскройте список стрелкой вниз."],
      ["sw", "Выключите «Открыть как веб‑приложение»", "Этот шаг легко пропустить. Переключатель включён по умолчанию, а в веб‑приложениях на iPhone расширения Safari не работают, и Shorts с лентой вернутся. Выключите его и нажмите **«Добавить»**."],
      ["icon", "Открывайте со значка", "YouTube откроется в Safari, и Sightline будет работать. Приложение YouTube можно убрать с экрана «Домой» или удалить."]
    ],
    after: "Что вы увидите, нажав на значок",
    mac: "Mac: YouTube в Dock", macP: ["На Mac проще: веб‑приложения в Dock поддерживают расширения Safari. Нужна macOS Sonoma 14 или новее."],
    macS: ["Установите Sightline, откройте Safari → «Настройки» → «Расширения» и отметьте его.", "Зайдите на youtube.com и разрешите Sightline всегда работать на этом сайте.", "В строке меню выберите **«Файл» → «Добавить в Dock»** и подтвердите.", "Откройте YouTube из Dock. Если лента на месте, нажмите на название приложения в строке меню, выберите **«Настройки» → «Расширения»** и включите Sightline."],
    macN: "У приложения в Dock свои файлы cookie, поэтому в YouTube придётся войти ещё раз. Подробнее о таких приложениях — в [статье поддержки Apple](https://support.apple.com/ru-ru/104996).",
    chrome: "Mac или Windows: Chrome", chromeP: "Sightline для Chrome бесплатный и продолжает работать, когда YouTube установлен как приложение.",
    chromeS: ["Добавьте [Sightline из Chrome Web Store]({{CHROME}}).", "Откройте youtube.com и обновите страницу.", "Нажмите **⋮** в правом верхнем углу, найдите пункт сохранения и отправки страницы и в нём установку страницы как приложения (**Install page as app…**). Иногда значок установки есть и справа в адресной строке.", "У YouTube появится своё окно и значок, который можно закрепить в Dock или на панели задач."],
    deskAlt: "YouTube в отдельном окне Chrome: строка поиска вместо ленты",
    help: "Если что-то не так",
    qa: [
      ["Со значка открывается YouTube с Shorts и лентой", "Значок добавлен как веб‑приложение. Удалите его, добавьте заново и перед нажатием «Добавить» выключите «Открыть как веб‑приложение»."],
      ["Вчера работало, а сегодня лента вернулась", "Скорее всего, доступ был разрешён на один день. Откройте youtube.com в Safari, нажмите значок рядом с адресом, выберите Sightline и затем «Разрешать всегда»."],
      ["Значок открывает другой браузер", "Если веб‑приложение выключено, значок открывается в браузере по умолчанию. Выберите Safari в «Настройках», раздел «Приложения», пункт приложений по умолчанию."],
      ["У меня iOS 18 или старше", "Там меню выглядят иначе и нет переключателя «Открыть как веб‑приложение». Sightline в Safari работает, но сам значок мы проверяли только на iOS 26."],
      ["Можно оставить комментарии или ненадолго вернуть ленту?", "Да. Нажмите значок рядом с адресом и выберите Sightline. У каждого пункта свой переключатель, а верхний выключает всё сразу."],
      ["Sightline видит, что я смотрю?", "Safari показывает одно и то же строгое предупреждение для любого расширения, которое меняет страницу. У Sightline нет сервера и аналитики, настройки остаются на вашем устройстве."]
    ],
    getChrome: "Установить Sightline", nav: "Гайд", other: "English"
  }
};

export function buildGuide({ OUT, site, cfg, esc, ICON, ICON_LIGHT, all }) {
  const path = (l) => (l === "en" ? "" : `${l}/`) + SLUG;
  const inline = (s) => esc(s.replace("{{CHROME}}", cfg.stores.chrome)).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>').replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const phone = (file, alt, box, eager) => `<span class="phone"><img src="/assets/guide/${file}.jpg" width="600" height="1304" alt="${esc(alt)}"${eager ? "" : ' loading="lazy"'}>${box ? `<i style="left:${box[0]}%;top:${box[1]}%;width:${box[2]}%;height:${box[3]}%"></i>` : ""}</span>`;
  const plain = (s) => s.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

  for (const lang of ["en", "ru"]) {
    const t = T[lang], ui = all[lang], home = lang === "en" ? "/" : "/ru/", url = site + path(lang), alt = lang === "en" ? "ru" : "en";
    let n = 1;
    const steps = (list, from) => { n = from; return `<ol class="steps" start="${from}">${list.map(([pic, h, x]) => `<li>${phone(PICS[pic][0], plain(h), PICS[pic][1])}<div><b class="num">${n++}</b><h4>${inline(h)}</h4><p>${inline(x)}</p></div></li>`).join("")}</ol>`; };
    const list = (a) => `<ol class="plain">${a.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`;
    const ld = [
      { "@context": "https://schema.org", "@type": "HowTo", name: t.h1, description: t.description, inLanguage: lang, image: `${site}assets/og/guide-${lang}.png`, step: [...t.stepsA, ...t.stepsB].map(([pic, h, x], i) => ({ "@type": "HowToStep", position: i + 1, name: plain(h), text: plain(x), image: `${site}assets/guide/${PICS[pic][0]}.jpg` })) },
      { "@context": "https://schema.org", "@type": "VideoObject", name: t.h1, description: t.video, thumbnailUrl: `${site}assets/guide/result.jpg`, uploadDate: "2026-12-30T12:00:00Z", duration: "PT23S", contentUrl: `${site}assets/guide/add-to-home-screen.mp4` },
      { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: t.qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    ];
    const html = `<!doctype html>
<html lang="${lang === "en" ? "en-US" : lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${site}${path("en")}">
<link rel="alternate" hreflang="ru" href="${site}${path("ru")}">
<link rel="alternate" hreflang="x-default" href="${site}${path("en")}">
<meta property="og:type" content="article">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "ru_RU"}">
<meta property="og:site_name" content="Sightline">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/og/guide-${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:wght@400;500;600&family=Onest:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/guide.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="${home}">${ICON}<span>Sightline</span></a>
  <nav class="nav show" aria-label="Sightline"><a href="${home}#features">${esc(ui.navFeatures)}</a><a href="/blog/" hreflang="en">Blog</a><a href="/${path(alt)}" hreflang="${alt}" lang="${alt}">${t.other}</a></nav>
  <a class="btn small" href="${esc(cfg.stores.chrome)}">${esc(t.getChrome)}</a>
</div></header>
<main id="main" class="guide">
  <header class="wrap g-hero">
    <div>
      <h1>${esc(t.h1)}</h1>
      <p class="lead">${esc(t.lead)}</p>
      <nav class="toc" aria-label="${esc(t.nav)}">${t.toc.map(([id, x]) => `<a href="#${id}">${esc(x)}</a>`).join("")}</nav>
    </div>
    <figure><span class="phone"><video src="/assets/guide/add-to-home-screen.mp4" poster="/assets/guide/result.jpg" width="600" height="1304" controls muted playsinline preload="metadata" aria-label="${esc(t.video)}"></video></span><figcaption>${esc(t.video)}</figcaption></figure>
  </header>

  <section class="wrap" id="iphone">
    <h2>${esc(t.iphone)}</h2>
    <p class="intro">${esc(t.note)}</p>
    <div class="get"><p><strong>${esc(t.s0[0])}</strong> ${esc(t.s0[1])}</p>${cfg.stores.safari ? `<a class="btn" href="${esc(cfg.stores.safari)}" rel="noopener">${esc(t.store)}</a>` : `<p class="soon-note">${esc(t.soon)}</p>`}</div>
    <h3>${esc(t.h2a)}</h3>
    ${steps(t.stepsA, 1)}
    <h3>${esc(t.h2b)}</h3>
    ${steps(t.stepsB, 5)}
  </section>

  <section class="wrap two" id="mac"><h2>${esc(t.mac)}</h2><div>${t.macP.map((p) => `<p>${inline(p)}</p>`).join("")}${list(t.macS)}<p class="intro">${inline(t.macN)}</p></div></section>
  <section class="wrap two" id="chrome"><h2>${esc(t.chrome)}</h2><div><p>${inline(t.chromeP)}</p>${list(t.chromeS)}</div><img class="desk" src="/assets/guide/desktop.jpg" width="1600" height="1000" loading="lazy" alt="${esc(t.deskAlt)}"></section>

  <section class="faq" id="help"><div class="wrap narrow"><h2>${esc(t.help)}</h2>${t.qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>
</main>
<footer class="foot"><div class="wrap foot-in">
  <a class="brand" href="${home}">${ICON_LIGHT}<span>Sightline</span></a>
  <p>${esc(ui.indep)}</p>
  <nav class="foot-links" aria-label="Footer"><a href="/blog/" hreflang="en">Blog</a><a href="/privacy.html">${esc(ui.privacy)}</a><a href="mailto:${cfg.email}">${esc(ui.contact)}</a></nav>
</div></footer>
</body>
</html>
`;
    mkdirSync(join(OUT, path(lang)), { recursive: true });
    writeFileSync(join(OUT, path(lang), "index.html"), html);
  }
  return ["en", "ru"].map((l) => `  <url><loc>${site}${path(l)}</loc><lastmod>2026-12-30</lastmod>${["en", "ru"].map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${site}${path(a)}"/>`).join("")}</url>`).join("\n");
}
