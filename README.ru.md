<p align="center"><img src="assets/venom-readme/header.jpg" alt="Venom Player" width="100%"></p>

<p align="center"><a href="README.md">English</a> · <strong>Русский</strong> · <a href="README.uk.md">Українська</a></p>

<p align="center"><strong>Веб-видеоплеер для видео по запросу и прямых трансляций. TypeScript, Vite и Shaka Player.</strong></p>

<p align="center"><img src="assets/venom-readme/edition.svg" alt="1.0.0-beta · Shaka 5.3.6 · 7 skins · 20 feature IDs" width="100%"></p>

[Воспроизведение](#воспроизведение) · [Скины](#скины) · [Сборка](#сборка) · [Подключение](#подключение) · [Плагины](#плагины) · [Архитектура](#архитектура)

> Бета-версия. Совместимость с браузерами и потоками необходимо проверить перед использованием.

## Воспроизведение

- **Форматы:** HLS и MPEG-DASH через Shaka; MP4 через нативный video-элемент.
- **Прямой эфир:** Live, управление DVR и сценарии IPTV.
- **Дорожки:** Адаптивный битрейт, выбор качества, аудиодорожки, субтитры и их оформление.
- **Сериалы:** Сезоны, серии, поиск в плейлисте, автопереход, пропуск вступления и продолжение просмотра.
- **Управление:** Скорость, полноэкранный режим, PiP, Chromecast, горячие клавиши и подсветка.
- **Реклама:** Интеграция VAST/VMAP в восстановленном runtime.
- **P2P / DRM:** Дополнительные фабрики Shaka; требуют явной настройки со стороны приложения.

## Скины

![ruclassic, venom, classic, modern, metro, simple, tuber](assets/venom-readme/skins.svg)

Семь встроенных скинов. В локальном демо есть переключатель скинов и пример плейлиста с сезонами и сериями. Реальные скриншоты можно добавить после запуска в браузере.

## Сборка

Требуются Node.js 22.12+ и npm. В Windows запустите `BUILD.bat`, в Linux выполните `sh build.sh`. Оба сценария запускают сборку и демо. Сборщик установит недостающие зависимости и сохранит журналы в `logs/`.

Или выполните из корня проекта:

```sh
npm install
npm run demo
```

`npm run demo` собирает плеер и открывает локальное демо. `npm start` запускает сервер готовой сборки на localhost (порт по умолчанию 8787). Для запуска без открытия браузера задайте `VENOM_NO_OPEN=1`. Демо использует HLS-поток Apple Bip Bop.

| Команда | Назначение |
| --- | --- |
| `npm run build` | Сборка Vite/Shaka. |
| `npm start` | Сервер готовой сборки. |
| `npm test` | Подготовка исходников, проверка типов, SDK и регрессионные тесты. |
| `npm run release:shaka` | Проверка провайдера, сборка и аудит медиабандла. |
| `npm run clean` | Очистка результатов сборки и тестов. |

## Подключение

Разместите **содержимое** `dist-vite/` в каталоге `/player/` на веб-сервере, сохранив структуру файлов. Входной файл `entry.mjs` подключается как ES-модуль.

```html
<div id="player" style="width:100%;aspect-ratio:16/9"></div>
<script type="module">
  import { loadVenomNative } from '/player/entry.mjs';

  const api = await loadVenomNative({ publicPath: '/player/' });
  const player = api.make({
    container: document.querySelector('#player'),
    publicPath: '/player/',
    theme: 'ruclassic',
    source: { hls: '/video/master.m3u8' }
  });
</script>
```

Другие варианты источника:

```js
// MPEG-DASH
source: { dash: '/video/manifest.mpd' }
// MP4
source: { file: { 720: '/video/example.mp4' } }
```

Перед удалением контейнера вызовите `player.destroy()`. Используйте медиаисточники, на распространение которых у вас есть права.

## Плагины

Plugin SDK API 1 предоставляет типизированные манифесты, управление жизненным циклом, 7 UI-слотов и 20 известных идентификаторов функций. Доступность зависит от профиля сборки. Плагины исполняются как доверенный JavaScript, без песочницы.

```js
if (player.features.available().includes('ambient-light')) {
  player.features.disable('ambient-light');
  player.features.enable('ambient-light');
}
```

Сборка локального пакета SDK:

```sh
npm run pack:sdk
```

[Документация Plugin SDK](sdk/README.md) · [Пример плагина](sdk/examples/pause-control.mts) · [Публичные типы](types/venom-player.d.ts)

### Профили сборки

```sh
npm run build:profile -- full
npm run build:profile -- minimal
npm run build:profile -- custom ambient-light,notifications external
```

`full` включает все предусмотренные профилем функции; `minimal` исключает оформление субтитров и подсветку. В примере `custom` исключаются подсветка и уведомления, CSS выносится в отдельные файлы. Общий код может оставаться в сборке.

## Архитектура

![Архитектура](assets/venom-readme/architecture-ru.svg)

Сборщик связывает восстановленный runtime и типизированные модули, затем Vite упаковывает провайдер Shaka. Схема отражает назначение исходников, а не полный граф вызовов.

| Каталог | Назначение |
| --- | --- |
| `src/standalone/` | Runtime, фабрики скинов и CSS-модули |
| `src/typed/` | Публичный API, медиа, UI, функции и рекламные модули |
| `integrations/` | Провайдер Shaka, дополнительные фабрики P2P и DRM |
| `sdk/` | Контракты и пример плагина |
| `tools/` | Линковщик, профили сборки, аудиты и launcher |
| `tests/` | Регрессионные тесты и проверки типов |

## Исходники и распространение

Проект содержит восстановленный и изменённый код. В метаданных исходного архива указана ISC, но подтверждённых лицензий и сведений об авторстве нет. Перед публикацией или распространением ознакомьтесь с [NOTICE.md](NOTICE.md).

---

<p align="right"><sub>Сопровождение: <a href="https://github.com/ilyaugly">ilyaugly</a> · <a href="https://ilyaugly.dev">ilyaugly.dev</a></sub></p>
