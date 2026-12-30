#!/usr/bin/env node
// Собирает лендинг Sightline в папку docs/ (её отдаёт GitHub Pages).
//   node build.mjs
// Тексты — i18n/<язык>.json, настройки (адрес сайта, ссылки на магазины) — config.json.
// Английская версия лежит в корне, остальные — в docs/<язык>/.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BROWSER_ICONS } from "./browser-icons.mjs";
import { buildBlog } from "./blog.mjs";
import { buildGuide } from "./guide.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "docs");
const cfg = JSON.parse(readFileSync(join(ROOT, "config.json"), "utf8"));
// Свой домен: если в config.json задан customDomain, сайт живёт на нём, а в docs/ появляется файл CNAME для GitHub Pages.
const site = (cfg.customDomain ? `https://${cfg.customDomain}/` : cfg.siteUrl).replace(/\/?$/, "/");
// Основной рынок — США: английская версия помечается как en-US, у остальных — свой регион для превью ссылок.
const LOCALE = { en: "en_US", ru: "ru_RU", es: "es_ES", pt: "pt_BR", de: "de_DE", fr: "fr_FR", tr: "tr_TR", id: "id_ID", hi: "hi_IN", ja: "ja_JP", ko: "ko_KR" };
const all = Object.fromEntries(cfg.langs.map((l) => [l, JSON.parse(readFileSync(join(ROOT, "i18n", `${l}.json`), "utf8"))]));


const ICON = '<svg viewBox="0 0 128 128" aria-hidden="true"><rect width="128" height="128" rx="30" fill="#3A3A3C"/><circle cx="78" cy="64" r="32" fill="#F5F5F7"/><polygon points="23,48 23,80 73,64" fill="#F0563C" stroke="#F0563C" stroke-width="18" stroke-linejoin="round"/></svg>';
const ICON_LIGHT = '<svg viewBox="0 0 128 128" aria-hidden="true"><rect width="128" height="128" rx="30" fill="#3A3A3C"/><circle cx="78" cy="64" r="32" fill="#F5F5F7"/><polygon points="23,48 23,80 73,64" fill="#F0563C" stroke="#F0563C" stroke-width="18" stroke-linejoin="round"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pathOf = (l) => (l === cfg.defaultLang ? "" : `${l}/`);

function page(lang) {
  const t = all[lang];
  const u = t.ui;
  const base = lang === cfg.defaultLang ? "./" : "../";
  const href = (l) => base + pathOf(l);
  const url = site + pathOf(lang);

  const chromeUrl = cfg.stores.chrome || "#get";
  // Кнопки магазинов: «Установить в Chrome» → «Установить в Firefox» и т.д. Без ссылки в config.json — тег «Скоро».
  const STORES = [["chrome", "Chrome"], ["firefox", "Firefox"], ["edge", "Edge"], ["safari", "Safari"]];
  const stores = STORES.map(([k, name]) => {
    const label = esc(t.addStore?.[k] ?? t.addChrome.replace("Chrome", name));
    const inner = `${BROWSER_ICONS[k]}<span>${label}</span>`;
    return cfg.stores[k]
      ? `<a class="store${k === "chrome" ? " primary" : ""}" href="${esc(cfg.stores[k])}" rel="noopener">${inner}</a>`
      : `<span class="store soon" aria-disabled="true">${inner}<em>${esc(t.soonTag)}</em></span>`;
  }).join("");

  // Захламлённая «главная видеосайта» для блока с прокруткой.
  const thumbs = [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => `<div class="card" style="--i:${i}"><div class="th c${n}">${n === 2 ? '<b class="live">LIVE</b>' : `<b>${["12:04", "", "8:31", "45:10", "3:07", "19:22", "", "1:02:44"][i]}</b>`}${n % 3 === 0 ? '<i class="burst"></i>' : ""}</div><div class="meta"><span class="av"></span><span class="ln"><span></span><span class="s"></span></span></div></div>`).join("");
  const shorts = [5, 2, 7, 1, 8, 3, 6, 4].map((n) => `<div class="sh c${n}"><span class="sl"><span></span><span class="s"></span></span></div>`).join("");
  const sideItems = (n, cls) => Array.from({ length: n }, () => `<span class="${cls}"><i></i><em></em></span>`).join("");

  const features = [
    [t.s1t, t.s1x], [t.s2t, t.s2x], [t.s3t, t.s3x], [t.f5t, t.f5x], [t.f6t, t.f6x]
  ].map(([h, p], i) => `<li class="feature reveal"><span class="n">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("");

  // Вопросы q1…q9: дополнительные (q6+) есть не во всех языках — показываем только заполненные.
  const qa = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => t[`q${i}`] && t[`a${i}`]).map((i) => [t[`q${i}`], t[`a${i}`]]);
  const faq = qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };

  const langLinks = cfg.langs.map((l) => `<a href="${href(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ""}>${esc(all[l].langName)}</a>`).join("");
  const alternates = cfg.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${site + pathOf(l)}">`).join("\n") +
    `\n<link rel="alternate" hreflang="x-default" href="${site}">`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Sightline",
    applicationCategory: "BrowserApplication",
    operatingSystem: "Chrome",
    ...(cfg.stores.chrome ? { installUrl: cfg.stores.chrome } : {}),
    description: t.description,
    inLanguage: lang,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };

  return `<!doctype html>
<html lang="${lang === "en" ? "en-US" : lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:locale" content="${LOCALE[lang] || lang}">
${cfg.langs.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l] || l}">`).join("\n")}
<meta property="og:site_name" content="Sightline">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/og/${lang}.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="${base}assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="${base}assets/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:wght@400;500;600&family=Onest:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}assets/styles.css">
<script>document.documentElement.classList.remove("no-js")</script>
<script src="${base}assets/site.js" defer></script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${href(lang)}">${ICON}<span>Sightline</span></a>
    <nav class="nav" aria-label="Sightline">
      <a href="#features">${esc(t.navFeatures)}</a>
      <a href="#privacy">${esc(t.navPrivacy)}</a>
      <a href="#faq">${esc(t.navFaq)}</a>
      <a href="/blog/" hreflang="en">Blog</a>
    </nav>
    <details class="langs">
      <summary aria-label="${esc(t.lang)}">${GLOBE}<span>${esc(t.langName)}</span></summary>
      <div class="menu">${langLinks}</div>
    </details>
    <a class="btn small" href="${esc(chromeUrl)}">${esc(t.get)}</a>
  </div>
