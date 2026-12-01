# Вычислятор — онлайн-калькуляторы

Статический сайт: HTML5, CSS3 и чистый JavaScript. Без сборщиков, серверной части, платных API и внешних сервисов. Все расчёты выполняются в браузере.

## Структура
- `index.html`, `about.html`, `contacts.html`, `privacy.html`, `404.html` — основные страницы
- `calculators/*.html` — 10 калькуляторов (`percent`, `discount`, `proportion`, `average-grade`, `time`, `length`, `mass`, `temperature`, `speed`, `distance-time`)
- `assets/css/style.css` — стили (светлая и тёмная тема)
- `assets/js/utils.js` — разбор и форматирование чисел, localStorage, копирование
- `assets/js/calculators.js` — логика всех калькуляторов
- `assets/js/main.js` — тема, меню, поиск, избранное, недавние
- `assets/js/catalog.js` — список калькуляторов (создаётся `build.py`)
- `robots.txt`, `sitemap.xml`, `favicon.svg`, `_headers`
- `build.py` — необязательный генератор HTML-страниц (нужен только Python 3, на сайте не используется)

## Публикация на Cloudflare Pages
1. Откройте `build.py` и замените `SITE` на ваш адрес (например `https://example.ru`). Запустите `python3 build.py` — обновятся canonical, Open Graph, `sitemap.xml` и `robots.txt`. Без Python замените домен `https://vychislyator.pages.dev` во всех файлах поиском с заменой.
2. В Cloudflare: **Workers & Pages → Create → Pages → Upload assets** (Direct Upload), загрузите содержимое папки (или ZIP-архив).
3. Название проекта задаёт адрес `*.pages.dev`; свой домен подключается во вкладке **Custom domains**.
4. Сборка не нужна: build command и framework preset оставьте пустыми (`None`), output directory — корень.

Cloudflare Pages сам отдаёт `/about` для `about.html` и `/calculators/percent` для `calculators/percent.html`, поэтому внутренние ссылки без `.html` работают. Страница `404.html` используется автоматически.

## Локальный запуск
Ссылки в проекте корневые (`/about`), поэтому открывать файлы двойным щелчком нельзя. Используйте эмулятор Cloudflare: `npx wrangler pages dev .`. Для быстрой проверки подойдёт `python3 -m http.server`, но ссылки без `.html` тогда не откроются.

## Индексация
- Яндекс Вебмастер и Google Search Console: добавьте сайт и укажите `https://ВАШ-ДОМЕН/sitemap.xml`.
- Проверьте, что в `robots.txt` указан корректный адрес карты сайта.

## Реклама
Рекламные скрипты не подключены. На страницах калькуляторов есть пустые блоки `<div class="ad-slot" data-slot="…">`: пока они пусты, CSS их скрывает. Для РСЯ вставьте код блока внутрь такого `div` и добавьте скрипт Яндекса в `build.py`, затем обновите `privacy.html` (cookie и сторонние сервисы).

## Контакты
Адрес почты намеренно не указан. Добавьте его в `contacts.html` (или в `build.py`, переменная `contacts`).

## Добавление калькулятора
Добавьте запись в `CALCS` и в `CATS` в `build.py`, логику — в `assets/js/calculators.js`, запустите `python3 build.py`.
