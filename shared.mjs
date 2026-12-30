// Общая шапка и подвал для всех страниц: лендинг, Covers, блог, гайд.
// here — текущий раздел ("sightline" | "covers" | "blog" | ""), lang — язык страницы.
export const ICON = '<svg viewBox="0 0 128 128" aria-hidden="true"><rect width="128" height="128" rx="30" fill="#3A3A3C"/><circle cx="78" cy="64" r="32" fill="#F5F5F7"/><polygon points="23,48 23,80 73,64" fill="#F0563C" stroke="#F0563C" stroke-width="18" stroke-linejoin="round"/></svg>';
// Иконка Sightline Covers — та же, что в расширении (focus-covers/tools/icon.svg).
export const ICON_COVERS = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="#3A3A3C"/><rect x="16" y="26" width="68" height="48" rx="10" fill="#fff"/><circle cx="28" cy="38" r="4.5" fill="#F0563C"/><rect x="24" y="50" width="44" height="7" rx="3.5" fill="#1D1D1F"/><rect x="24" y="61" width="28" height="5" rx="2.5" fill="#A1A1A6"/></svg>';
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const homeOf = (lang) => (lang === "en" ? "/" : `/${lang}/`);
// Страница Covers есть на английском и русском, как и само расширение. Остальные языки ведут на английскую.
export const coversOf = (lang) => (lang === "ru" ? "/ru/covers/" : "/covers/");
const hreflang = (lang) => (lang === "en" || lang === "ru" ? "" : ' hreflang="en"');

export function header({ lang, here = "", langs = "", cta }) {
  const on = (k) => (here === k ? ' aria-current="page"' : "");
  return `<header class="top"><div class="wrap top-in">
  <a class="brand" href="${homeOf(lang)}">${ICON}<span>Sightline</span></a>
  <nav class="nav" aria-label="Sightline"><a href="${homeOf(lang)}"${on("sightline")}>Sightline</a><a href="${coversOf(lang)}"${hreflang(lang)}${on("covers")}>Covers</a><a href="/blog/"${lang === "en" ? "" : ' hreflang="en"'}${on("blog")}>Blog</a></nav>
  ${langs}
  ${cta ? `<a class="btn small" href="${esc(cta[0])}">${esc(cta[1])}</a>` : ""}
</div></header>`;
}

export function footer({ lang, t, email, indep = t.indep, privacy = "/privacy.html" }) {
  const ru = lang === "ru";
  return `<footer class="foot"><div class="wrap foot-in">
  <a class="brand" href="${homeOf(lang)}">${ICON}<span>Sightline</span></a>
  <p>${esc(indep)}</p>
  <nav class="foot-links" aria-label="${esc(t.privacy)}">
    <a href="${coversOf(lang)}"${hreflang(lang)}>Covers</a>
    <a href="${ru ? "/ru/youtube-home-screen/" : "/youtube-home-screen/"}"${hreflang(lang)}>${ru ? "YouTube на экране «Домой»" : "YouTube on Home Screen"}</a>
    <a href="/blog/"${lang === "en" ? "" : ' hreflang="en"'}>Blog</a>
    <a href="${privacy}"${lang === "en" ? "" : ' hreflang="en"'}>${esc(t.privacy)}</a>
    <a href="mailto:${email}">${esc(t.contact)}</a>
  </nav>
</div></footer>`;
}
