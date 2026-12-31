// Страница Sightline Covers: docs/covers/ (en) и docs/ru/covers/ (ru).
// Демо повторяет расширение: заголовки, категории и стили обложек взяты из него (focus-covers/src),
// поэтому при изменении расширения обновите VIDEOS и assets/covers.css. Каналы и ролики выдуманы.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BROWSER_ICONS } from "./browser-icons.mjs";
import { ICON_COVERS, coversOf, esc, footer, header, shortsOf } from "./shared.mjs";

const WHY = "/blog/youtube-as-a-tool/";
const CATS = { lecture: [214, "Lecture", "Лекция"], tutorial: [172, "Tutorial", "Гайд"], explainer: [234, "Explainer", "Разбор"], documentary: [140, "Documentary", "Документалка"], talk: [252, "Talk", "Презентация"], interview: [272, "Interview", "Интервью"], podcast: [292, "Podcast", "Подкаст"], review: [190, "Review", "Обзор"], standup: [42, "Stand-up", "Стендап"], music: [318, "Music", "Музыка"], gaming: [104, "Gaming", "Игры"], fastfood: [9, "Fast food", "Фастфуд"] };

// [заголовок как был, как стал, текст обложки, категория, длительность, канал, надпись на превью]
export const VIDEOS = {
  en: [
    ["I QUIT SUGAR FOR 100 DAYS AND THIS HAPPENED 😱😱", "I quit sugar for 100 days and this happened", "", "", "18:42", "Daily Experiment", "100 DAYS"],
    ["Lecture 4: How memory works, encoding and forgetting", "", "", "lecture", "1:12:05", "Open Campus", "MEMORY?!"],
    ["YOU WON'T BELIEVE WHAT HE FOUND IN THE BASEMENT!!!", "You won't believe what he found in the basement!", "You won't believe what he found in the basement", "fastfood", "11:03", "Wow Facts", "NO WAY"],
    ["WHY BRIDGES HUM IN THE WIND 🌉", "Why bridges hum in the wind", "", "explainer", "9:58", "Plain Physics", "WHAT?!"],
    ["Home Espresso Guide: 5 steps to a better cup ☕", "Home Espresso Guide: 5 steps to a better cup", "", "tutorial", "21:37", "Slow Kitchen", "TOP 5"],
    ["Noise-cancelling headphones review after one YEAR", "Noise-cancelling headphones review after one year", "", "review", "15:20", "Sound Notes", "THE TRUTH"],
    ["PRANK GONE WRONG in the supermarket 🤣🤣", "Prank gone wrong in the supermarket", "", "fastfood", "24:10", "MegaFun", "WOW!!"],
    ["Podcast #87: leaving a big job to build furniture", "", "", "podcast", "2:04:11", "Long Talks", "I QUIT"],
    ["The rise and fall of the airship | Full documentary", "", "The rise and fall of the airship", "documentary", "48:12", "History Hour", "SECRET"]
  ],
  ru: [
    ["Я ПРОВЁЛ 100 ДНЕЙ БЕЗ ТЕЛЕФОНА И ВОТ ЧТО СЛУЧИЛОСЬ 😱😱", "Я провёл 100 дней без телефона и вот что случилось", "", "", "18:42", "Lifehack TV", "100 ДНЕЙ"],
    ["Лекция 4. Как устроена память: кодирование и забывание", "", "", "lecture", "1:12:05", "Открытый курс", "ПАМЯТЬ?!"],
    ["ТОП 10 ФАКТОВ, КОТОРЫЕ ВАС ШОКИРУЮТ!!!", "Топ 10 фактов, которые вас шокируют!", "Топ 10 фактов, которые вас шокируют", "fastfood", "11:03", "Факты 24", "ШОК"],
    ["Почему Римская империя ДЕЙСТВИТЕЛЬНО пала", "Почему Римская империя действительно пала", "", "explainer", "38:12", "История за 10", "ПРАВДА"],
    ["Как приготовить идеальную пасту карбонара", "", "", "tutorial", "9:40", "Кухня на минималках", "СЕКРЕТ"],
    ["Презентация нового поезда за 15 минут", "", "", "talk", "15:20", "Tech Daily", "ЧТО?!"],
    ["ШОК! Учёные нашли ЭТО на дне океана", "Шок! Учёные нашли это на дне океана", "", "fastfood", "13:37", "Тайны Мира", "WOW!!"],
    ["Стендап: про ипотеку и маму", "", "", "standup", "9:58", "Стендап Клуб", "ЖЕСТЬ"],
    ["Документальный фильм: Байкал. Жизнь подо льдом", "", "", "documentary", "52:30", "Природа HD", "−40°"]
  ]
};

