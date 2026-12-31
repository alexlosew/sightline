// Главная: коротко о проекте, два расширения и автор. docs/ и docs/<язык>/. Тексты — i18n/<язык>.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BROWSER_ICONS } from "./browser-icons.mjs";
import { VIDEOS, cover, thumb } from "./covers.mjs";
import { ICON, ICON_COVERS, coversOf, esc, footer, header, homeOf, langMenu, shortsOf } from "./shared.mjs";

const AUTHOR = "Oleksii Losiev";
const SEARCH = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';

export function buildHome({ OUT, site, cfg, all, LOCALE }) {
  // Маленькие демо в карточках: переключатель показывает YouTube до и после.
  const shortsDemo = (u) => `<div class="mini-yt m-shorts">
      <div class="mrow">${[5, 2, 7, 1, 8].map((n) => `<i class="c${n}"></i>`).join("")}</div>
      <div class="mgrid">${[3, 6, 4, 1, 7, 2].map((n, i) => `<span><i class="c${n}">${i % 2 ? "" : '<b class="burst"></b>'}</i><em></em><em class="s"></em></span>`).join("")}</div>
      <div class="mcalm"><p>${esc(u.homeHeading)}</p><div class="sbox"><span>${esc(u.searchPlaceholder)}</span><b>${SEARCH}</b></div></div>
    </div>`;
  const coversDemo = (lang) => {
    const v = lang === "ru" ? "ru" : "en";
    return `<div class="mini-yt m-covers">${[0, 3, 4, 2].map((i) => { const [was, now, line, cat, dur, , word] = VIDEOS[v][i]; return `<div><div class="vt">${thumb(i, word)}<b>${dur}</b>${cover(line || now || was, cat, dur, v === "ru" ? 2 : 1)}</div><p class="vh"><span class="was">${esc(was)}</span><span class="now">${esc(now || was)}</span></p></div>`; }).join("")}</div>`;
  };

  for (const lang of cfg.langs) {
    const t = all[lang], u = t.ui, url = site + homeOf(lang).slice(1);
    const enOnly = lang === "en" || lang === "ru" ? "" : ' hreflang="en"';
    const offer = ({ name, icon, title, text, href, attr = "", more, store, demo }) => `<li class="offer reveal">
      <div class="demo">
        <label class="flip"><span>${icon}${name}</span><input type="checkbox" role="switch" checked><i class="sw lg" aria-hidden="true"></i></label>
        <div aria-hidden="true">${demo}</div>
      </div>
      <h2><a href="${href}"${attr}>${esc(title)}</a></h2>
      <p>${esc(text)}</p>
      <div class="acts">${store ? `<a class="btn" href="${esc(store)}" rel="noopener">${BROWSER_ICONS.chrome}<span>${esc(t.addChrome)}</span></a>` : ""}<a class="more" href="${href}"${attr}>${esc(more)}</a></div>
    </li>`;
    const ld = [
      { "@context": "https://schema.org", "@type": "WebSite", name: "Sightline", url, description: t.hDesc, inLanguage: lang },
      { "@context": "https://schema.org", "@type": "Organization", name: "Sightline", url: site, logo: `${site}assets/apple-touch-icon.png`, founder: { "@type": "Person", name: AUTHOR, jobTitle: "User experience designer" } }
    ];
    const html = `<!doctype html>
<html lang="${lang === "en" ? "en-US" : lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.hTitle)}</title>
<meta name="description" content="${esc(t.hDesc)}">
<link rel="canonical" href="${url}">
${cfg.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${site + homeOf(l).slice(1)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${site}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${LOCALE[lang] || lang}">
<meta property="og:site_name" content="Sightline">
<meta property="og:title" content="${esc(t.hTitle)}">
<meta property="og:description" content="${esc(t.hDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/og/${lang}.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:wght@400;500;600&family=Onest:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/covers.css">
<link rel="stylesheet" href="/assets/home.css">
<script>document.documentElement.classList.remove("no-js")</script>
<script src="/assets/site.js" defer></script>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
</head>
<body class="home">
<a class="skip" href="#main">Skip to content</a>
${header({ lang, langs: langMenu({ cfg, all, lang, to: homeOf }) })}

<main id="main">
  <section class="hero"><div class="wrap hero-copy">
    <h1 class="reveal">${esc(t.hH1)}</h1>
    <p class="lead reveal">${esc(t.hLead)}</p>
    <p class="free reveal">${esc(t.free)}</p>
  </div></section>

  <section class="offers" aria-label="Sightline"><div class="wrap"><ul>
    ${offer({ name: "Sightline", icon: ICON, title: t.o1t, text: t.o1x, href: shortsOf(lang), more: t.more, store: cfg.stores.chrome, demo: shortsDemo(u) })}
    ${offer({ name: "Sightline Covers", icon: ICON_COVERS, title: t.o2t, text: t.o2x, href: coversOf(lang), attr: enOnly, more: t.moreEn, store: cfg.covers.stores.chrome, demo: coversDemo(lang) })}
  </ul></div></section>

  <section class="me" id="about"><div class="wrap me-in">
    <h2>${esc(t.abT)}</h2>
    <div>
      <p>${esc(t.ab1)}</p>
      <p>${esc(t.ab2)}</p>
      <p class="sign">${AUTHOR}</p>
      <p class="go"><a href="/blog/youtube-as-a-tool/"${lang === "en" ? "" : ' hreflang="en"'}>${esc(t.whyLink)}</a><a href="mailto:${cfg.email}">${esc(t.contact)}</a></p>
    </div>
  </div></section>
</main>
${footer({ lang, t, email: cfg.email })}
</body>
</html>
`;
    const dir = join(OUT, homeOf(lang).slice(1));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }
}
