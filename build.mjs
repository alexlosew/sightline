#!/usr/bin/env node
// Собирает лендинг Sightline в папку docs/ (её отдаёт GitHub Pages).
//   node build.mjs
// Тексты — i18n/<язык>.json, настройки (адрес сайта, ссылки на магазины) — config.json.
// Английская версия лежит в корне, остальные — в docs/<язык>/.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "docs");
const cfg = JSON.parse(readFileSync(join(ROOT, "config.json"), "utf8"));
const site = cfg.siteUrl.replace(/\/?$/, "/");
const all = Object.fromEntries(cfg.langs.map((l) => [l, JSON.parse(readFileSync(join(ROOT, "i18n", `${l}.json`), "utf8"))]));

const STORES = [
  ["chrome", "Chrome Web Store"],
  ["edge", "Edge Add-ons"],
  ["firefox", "Firefox Add-ons"],
  ["safari", "Mac App Store"]
];

const ICON = '<svg viewBox="0 0 128 128" aria-hidden="true"><rect width="128" height="128" rx="28" fill="#141414"/><circle cx="78" cy="64" r="32" fill="#F4F1EA"/><polygon points="12,42 12,86 84,64" fill="#F0563C"/></svg>';
const ICON_LIGHT = '<svg viewBox="0 0 128 128" aria-hidden="true"><rect width="128" height="128" rx="28" fill="#F4F1EA"/><circle cx="78" cy="64" r="32" fill="#141414"/><polygon points="12,42 12,86 84,64" fill="#F0563C"/></svg>';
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

  const stores = STORES.map(([id, name]) => cfg.stores[id]
    ? `<a class="store" href="${esc(cfg.stores[id])}" rel="noopener">${name}<small>${esc(t.get)}</small></a>`
    : `<span class="store soon" aria-disabled="true">${name}<small>${esc(t.soon)}</small></span>`).join("");

  const features = [
    [t.s1t, t.s1x], [t.s2t, t.s2x], [t.s3t, t.s3x], [t.f5t, t.f5x], [t.f6t, t.f6x]
  ].map(([h, p], i) => `<li class="feature"><span class="n">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("");

  const faq = [1, 2, 3, 4, 5].map((i) => `<details><summary>${esc(t[`q${i}`])}</summary><p>${esc(t[`a${i}`])}</p></details>`).join("");

  const langLinks = cfg.langs.map((l) => `<a href="${href(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ""}>${esc(all[l].langName)}</a>`).join("");
  const alternates = cfg.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${site + pathOf(l)}">`).join("\n") +
    `\n<link rel="alternate" hreflang="x-default" href="${site}">`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Sightline",
    applicationCategory: "BrowserApplication",
    operatingSystem: "Chrome, Edge, Firefox, Safari",
    description: t.description,
    inLanguage: lang,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website">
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
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}assets/styles.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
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
    </nav>
    <details class="langs">
      <summary aria-label="${esc(t.lang)}">${GLOBE}<span>${esc(t.langName)}</span></summary>
      <div class="menu">${langLinks}</div>
    </details>
    <a class="btn small" href="#get">${esc(t.get)}</a>
  </div>
</header>

<main id="main">
  <section class="hero" id="get">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="kicker">${esc(t.kicker)}</p>
        <h1>${esc(t.tag)}</h1>
        <p class="lead">${esc(t.hero)}</p>
        <div class="stores">${stores}</div>
        <p class="free">${esc(t.free)}</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <span class="disc"></span><span class="wedge"></span>
        <div class="win">
          <div class="bar"><i></i><i></i><i></i><span class="url"></span><span class="ext">${ICON}</span></div>
          <div class="site">
            <div class="head"><span class="burger"></span><span class="logo"></span><span class="sp"></span><span class="create"></span><span class="avatar"></span></div>
            <div class="homesearch">
              <p class="q">${esc(u.homeHeading)}</p>
              <div class="sbox"><span>${esc(u.searchPlaceholder)}</span><b>${SEARCH}</b></div>
              <div class="quick"><span>${esc(u.linkSubs)}</span><span>${esc(u.linkHistory)}</span></div>
            </div>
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
        <div class="pp-card"><h3>${esc(u.menuTitle)}</h3><div class="seg"><span>${esc(u.menuSubs)}</span><span class="on">${esc(u.menuYou)}</span><span>${esc(u.menuHelp)}</span></div></div>
      </div>
    </div>
  </section>

  <section class="privacy" id="privacy">
    <div class="wrap privacy-in">
      <div class="big">${ICON_LIGHT}</div>
      <div>
        <h2>${esc(t.s5t)}</h2>
        <p class="lead">${esc(t.s5x)}</p>
        <h3>${esc(t.langs)}</h3>
        <div class="chips">${langLinks}</div>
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
writeFileSync(join(OUT, "privacy.html"), readFileSync(join(ROOT, "privacy.html"), "utf8").replaceAll("{{EMAIL}}", cfg.email));
writeFileSync(join(OUT, ".nojekyll"), "");
for (const l of cfg.langs) {
  const dir = join(OUT, pathOf(l));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(l));
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${cfg.langs.map((l) => `  <url><loc>${site + pathOf(l)}</loc><lastmod>${today}</lastmod>
${cfg.langs.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${site + pathOf(a)}"/>`).join("\n")}
  </url>`).join("\n")}
  <url><loc>${site}privacy.html</loc><lastmod>${today}</lastmod></url>
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
if (site.includes("USERNAME")) console.log("! В config.json ещё стоит USERNAME в siteUrl — замените на свой логин GitHub.");
console.log(`✓ docs/: ${cfg.langs.length} языков + privacy.html, sitemap.xml`);