const T = {
  en: {
    title: "Sightline Covers: Hide Clickbait YouTube Thumbnails",
    description: "Replace clickbait YouTube thumbnails with calm, uniform covers and read titles without caps and emojis. A free browser extension. No account, no tracking.",
    h1: "Hide clickbait thumbnails on YouTube",
    lead: "Sightline Covers is a free browser extension that puts the same simple cover on every video. No shocked faces, no red arrows, no AI-made pictures. You read the titles and decide what you really want to watch.",
    add: "Add to Chrome", addSafari: "Add to Safari", soon: "Soon", get: "Get Covers", free: "Free · No account · No tracking",
    hint: "Scroll to see what changes", demo: "The same feed with and without covers",
    on: "Covers", calm: "Titles without caps and emojis", dimT: "Dim categories", dimH: "These videos stay in the feed but fade into the background.", peek: "Show the original thumbnail on hover", watch: "Covers next to the video player",
    whyT: "Every video gets the same weight",
    whyX: ["Many thumbnails are made for one thing: to get your click. The brightest picture wins, even when the video isn’t what you wanted. AI has made such pictures quick and easy to produce.", "With Covers, every video looks the same, so no picture pulls you in. You see the title, the length and sometimes the type of video. That is enough to think for a second and choose. Or to close the page if nothing interests you."],
    whyL: "Read why we’re making this",
    ft: "What changes on the page",
    f: [["One calm cover for every video", "The title, the length and, when we can recognize it, the type: lecture, tutorial, review, podcast and others."], ["Titles that are easy to read", "No all caps, no emojis, no rows of exclamation marks. The words stay the same."], ["Less of what you skip", "Dim the categories you don’t need. “Fast food”, our name for pranks and shock titles, is dimmed from the start. The videos stay in the feed, just quieter."], ["The original is one hover away", "Point at a cover and the author’s thumbnail comes back."], ["Everywhere you browse", "Home, search, subscriptions, channels and the column next to the player. Light and dark theme."]],
    tuneT: "You choose the settings", tuneX: "Every option has its own switch. One master switch brings the usual YouTube back.",
    pvT: "Your data stays with you", pvX: "No account, no analytics, no server. Titles are read and rewritten right on the page, and nothing leaves your browser.",
    pairT: "Works well with Sightline", pairX: "Sightline hides Shorts, recommendations and the feed. Covers replaces the thumbnails of the videos that are still on the page. Use one or both.", pairL: "See Sightline",
    faq: "Questions",
    qa: [["Is it free?", "Yes. Everything on this page is free."], ["Does it change videos or block ads?", "No. Covers only changes how thumbnails and titles look on your screen. Videos, ads and the player stay as they are."], ["How does it know what a video is about?", "By keywords in the title and the channel name, in English and Russian. When it isn’t sure, it shows no label. No AI is involved."], ["What does it do with a clickbait title?", "It removes caps, emojis and extra exclamation marks. It doesn’t rewrite the title or check whether the promise is true."], ["How do I see the original thumbnail?", "Hover over a cover. You can turn this off in the settings, and the main switch brings all thumbnails back."], ["I installed it and nothing changed. Why?", "Refresh the YouTube tabs that were open before you installed the extension."], ["Which browsers will it work in?", "Chrome comes first. A Safari version for Mac is in the works."]],
    qaLive: "Chrome. A Safari version for Mac is in the works.",
    indep: "Sightline Covers is an independent project and is not affiliated with, endorsed or sponsored by YouTube or Google.", langName: "English", langLabel: "Language", sample: "Why the brain forgets"
  },
  ru: {
    title: "Sightline Covers: YouTube без кликбейтных превью",
    description: "Заменяет кликбейтные превью YouTube спокойными одинаковыми обложками, убирает из заголовков капс и эмодзи. Бесплатное расширение без аккаунта и слежки.",
    h1: "YouTube без кликбейтных превью",
    lead: "Sightline Covers — бесплатное расширение, которое ставит на все видео одинаковые простые обложки. Без удивлённых лиц, красных стрелок и картинок от нейросети. Вы читаете заголовки и сами решаете, что действительно хотите посмотреть.",
    add: "Установить в Chrome", addSafari: "Установить в Safari", soon: "Скоро", get: "Установить Covers", free: "Бесплатно · Без аккаунта · Без слежки",
    hint: "Листайте, чтобы увидеть разницу", demo: "Одна и та же лента с обложками и без них",
    on: "Обложки", calm: "Заголовки без капса и эмодзи", dimT: "Приглушать категории", dimH: "Такие видео остаются в ленте, но уходят на задний план.", peek: "Оригинальное превью при наведении", watch: "Обложки рядом с плеером",
    whyT: "У всех видео одинаковый вес",
    whyX: ["Многие превью сделаны только для того, чтобы вы нажали. Выигрывает самая яркая картинка, даже если видео вам не нужно. С нейросетями делать такие картинки стало быстро и просто.", "С Covers все видео выглядят одинаково, и ни одна картинка не тянет на себя. Вы видите заголовок, длительность и иногда тип видео. Этого достаточно, чтобы на секунду задуматься и выбрать. Или закрыть страницу, если ничего не интересно."],
    whyL: "Почему мы это делаем (на английском)",
    ft: "Что меняется на странице",
    f: [["Одна спокойная обложка для всех", "Заголовок, длительность и, если удалось определить, тип видео: лекция, гайд, обзор, подкаст и другие."], ["Заголовки, которые можно читать", "Без капса, эмодзи и рядов восклицательных знаков. Слова остаются теми же."], ["Меньше того, что вы пропускаете", "Приглушите ненужные категории. «Фастфуд», то есть пранки и «шок»-заголовки, приглушён сразу. Видео останутся в ленте, просто тише."], ["Оригинал рядом", "Наведите курсор на обложку, и вернётся превью автора."], ["Везде, где вы выбираете", "Главная, поиск, подписки, каналы и колонка рядом с плеером. Светлая и тёмная тема."]],
    tuneT: "Настройте под себя", tuneX: "У каждой функции свой переключатель. Один общий возвращает обычный YouTube.",
    pvT: "Ваши данные остаются у вас", pvX: "Без аккаунта, аналитики и сервера. Заголовки обрабатываются прямо на странице, данные не покидают браузер.",
    pairT: "Хорошо работает вместе с Sightline", pairX: "Sightline скрывает Shorts, рекомендации и ленту. Covers заменяет превью у тех видео, что остались на странице. Можно поставить одно или оба.", pairL: "Посмотреть Sightline",
    faq: "Вопросы",
    qa: [["Это бесплатно?", "Да. Всё, что описано на этой странице, бесплатно."], ["Covers меняет видео или блокирует рекламу?", "Нет. Меняется только вид превью и заголовков на вашем экране. Видео, реклама и плеер остаются как есть."], ["Как расширение понимает, о чём видео?", "По ключевым словам в заголовке и названии канала, на русском и английском. Если уверенности нет, метки не будет. ИИ не используется."], ["Что происходит с кликбейтным заголовком?", "Из него уходят капс, эмодзи и лишние восклицательные знаки. Расширение не переписывает заголовок и не проверяет, правда ли в нём."], ["Как увидеть оригинальное превью?", "Наведите курсор на обложку. Это можно отключить в настройках, а общий переключатель вернёт все превью."], ["Я установил расширение, и ничего не изменилось. Почему?", "Обновите вкладки YouTube, которые были открыты до установки."], ["В каких браузерах будет работать?", "Сначала в Chrome. Версия для Safari на Mac в работе."]],
    qaLive: "В Chrome. Версия для Safari на Mac в работе.",
    indep: "Sightline Covers — независимый проект, не связанный с YouTube или Google и не одобренный ими.", langName: "Русский", langLabel: "Язык", sample: "Почему мозг забывает"
  }
};