</header>

<main id="main">
  <section class="hero" id="get">
    <div class="wrap hero-copy">
      <h1 class="reveal">${esc(t.tag)}</h1>
      <p class="lead reveal">${esc(t.hero)}</p>
      <div class="stores reveal">${stores}</div>
      <p class="free reveal">${esc(t.free)}</p>
    </div>
  </section>

  <section class="scrolly" aria-label="${esc(t.s1t)}">
    <div class="stage">
      <p class="hint"><span>${esc(t.scrollHint)}</span><i aria-hidden="true"></i></p>
      <div class="stage-in" aria-hidden="true">
        <div class="win yt">
          <div class="bar"><i></i><i></i><i></i><span class="url"></span><span class="ext">${ICON}</span></div>
          <div class="yt-head"><span class="burger"></span><span class="logo"></span><span class="ysearch"><span></span><b>${SEARCH}</b></span><span class="bell"><b class="badge">9+</b></span><span class="create"></span><span class="avatar"></span></div>
          <div class="yt-body">
            <div class="side">${sideItems(3, "it")}<span class="it sb-shorts"><i></i><em>Shorts</em></span><span class="junk">${sideItems(9, "it")}</span></div>
            <div class="main">
              <div class="chips">${Array.from({ length: 9 }, (_, i) => `<span${i === 0 ? ' class="on"' : ""}></span>`).join("")}</div>
              <div class="promo"><span class="pi"></span><span class="pl"><span></span><span class="s"></span></span><span class="pb"></span></div>
              <div class="shorts"><p><i></i>Shorts</p><div class="row">${shorts}</div></div>
              <div class="feed">${thumbs}</div>
            </div>
            <div class="calm">
              <p class="q">${esc(u.homeHeading)}</p>
              <div class="sbox"><span>${esc(u.searchPlaceholder)}</span><b>${SEARCH}</b></div>
              <div class="quick"><span>${esc(u.linkSubs)}</span><span>${esc(u.linkHistory)}</span></div>
            </div>
          </div>
        </div>
        <div class="pp mini">
          <div class="pp-top"><div><b>Sightline</b><small>for YouTube</small></div><span class="sw lg"></span></div>
          <div class="pp-card"><h3>${esc(u.hideTitle)}</h3>
            <div class="rw t1">${esc(u.hideShorts)}<span class="sw"></span></div>
            <div class="rw t2">${esc(u.hideJunk)}<span class="sw"></span></div>
            <div class="rw t3">${esc(u.hideRelated)}<span class="sw"></span></div>
          </div>
          <div class="pp-card"><h3>${esc(u.homeTitle)}</h3><div class="seg"><i class="knob"></i><span class="o1">${esc(u.homeSearchShort)}</span><span>${esc(u.homeSubsShort)}</span><span class="o3">${esc(u.homeFeedShort)}</span></div></div>
          <div class="pp-card"><h3>${esc(u.menuTitle)}</h3>
            <div class="rw st">${esc(u.menuSubs)}<span class="sw off"></span></div>
            <div class="rw st">${esc(u.menuYou)}<span class="sw off"></span></div>
            <div class="rw st">${esc(u.menuHelp)}<span class="sw"></span></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="features" id="features">
    <div class="wrap">
      <h2>${esc(t.ftitle)}</h2>
      <ul class="grid">${features}</ul>
    </div>
  </section>

  <section class="control">
    <div class="wrap control-in">
      <div class="control-copy">
        <h2>${esc(t.s4t)}</h2>
        <p class="lead">${esc(t.s4x)}</p>
      </div>
      <div class="pp" aria-hidden="true">
        <div class="pp-top"><div><b>Sightline</b><small>for YouTube</small></div><span class="sw lg"></span></div>
        <div class="pp-card"><h3>${esc(u.hideTitle)}</h3>
          <div class="rw">${esc(u.hideShorts)}<span class="sw"></span></div>
          <div class="rw">${esc(u.hideRelated)}<span class="sw"></span></div>
          <div class="rw">${esc(u.hideJunk)}<span class="sw"></span></div>
          <div class="rw">${esc(u.hideComments)}<span class="sw off"></span></div>
        </div>
        <div class="pp-card"><h3>${esc(u.homeTitle)}</h3><div class="seg"><span class="on">${esc(u.homeSearchShort)}</span><span>${esc(u.homeSubsShort)}</span><span>${esc(u.homeFeedShort)}</span></div></div>
        <div class="pp-card"><h3>${esc(u.menuTitle)}</h3>
          <div class="rw">${esc(u.menuSubs)}<span class="sw off"></span></div>
          <div class="rw">${esc(u.menuYou)}<span class="sw off"></span></div>
          <div class="rw">${esc(u.menuHelp)}<span class="sw"></span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="privacy" id="privacy">
    <div class="wrap privacy-in">
      <div class="big" data-par="-0.12">${ICON_LIGHT}</div>
      <div>
        <h2>${esc(t.s5t)}</h2>
        <p class="lead">${esc(t.s5x)}</p>
        <h3>${esc(t.langs)}</h3>
        <div class="lang-chips">${langLinks}</div>
      </div>
    </div>
  </section>

  <section class="faq" id="faq">
    <div class="wrap narrow">
      <h2>${esc(t.faq)}</h2>
      ${faq}
    </div>
  </section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <a class="brand" href="${href(lang)}">${ICON_LIGHT}<span>Sightline</span></a>
    <p>${esc(t.indep)}</p>
    <nav class="foot-links" aria-label="${esc(t.privacy)}">
      <a href="${lang === "ru" ? "/ru/youtube-home-screen/" : "/youtube-home-screen/"}"${lang === "en" || lang === "ru" ? "" : ' hreflang="en"'}>${lang === "ru" ? "YouTube на экране «Домой»" : "YouTube on Home Screen"}</a>
      <a href="/blog/" hreflang="en">Blog</a>
      <a href="${base}privacy.html">${esc(t.privacy)}</a>
      <a href="mailto:${cfg.email}">${esc(t.contact)}</a>
    </nav>
  </div>
