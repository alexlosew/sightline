// Блог: blog/*.md → docs/blog/<slug>/index.html + docs/blog/index.html.
// Формат статьи: строки «ключ: значение», пустая строка, текст. Поддерживаются ## заголовки, списки,
// **жирный**, *курсив*, [ссылки](url) и блок ```chart с JSON (одна серия столбиков).
// Обложки — covers ниже; их PNG для превью ссылок рисует tools/blog-og.sh в assets/og/blog/.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INK = "#141414", PAPER = "#F4F1EA", SAND = "#E8E1D3", TAN = "#D8CDB9", CORAL = "#F0563C", WHITE = "#FFFFFF";
const wedge = (x, y, s, fill = CORAL) => `<polygon points="${x},${y - s * 0.6} ${x},${y + s * 0.6} ${x + s * 1.15},${y}" fill="${fill}" stroke="${fill}" stroke-width="${s * 0.35}" stroke-linejoin="round"/>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

// Обложки 1200×630: одна мысль статьи — одна простая картинка из форм логотипа.
const covers = {
  autoplay: [INK, range(3, (i) => `<rect x="${130 + i * 330}" y="205" width="280" height="220" rx="36" fill="${i ? "none" : PAPER}" stroke="${i ? "#4A453D" : PAPER}" stroke-width="6" ${i ? 'stroke-dasharray="2 18" stroke-linecap="round"' : ""}/>`) + wedge(235, 315, 62)],
  room: [SAND, `<rect x="120" y="90" width="540" height="450" rx="44" fill="${WHITE}"/><circle cx="390" cy="315" r="96" fill="${INK}"/><rect x="820" y="210" width="130" height="226" rx="30" fill="${CORAL}"/><rect x="660" y="255" width="16" height="130" fill="${SAND}"/><path d="M676 385a130 130 0 0 1 108 -62" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>`],
  gap: [WHITE, range(9, (i) => `<circle cx="${140 + i * 115}" cy="315" r="${i > 2 && i < 6 ? 0 : 44}" fill="${i === 6 ? CORAL : INK}"/>`) + `<rect x="430" y="311" width="340" height="8" rx="4" fill="${TAN}"/>`],
  shorts: [CORAL, range(7, (i) => `<rect x="${70 + i * 156}" y="${120 + (i % 2) * 46}" width="124" height="${i === 3 ? 344 : 344}" rx="28" fill="${i === 3 ? PAPER : INK}" opacity="${i === 3 ? 1 : 0.16 + Math.abs(3 - i) * 0.02}"/>`) + `<circle cx="600" cy="338" r="34" fill="${INK}"/>`],
  signal: [INK, range(14, (i) => `<rect x="${126 + i * 70}" y="${315 - (i < 4 ? 130 : i < 10 ? 10 : 70)}" width="38" height="${(i < 4 ? 260 : i < 10 ? 20 : 140)}" rx="19" fill="${i < 4 ? "#6B6458" : i < 10 ? CORAL : PAPER}"/>`)],
  skip: [SAND, range(8, (i) => wedge(110 + i * 128, 315, 74 - i * 7, i === 0 ? CORAL : INK).replace("<polygon", `<polygon opacity="${1 - i * 0.12}"`))],
  switch: [TAN, `<circle cx="430" cy="315" r="170" fill="${INK}"/><circle cx="770" cy="315" r="170" fill="${CORAL}"/><path d="M600 315m0 -126a170 170 0 0 1 0 252a170 170 0 0 1 0 -252z" fill="${WHITE}"/>`],
  learn: [WHITE, `<rect x="170" y="130" width="400" height="370" rx="40" fill="${INK}"/>${wedge(325, 315, 86)}` + range(5, (i) => `<rect x="660" y="${168 + i * 66}" width="${[370, 300, 340, 220, 130][i]}" height="26" rx="13" fill="${i === 4 ? CORAL : TAN}"/>`)],
  buttons: [SAND, range(4, (i) => { const w = [430, 290, 120, 110][i]; return `<rect x="300" y="${128 + i * 100}" width="600" height="74" rx="37" fill="${WHITE}"/><rect x="300" y="${128 + i * 100}" width="${w}" height="74" rx="37" fill="${i ? INK : CORAL}"/>`; })],
  doom: [INK, range(6, (i) => `<rect x="380" y="${40 + i * 98}" width="440" height="74" rx="18" fill="${i === 5 ? CORAL : "#2B2A28"}" opacity="${0.35 + i * 0.13}"/>`) + `<rect x="380" y="0" width="440" height="40" fill="${INK}"/>`],
  desk: [SAND, `<rect x="0" y="420" width="1200" height="210" fill="${TAN}"/><rect x="250" y="250" width="380" height="250" rx="14" fill="${WHITE}"/>` + range(5, (i) => `<rect x="290" y="${290 + i * 36}" width="${[300, 260, 280, 200, 120][i]}" height="12" rx="6" fill="${TAN}"/>`) + `<rect x="760" y="330" width="96" height="176" rx="20" fill="${INK}" transform="rotate(-12 808 418)"/>`],
  ping: [PAPER, `<circle cx="600" cy="315" r="70" fill="${CORAL}"/>` + range(3, (i) => `<circle cx="600" cy="315" r="${140 + i * 80}" fill="none" stroke="${INK}" stroke-width="5" opacity="${0.5 - i * 0.15}"/>`)],
  laptop: [WHITE, `<rect x="330" y="150" width="540" height="330" rx="26" fill="${INK}"/><rect x="250" y="480" width="700" height="34" rx="17" fill="${TAN}"/><rect x="370" y="190" width="220" height="250" rx="10" fill="${PAPER}"/>` + range(4, (i) => `<rect x="${620 + (i % 2) * 110}" y="${190 + Math.floor(i / 2) * 130}" width="90" height="110" rx="10" fill="${i === 1 ? CORAL : "#3A3936"}"/>`)],
  wander: [SAND, `<path d="M150 470 C 330 120, 470 560, 640 250 S 960 120, 1050 330" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 26"/><circle cx="150" cy="470" r="34" fill="${INK}"/><circle cx="1050" cy="330" r="34" fill="${CORAL}"/>`],
  multi: [INK, range(4, (i) => `<rect x="${250 + i * 60}" y="${130 + i * 50}" width="500" height="300" rx="24" fill="${i === 3 ? PAPER : "#2B2A28"}" stroke="${INK}" stroke-width="6"/>`) + wedge(670, 445, 50)],
  paper: [PAPER, `<path d="M600 170 C 520 130, 330 130, 250 170 L 250 470 C 330 430, 520 430, 600 470 Z" fill="${WHITE}"/><path d="M600 170 C 680 130, 870 130, 950 170 L 950 470 C 870 430, 680 430, 600 470 Z" fill="${TAN}"/>` + range(4, (i) => `<rect x="${300}" y="${215 + i * 50}" width="${[250, 230, 250, 160][i]}" height="12" rx="6" fill="${INK}" opacity=".8"/>`) + `<rect x="700" y="230" width="200" height="140" rx="12" fill="${INK}"/>`],
  night: [INK, `<circle cx="760" cy="230" r="110" fill="${PAPER}"/><circle cx="820" cy="190" r="110" fill="${INK}"/><rect x="330" y="330" width="150" height="260" rx="26" fill="#2B2A28"/><rect x="345" y="350" width="120" height="200" rx="12" fill="${CORAL}" opacity=".85"/>` + range(5, (i) => `<circle cx="${180 + i * 210}" cy="${90 + (i % 2) * 60}" r="5" fill="${PAPER}"/>`)],
  tree: [WHITE, `<circle cx="600" cy="250" r="150" fill="#3F6B4F"/><circle cx="480" cy="300" r="95" fill="#3F6B4F"/><circle cx="720" cy="300" r="95" fill="#3F6B4F"/><rect x="585" y="330" width="30" height="190" rx="12" fill="${INK}"/><rect x="0" y="515" width="1200" height="115" fill="${SAND}"/><circle cx="930" cy="140" r="46" fill="${CORAL}"/>`],
  spaced: [SAND, range(5, (i) => `<rect x="${170 + [0, 110, 290, 560, 900][i] * 0.85}" y="${470 - (i + 1) * 62}" width="64" height="${(i + 1) * 62}" rx="14" fill="${i === 4 ? CORAL : INK}"/>`) + `<rect x="150" y="470" width="900" height="8" rx="4" fill="${INK}"/>`],
  enough: [INK, `<circle cx="600" cy="315" r="200" fill="none" stroke="#4A453D" stroke-width="6"/><path d="M400 315a200 200 0 0 0 400 0z" fill="${PAPER}"/><circle cx="600" cy="115" r="22" fill="${CORAL}"/>`]
};
const cover = (id) => `<svg viewBox="0 0 1200 630" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="630" fill="${covers[id][0]}"/>${covers[id][1]}</svg>`;

