# 🗂 TaskDeck — офлайн-канбан

[![CI](https://github.com/ANT0HAA/taskdeck/actions/workflows/ci.yml/badge.svg)](https://github.com/ANT0HAA/taskdeck/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://ant0haa.github.io/taskdeck/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![PWA](https://img.shields.io/badge/PWA-offline--first-5A0FC8?logo=pwa&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

### 🟣 [Открыть живое демо →](https://ant0haa.github.io/taskdeck/)

**Офлайн-first доска задач.** Канбан с колонками, приоритетами, тегами и сроками, который
**полностью работает без сети**, **ставится как приложение** (PWA) и хранит данные локально
в браузере (**IndexedDB**) — без бэкенда и без аккаунтов.

| Светлая тема | Тёмная тема |
|---|---|
| ![Доска](docs/screenshots/board.png) | ![Тёмная тема](docs/screenshots/board-dark.png) |

## Возможности

- **Канбан** из трёх колонок (К выполнению / В работе / Готово) со счётчиками.
- **Задачи**: заголовок, заметка, приоритет (высокий/средний/низкий), срок с подсветкой
  просрочки, теги.
- **Перетаскивание** карточек между колонками (drag-and-drop) **и** кнопки ◀ ▶ — работают
  там, где перетаскивание неудобно (мобильные, клавиатура).
- **Поиск** по тексту и **фильтры** по тегам и приоритету.
- **Тёмная тема** с сохранением выбора (учитывает системную).
- **Экспорт / импорт** доски в JSON (резервная копия и перенос между устройствами).
- **Доступность**: видимый фокус, ARIA-подписи, уважение `prefers-reduced-motion`.

## PWA и офлайн

- **Работает офлайн.** Оболочка приложения кэшируется Service Worker (Workbox), данные
  лежат в IndexedDB — можно открыть и пользоваться без сети. В шапке — индикатор
  онлайн/офлайн, при пропаже сети появляется баннер.
- **Ставится как приложение.** Манифест + иконки: браузер предлагает «Установить», после
  чего TaskDeck открывается в отдельном окне.
- **Обновляется мягко.** При выходе новой версии показывается тост «Доступно обновление»
  с кнопкой — без внезапной перезагрузки.

## Стек

- **React 18 + TypeScript + Vite**, **Tailwind CSS**
- **[vite-plugin-pwa](https://vite-pwa-org.netlify.app/)** (Workbox) — манифест, Service
  Worker, офлайн-кэш
- **[idb](https://github.com/jakearchibald/idb)** — тонкая обёртка над IndexedDB
- **Vitest + Testing Library** (юнит) и **Playwright** (E2E)

Данные и чистая логика доски отделены от UI: `src/lib/board.ts` (перемещение/сортировка),
`src/lib/filters.ts` (поиск/фильтры) и `src/lib/backup.ts` (экспорт/импорт) — чистые функции
без побочных эффектов, `src/lib/db.ts` — слой IndexedDB, `src/lib/useTasks.ts` — React-хук,
который связывает их и пишет изменения оптимистично.

## Локальный запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Сборка и предпросмотр продакшн-версии (с Service Worker):

```bash
npm run build
npm run preview
```

## Тесты

```bash
npm run test:run   # 35 юнит-тестов (Vitest + Testing Library)
npm run test:e2e   # 6 E2E-сценариев (Playwright)
```

E2E покрывают ключевое: загрузку доски, создание задачи, **перемещение с сохранением после
перезагрузки** (проверка IndexedDB), офлайн-баннер и поиск. CI (GitHub Actions) на каждый
пуш гоняет типы, юнит-тесты, сборку и E2E; демо деплоится на GitHub Pages.

## Лицензия

[MIT](LICENSE)