</footer>
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "assets"), join(OUT, "assets"), { recursive: true });
for (const f of ["privacy.html", "covers-privacy.html"]) writeFileSync(join(OUT, f), readFileSync(join(ROOT, f), "utf8").replaceAll("{{EMAIL}}", cfg.email));
writeFileSync(join(OUT, ".nojekyll"), "");
if (cfg.customDomain) writeFileSync(join(OUT, "CNAME"), cfg.customDomain + "\n");
for (const l of cfg.langs) {
  const dir = join(OUT, pathOf(l));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(l));
}
const blog = buildBlog({ ROOT, OUT, site, cfg, esc, ICON, ICON_LIGHT, t: all.en });
// tools/blog-og.sh просит обложки отдельными страницами, чтобы снять с них PNG.
if (process.env.COVERS_DIR) for (const [slug, svg] of Object.entries(blog.covers)) writeFileSync(join(process.env.COVERS_DIR, `${slug}.html`), `<style>body{margin:0}svg{display:block;width:1200px;height:630px}</style>${svg}`);
const guide = buildGuide({ OUT, site, cfg, esc, ICON, ICON_LIGHT, all });
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${cfg.langs.map((l) => `  <url><loc>${site + pathOf(l)}</loc><lastmod>${today}</lastmod>
${cfg.langs.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${site + pathOf(a)}"/>`).join("\n")}
  </url>`).join("\n")}
${blog.sitemap}
${guide}
  <url><loc>${site}privacy.html</loc><lastmod>${today}</lastmod></url>
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
if (site.includes("USERNAME")) console.log("! В config.json ещё стоит USERNAME в siteUrl — замените на свой логин GitHub.");
console.log(`✓ docs/: ${cfg.langs.length} языков + блог (${blog.posts.length}) + privacy.html, sitemap.xml`);
