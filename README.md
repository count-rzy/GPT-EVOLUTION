# GPT // EVOLUTION

Независимый интерактивный атлас GPT: непрерывная вертикальная карта, ответвления моделей и технические досье. Светлая металлическая тема, оранжевая навигация и цвета поколений.

Откройте index.html в браузере. Сборка, backend и подключение к интернету для интерфейса не нужны. Прокрутка ведёт через пять поколений, индекс открывает модель напрямую. Esc и «Вся карта» возвращают к сохранённому месту. Поддерживаются клавиатура, мобильные размеры и prefers-reduced-motion.

## Данные

Записи, источники и дата сверки находятся в catalog.js и records.js. Неизвестные параметры отмечены в досье. Анонс, API-доступ и распространение в ChatGPT различаются. «Ленивость» GPT-6.2 — авторская оценка. Геометрия и плотность линий являются художественной интерпретацией. Подробнее: [ATLAS.md](ATLAS.md).

## Статическое размещение

Нужны index.html, mark.svg, atlas.css, atlas.js, field.js, catalog.js, branches.js, records.js, current.js и каталог fonts/ с лицензией. Относительные пути и hash-маршруты позволяют разместить сайт в подкаталоге GitHub Pages. Публикация исходников сама по себе не включает Pages.

## Устройство

- field.js — основное плетение; branches.js — ответвления.
- current.js — движение при прокрутке, кривая навигации и оттенок фона.
- atlas.js — досье, индекс, история и камера.
- atlas.css — композиция, семейства, мобильная версия и reduced motion.
- prototypes/ — сохранённые ранние эксперименты.
- docs/ — исходные проектные документы; ранние статусы отражают этап исследования.

## Проверка

Команды node qa/check.cjs и node qa/motion.cjs проверяют маршруты, досье, историю, мобильные размеры, прерывание переходов и reduced motion. Для тестов нужны Node.js, Playwright и браузер; поддерживаются PLAYWRIGHT_CORE_PATH, CHROMIUM_PATH, BROWSER_ENGINE и FIREFOX_PATH. Посетителям сайта эти зависимости не нужны.

Снимки и описание проверок: qa/motion/ и qa/scroll/. Мобильные размеры проверялись в эмуляции, не на физическом телефоне. Локальные шрифты Manrope поставляются с [SIL OFL](fonts/LICENSE).

## Design Foundation

The following is the original pre-development reference for the design research. The root prototype is separate from the earlier experiments under `prototypes/`.

## Read in order

1. [`docs/DESIGN.md`](docs/DESIGN.md) — locked creative decisions and open questions.
2. [`docs/MOTION-BIBLE.md`](docs/MOTION-BIBLE.md) — interaction choreography hypotheses.
3. [`docs/RESEARCH.md`](docs/RESEARCH.md) — source research and originality checks.
4. [`docs/MODEL-DATA.md`](docs/MODEL-DATA.md) — verified data policy and future content schema.
5. [`AGENTS.md`](AGENTS.md) — guardrails for Codex/Cursor.

## Original phase

**Design research only.** Do not scaffold React or produce the final site until the owner approves the next phase.

## Workflow

1. Review the installed third-party skills and their permissions.
2. Research targeted interaction questions using `/ui-research`.
3. Record observed evidence and actionable principles in `docs/RESEARCH.md`.
4. Discuss unresolved design decisions with the owner.
5. Only after approval, run narrow independent prototypes and review them.
6. Choose a design direction, then motion choreography and implementation.

## Copy to your existing project

Extract this archive's contents into the root of `C:\Users\HP\Desktop\gpt-evolution`. Keep your existing `.agents/`, `.claude/` and `skills-lock.json` untouched.