export function buildBlog({ ROOT, OUT, site, cfg, esc, ICON, ICON_LIGHT, t }) {
  const posts = readdirSync(join(ROOT, "blog")).filter((f) => f.endsWith(".md")).map((f) => {
    const raw = readFileSync(join(ROOT, "blog", f), "utf8");
    const cut = raw.indexOf("\n\n");
    const meta = Object.fromEntries(raw.slice(0, cut).split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
    const body = raw.slice(cut).trim();
    const words = body.split("## Sources")[0].split(/\s+/).length;
    return { file: f, date: "2026-12-14", ...meta, body, words, minutes: Math.max(2, Math.round(words / 220)), related: meta.related.split(",").map((s) => s.trim()) };
  });
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.file.localeCompare(b.file));
  const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
  for (const p of posts) {
    if (!covers[p.cover]) throw new Error(`Нет обложки ${p.cover}`);
    for (const r of p.related) if (!bySlug[r]) throw new Error(`${p.slug}: нет статьи ${r}`);
    for (const [, r] of p.body.matchAll(/\(\/blog\/([a-z0-9-]+)\/\)/g)) if (!bySlug[r]) throw new Error(`${p.slug}: нет статьи ${r}`);
  }
  const date = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  const inline = (s) => esc(s).replace(/&quot;/g, '"')
    .replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/(\w)'(\w)/g, "$1’$2").replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, u) => `<a href="${u}"${u.startsWith("http") ? ' rel="noopener"' : ""}>${text}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");

  function chart(json) {
    const c = JSON.parse(json);
    const max = c.unit ?? Math.max(...c.bars.map((b) => b[1]));
    return `<figure class="bars"><figcaption><strong>${inline(c.title)}</strong></figcaption><dl>${c.bars.map(([label, v, show, hi]) => `<div><dt>${inline(label)}</dt><dd><span class="track"><i class="${hi ? "hi" : ""}" style="width:${(v / max * 100).toFixed(1)}%"></i></span><b>${esc(show)}</b></dd></div>`).join("")}</dl><p>${inline(c.note)}</p></figure>`;
  }
  function render(md) {
    const out = [];
    for (const block of md.split(/\n\n+/)) {
      const h = block.match(/^## ([^\n]+)\n?([\s\S]*)/);
      if (h) {
        const id = h[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        out.push(`<h2 id="${id}">${inline(h[1])}</h2>`);
        if (h[2]) out.push(render(h[2]));
      } else if (block.startsWith("```chart")) out.push(chart(block.replace(/^```chart\n|\n```$/g, "")));
      else if (/^- /.test(block)) out.push(`<ul>${block.split("\n").map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`);
      else if (/^1\. /.test(block)) out.push(`<ol>${block.split("\n").map((l) => `<li>${inline(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`);
      else out.push(`<p>${inline(block)}</p>`);
    }
    return out.join("\n");
  }

  const card = (p, h = "h2", first = false) => `<li class="post${first ? " first" : ""}"><a href="/blog/${p.slug}/"><span class="pic">${cover(p.cover)}</span><span class="txt"><small>${esc(p.tag)} · ${p.minutes} min read</small><${h}>${inline(p.title)}</${h}><span class="dek">${inline(p.description)}</span></span></a></li>`;

  const shell = ({ title, description, url, image, type, ld, main }) => `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="Sightline">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Sightline Blog" href="/blog/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Inter:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/blog.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="/">${ICON}<span>Sightline</span></a>
  <nav class="nav show" aria-label="Sightline"><a href="/#features">${esc(t.navFeatures)}</a><a href="/blog/"${type === "website" ? ' aria-current="page"' : ""}>Blog</a></nav>
  <a class="btn small" href="${esc(cfg.stores.chrome)}">${esc(t.get)}</a>
</div></header>
<main id="main">${main}</main>
<footer class="foot"><div class="wrap foot-in">
  <a class="brand" href="/">${ICON_LIGHT}<span>Sightline</span></a>
  <p>${esc(t.indep)}</p>
  <nav class="foot-links" aria-label="Footer"><a href="/blog/">Blog</a><a href="/privacy.html">${esc(t.privacy)}</a><a href="mailto:${cfg.email}">${esc(t.contact)}</a></nav>
</div></footer>
</body>
</html>
`;

  const blogUrl = `${site}blog/`;
  const publisher = { "@type": "Organization", name: "Sightline", url: site, logo: { "@type": "ImageObject", url: `${site}assets/apple-touch-icon.png` } };
  const crumbs = (...items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
  const image = (p) => `${site}assets/og/blog/${p.slug}.png`;

  mkdirSync(join(OUT, "blog"), { recursive: true });
  const blogDesc = "Research and reflections on attention, habits and moderate internet use. Short articles with sources, written to be useful.";
  writeFileSync(join(OUT, "blog", "index.html"), shell({
    title: "Sightline Blog: attention, habits and a calmer internet", description: blogDesc, url: blogUrl, image: `${site}assets/og/en.png`, type: "website",
    ld: [{ "@context": "https://schema.org", "@type": "Blog", name: "Sightline Blog", url: blogUrl, description: blogDesc, inLanguage: "en-US", publisher, blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${blogUrl}${p.slug}/`, datePublished: p.date })) }, crumbs(["Sightline", site], ["Blog", blogUrl])],
    main: `<div class="wrap blog-index"><header><h1>A calmer internet</h1><p class="lead">Articles about attention, habits and using the web in moderation. We link to the studies and say so when the evidence is thin.</p></header><ul class="posts">${posts.map((p, i) => card(p, "h2", i === 0)).join("")}</ul></div>`
  }));

  for (const p of posts) {
    const url = `${blogUrl}${p.slug}/`;
    const [text, sources] = p.body.split("## Sources\n");
    mkdirSync(join(OUT, "blog", p.slug), { recursive: true });
    writeFileSync(join(OUT, "blog", p.slug, "index.html"), shell({
      title: p.seo, description: p.description, url, image: image(p), type: "article",
      ld: [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, image: [image(p)], datePublished: p.date, dateModified: p.updated || p.date, inLanguage: "en-US", articleSection: p.tag, wordCount: p.words, mainEntityOfPage: url, author: { "@type": "Organization", name: "Sightline", url: site }, publisher }, crumbs(["Sightline", site], ["Blog", blogUrl], [p.title, url])],
      main: `<article class="article">
<header class="wrap read"><p class="crumb"><a href="/blog/">Blog</a> · ${esc(p.tag)}</p><h1>${inline(p.title)}</h1><p class="by">By Sightline · <time datetime="${p.date}">${date(p.date)}</time> · ${p.minutes} min read</p></header>
<div class="wrap hero-pic">${cover(p.cover)}</div>
<div class="wrap read body">${render(text.trim())}
<section class="sources"><h2 id="sources">Sources</h2>${render(sources.trim())}</section>
<aside class="about"><p><strong>Who writes this.</strong> Sightline is a free browser extension that hides the YouTube feed, Shorts and recommendations. We have an interest in the subject, so we link to the studies and you can check them yourself. <a href="/">See what it does</a></p></aside></div>
</article>
<section class="wrap more"><h2>Read next</h2><ul class="posts">${p.related.map((r) => card(bySlug[r], "h3")).join("")}</ul></section>`
    }));
  }

  writeFileSync(join(OUT, "blog", "feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Sightline Blog</title><link>${blogUrl}</link><description>${esc(blogDesc)}</description><language>en-us</language><atom:link href="${blogUrl}feed.xml" rel="self" type="application/rss+xml"/>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${blogUrl}${p.slug}/</link><guid>${blogUrl}${p.slug}/</guid><pubDate>${new Date(p.date + "T12:00:00Z").toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join("\n")}
</channel></rss>
`);
  return { posts, covers: Object.fromEntries(posts.map((p) => [p.slug, cover(p.cover)])), sitemap: [[blogUrl, posts.map((p) => p.updated || p.date).sort().at(-1)], ...posts.map((p) => [`${blogUrl}${p.slug}/`, p.updated || p.date])].map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join("\n") };
}