// Кричащее превью: выдуманное лицо, стрелка и надпись.
export const thumb = (i, word) => {
  const hue = [350, 28, 265, 195, 140, 48, 320, 215, 10][i], face = i % 3 !== 1;
  return `<svg class="loud" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lg${i}" x2="1" y2="1"><stop stop-color="hsl(${hue},88%,56%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},80%,32%)"/></linearGradient></defs><rect width="320" height="180" fill="url(#lg${i})"/><circle cx="${210 + i * 5}" cy="62" r="66" fill="hsl(${(hue + 180) % 360},75%,60%)" opacity=".55"/>${face ? `<ellipse cx="242" cy="114" rx="56" ry="68" fill="#E3B48C"/><circle cx="224" cy="100" r="11" fill="#fff"/><circle cx="260" cy="100" r="11" fill="#fff"/><circle cx="224" cy="101" r="5" fill="#222"/><circle cx="260" cy="101" r="5" fill="#222"/><ellipse cx="242" cy="145" rx="13" ry="17" fill="#5A1D1D"/>` : ""}${i % 2 === 0 ? `<path d="M118 34l52 34-9 14-52-34-9 14-12-40 41-2z" transform="rotate(180 128 58)" fill="#F33" stroke="#fff" stroke-width="4"/>` : ""}<text x="16" y="150" font-family="Impact,'Arial Black',sans-serif" font-weight="900" font-size="${word.length > 7 ? 38 : 50}" fill="#FFEB3B" stroke="#000" stroke-width="6" paint-order="stroke">${esc(word)}</text></svg>`;
};
export const cover = (text, cat, dur, li) => `<span class="fc-cover"${cat ? ` style="--fc-h:${CATS[cat][0]}"` : " data-gray"}${cat === "fastfood" ? " data-accent" : ""}><span class="fc-in"><span class="fc-top">${cat ? `<span class="fc-tag"><i class="fc-dot"></i>${CATS[cat][li]}</span>` : ""}<span class="fc-dur">${dur}</span></span><span class="fc-text"><span class="fc-l1">${esc(text)}</span></span></span></span>`;

