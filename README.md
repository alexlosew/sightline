# Sightline — сайт

Лендинг расширения Sightline (скрывает Shorts, рекомендации и ленту YouTube) и политика конфиденциальности.
11 языков, без фреймворков: один скрипт собирает статичные страницы в `docs/`, их отдаёт GitHub Pages.

## Сборка

```bash
node build.mjs
```

- тексты — `i18n/<язык>.json` (английский — в корне сайта, остальные — `/ru/`, `/ja/` …);
- главная (о проекте, два расширения, автор) — `home.mjs`, стили `assets/home.css`;
- лендинг «скрыть Shorts и рекомендации» (`/hide-youtube-shorts/`, `/<язык>/hide-youtube-shorts/`) — `build.mjs`;
- страница Sightline Covers (`/covers/`, `/ru/covers/`) — `covers.mjs`, стили `assets/covers.css`, картинка для ссылок — `tools/covers-og.sh`;
- шапка и подвал всех страниц — `shared.mjs`;
- адрес сайта, почта и ссылки на магазины — `config.json`;
- стили и картинки — `assets/`; политика — `privacy.html`.

Для каждого языка генерируются `<link rel="alternate" hreflang>`, canonical, Open Graph, разметка SoftwareApplication и общий `sitemap.xml` — поисковики покажут нужную версию.

## Публикация на GitHub Pages

1. Создайте публичный репозиторий `sightline` и отправьте туда эту папку.
2. В `config.json` замените `USERNAME` в `siteUrl` на свой логин GitHub, запустите `node build.mjs`, закоммитьте `docs/`.
3. Settings → Pages → Source: **Deploy from a branch**, ветка `main`, папка `/docs`.
4. Через минуту сайт откроется по адресу `https://<логин>.github.io/sightline/`,
   политика — `https://<логин>.github.io/sightline/privacy.html` (этот адрес указывается в магазинах).

## Когда расширение появится в магазинах

Впишите ссылки в `config.json` → `stores` и пересоберите: кнопки «Скоро» станут ссылками «Установить».
Для Sightline Covers — `config.json` → `covers.stores`.