export function buildCovers({ OUT, site, cfg, all }) {
  const stores = cfg.covers?.stores || {};
  const COLORS = ["#43A047", "#3FA572", "#C0A93B", "#69A53B", "#7E3DA8", "#A53F5B", "#C2653A", "#3FA58F", "#43A06B"];

  for (const lang of ["en", "ru"]) {
    const t = T[lang], ui = all[lang], li = lang === "ru" ? 2 : 1, alt = lang === "en" ? "ru" : "en";
    const url = site + coversOf(lang).slice(1);
    const qa = t.qa.map(([q, a], i) => [q, i === t.qa.length - 1 && stores.chrome ? t.qaLive : a]);
    const button = (k, label) => stores[k]
      ? `<a class="store${k === "chrome" ? " primary" : ""}" href="${esc(stores[k])}" rel="noopener">${BROWSER_ICONS[k]}<span>${esc(label)}</span></a>`
      : `<span class="store soon" aria-disabled="true">${BROWSER_ICONS[k]}<span>${esc(label)}</span><em>${esc(t.soon)}</em></span>`;
    const feed = VIDEOS[lang].map(([was, now, line, cat, dur, channel, word], i) => `<div class="v${cat === "fastfood" ? " ff" : ""}${i === 4 ? " pk" : ""}"><div class="vt">${thumb(i, word)}<b>${dur}</b>${cover(line || now || was, cat, dur, li)}</div><div class="vm"><i style="background:${COLORS[i]}">${esc(channel[0])}</i><div><p class="vh"><span class="was">${esc(was)}</span><span class="now">${esc(now || was)}</span></p><small>${esc(channel)}</small></div></div></div>`).join("");
    const chips = Object.entries(CATS).map(([k, c]) => `<span class="chip${k === "fastfood" ? " on" : ""}" style="--fc-h:${c[0]}"><i></i>${c[li]}</span>`).join("");
    const ld = [
      { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Sightline Covers", applicationCategory: "BrowserApplication", operatingSystem: "Chrome", ...(stores.chrome ? { installUrl: stores.chrome } : {}), description: t.description, inLanguage: lang, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    ];
    const langs = `<details class="langs"><summary aria-label="${t.langLabel}"><span>${t.langName}</span></summary><div class="menu">${["en", "ru"].map((l) => `<a href="${coversOf(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ""}>${T[l].langName}</a>`).join("")}</div></details>`;

    const html = `<!doctype html>
<html lang="${lang === "en" ? "en-US" : lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${site}covers/">
<link rel="alternate" hreflang="ru" href="${site}ru/covers/">
<link rel="alternate" hreflang="x-default" href="${site}covers/">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "ru_RU"}">
<meta property="og:site_name" content="Sightline">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/og/covers-${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="/assets/covers-icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:wght@400;500;600&family=Onest:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/covers.css">
<script>document.documentElement.classList.remove("no-js")</script>
<script src="/assets/site.js" defer></script>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
</head>
<body class="covers">
<a class="skip" href="#main">Skip to content</a>
${header({ lang, here: "covers", langs, cta: stores.chrome ? [stores.chrome, t.get] : null })}

<main id="main">
  <section class="hero" id="get"><div class="wrap hero-copy">
    <h1 class="reveal">${esc(t.h1)}</h1>
    <p class="lead reveal">${esc(t.lead)}</p>
    <div class="stores reveal">${button("chrome", t.add)}${button("safari", t.addSafari)}</div>
    <p class="free reveal">${esc(t.free)}</p>
  </div></section>

  <section class="scrolly cov" aria-label="${esc(t.demo)}"><div class="stage">
    <p class="hint"><span>${esc(t.hint)}</span><i aria-hidden="true"></i></p>
    <div class="stage-in" aria-hidden="true">
      <div class="win yt">
        <div class="bar"><i></i><i></i><i></i><span class="url"></span><span class="ext">${ICON_COVERS}</span></div>
        <div class="cfeed">${feed}</div>
      </div>
      <div class="pp mini">
        <div class="pp-top"><div><b>Covers</b><small>Sightline</small></div></div>
        <div class="pp-card">
          <div class="rw t1">${esc(t.on)}<span class="sw"></span></div>
          <div class="rw t2">${esc(t.calm)}<span class="sw"></span></div>
          <div class="rw t4">${esc(t.peek)}<span class="sw"></span></div>
        </div>
        <div class="pp-card"><h3>${esc(t.dimT)}</h3><div class="cchips t3">${["lecture", "podcast", "review", "fastfood"].map((k) => `<span class="chip${k === "fastfood" ? " tgt" : ""}" style="--fc-h:${CATS[k][0]}"><i></i>${CATS[k][li]}</span>`).join("")}</div></div>
      </div>
    </div>
  </div></section>

  <section class="cwhy"><div class="wrap cwhy-in">
    <h2>${esc(t.whyT)}</h2>
    <div>${t.whyX.map((p) => `<p class="lead">${esc(p)}</p>`).join("")}<p class="go"><a href="${WHY}"${lang === "en" ? "" : ' hreflang="en"'}>${esc(t.whyL)}</a></p></div>
  </div></section>

  <section class="features" id="features"><div class="wrap">
    <h2>${esc(t.ft)}</h2>
    <ul class="grid">${t.f.map(([h, p], i) => `<li class="feature reveal">${i ? "" : `<span class="fart" aria-hidden="true">${cover(t.sample, "lecture", "42:14", li)}</span>`}<h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ul>
  </div></section>

  <section class="control"><div class="wrap control-in">
    <div class="control-copy"><h2>${esc(t.tuneT)}</h2><p class="lead">${esc(t.tuneX)}</p></div>
    <div class="pp" aria-hidden="true">
      <div class="pp-top"><div><b>Covers</b><small>Sightline</small></div><span class="sw lg"></span></div>
      <div class="pp-card"><div class="rw">${esc(t.peek)}<span class="sw"></span></div><div class="rw">${esc(t.watch)}<span class="sw"></span></div><div class="rw">${esc(t.calm)}<span class="sw"></span></div></div>
      <div class="pp-card"><h3>${esc(t.dimT)}</h3><p class="ph">${esc(t.dimH)}</p><div class="cchips">${chips}</div></div>
    </div>
  </div></section>

  <section class="privacy" id="privacy"><div class="wrap privacy-in">
    <div class="big" data-par="-0.12">${ICON_COVERS}</div>
    <div><h2>${esc(t.pvT)}</h2><p class="lead">${esc(t.pvX)}</p><p class="go"><a href="/covers-privacy.html"${lang === "en" ? "" : ' hreflang="en"'}>${esc(ui.privacy)}</a></p></div>
  </div></section>

  <section class="faq" id="faq"><div class="wrap narrow"><h2>${esc(t.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>

  <section class="pair"><div class="wrap"><div class="pair-in"><div><h2>${esc(t.pairT)}</h2><p class="lead">${esc(t.pairX)}</p></div><a class="btn" href="${shortsOf(lang)}">${esc(t.pairL)}</a></div></div></section>
</main>
${footer({ lang, t: ui, email: cfg.email, indep: t.indep, privacy: "/covers-privacy.html" })}
</body>
</html>
`;
    const dir = join(OUT, coversOf(lang).slice(1));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
    // Картинка для ссылок в соцсетях: tools/covers-og.sh снимает её с этой страницы.
    if (process.env.COVERS_OG_DIR) writeFileSync(join(process.env.COVERS_OG_DIR, `covers-${lang}.html`), `<!doctype html><html lang="${lang}"><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;500;600&family=Onest:wght@800&display=swap" rel="stylesheet"><link rel="stylesheet" href="${join(OUT, "assets/styles.css")}"><link rel="stylesheet" href="${join(OUT, "assets/covers.css")}"><body class="covers og"><div><h1>${esc(t.h1)}</h1><p>Sightline Covers</p></div><div class="og-pics">${[0, 1, 3, 4].map((i) => { const v = VIDEOS[lang][i]; return `<div class="vt">${i < 2 ? thumb(i ? 2 : 0, VIDEOS[lang][i ? 2 : 0][6]) : cover(v[2] || v[1] || v[0], v[3], v[4], li)}</div>`; }).join("")}</div>`);
  }
  return ["en", "ru"].map((l) => `  <url><loc>${site}${coversOf(l).slice(1)}</loc><lastmod>2026-12-30</lastmod>${["en", "ru"].map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${site}${coversOf(a).slice(1)}"/>`).join("")}</url>`).join("\n") + `\n  <url><loc>${site}covers-privacy.html</loc><lastmod>2026-12-30</lastmod></url>`;
}
