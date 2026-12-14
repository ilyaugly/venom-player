<p align="center"><img src="assets/venom-readme/header.jpg" alt="Venom Player" width="100%"></p>

<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <strong>Українська</strong></p>

<p align="center"><strong>Вебвідеоплеєр для відео за запитом і прямих трансляцій. TypeScript, Vite та Shaka Player.</strong></p>

<p align="center"><img src="assets/venom-readme/edition.svg" alt="1.0.0-beta · Shaka 5.3.6 · 7 skins · 20 feature IDs" width="100%"></p>

[Відтворення](#відтворення) · [Скіни](#скіни) · [Збірка](#збірка) · [Підключення](#підключення) · [Плагіни](#плагіни) · [Архітектура](#архітектура)

> Бета-версія. Сумісність із браузерами та потоками потрібно перевірити перед використанням.

## Відтворення

- **Формати:** HLS і MPEG-DASH через Shaka; MP4 через нативний елемент video.
- **Прямий ефір:** Live, керування DVR та сценарії IPTV.
- **Доріжки:** Адаптивний бітрейт, вибір якості, аудіодоріжки, субтитри та їх оформлення.
- **Серіали:** Сезони, серії, пошук у списку відтворення, автоперехід, пропуск вступу та продовження перегляду.
- **Керування:** Швидкість, повноекранний режим, PiP, Chromecast, гарячі клавіші та підсвічування.
- **Реклама:** Інтеграція VAST/VMAP у відновленому runtime.
- **P2P / DRM:** Додаткові фабрики Shaka; потребують явного налаштування з боку застосунку.

## Скіни

![ruclassic, venom, classic, modern, metro, simple, tuber](assets/venom-readme/skins.svg)

Сім вбудованих скінів. У локальному демо є перемикач скінів і приклад списку відтворення із сезонами та серіями. Справжні знімки екрана можна додати після запуску в браузері.

## Збірка

Потрібні Node.js 22.12+ та npm. У Windows запустіть `BUILD.bat`, у Linux виконайте `sh build.sh`. Обидва сценарії запускають збірку та демо. Збирач встановить відсутні залежності та збереже журнали в `logs/`.

Або виконайте з кореня проєкту:

```sh
npm install
npm run demo
```

`npm run demo` збирає плеєр і відкриває локальне демо. `npm start` запускає сервер готової збірки на localhost (типовий порт 8787). Щоб не відкривати браузер, задайте `VENOM_NO_OPEN=1`. Демо використовує HLS-потік Apple Bip Bop.

| Команда | Призначення |
| --- | --- |
| `npm run build` | Збірка Vite/Shaka. |
| `npm start` | Сервер готової збірки. |
| `npm test` | Підготовка джерел, перевірка типів, SDK та регресійні тести. |
| `npm run release:shaka` | Перевірка провайдера, збірка й аудит медіабандла. |
| `npm run clean` | Очищення результатів збірки та тестів. |

## Підключення

Розмістіть **вміст** `dist-vite/` у каталозі `/player/` на вебсервері, зберігши структуру файлів. Вхідний файл `entry.mjs` підключається як ES-модуль.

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

Інші варіанти джерела:

```js
// MPEG-DASH
source: { dash: '/video/manifest.mpd' }
// MP4
source: { file: { 720: '/video/example.mp4' } }
```

Перед видаленням контейнера викличте `player.destroy()`. Використовуйте медіаджерела, на поширення яких маєте права.

## Плагіни

Plugin SDK API 1 надає типізовані маніфести, керування життєвим циклом, 7 UI-слотів і 20 відомих ідентифікаторів функцій. Доступність залежить від профілю збірки. Плагіни виконуються як довірений JavaScript, без пісочниці.

```js
if (player.features.available().includes('ambient-light')) {
  player.features.disable('ambient-light');
  player.features.enable('ambient-light');
}
```

Збірка локального пакета SDK:

```sh
npm run pack:sdk
```

[Документація Plugin SDK (російською)](sdk/README.md) · [Приклад плагіна](sdk/examples/pause-control.mts) · [Публічні типи](types/venom-player.d.ts)

### Профілі збірки

```sh
npm run build:profile -- full
npm run build:profile -- minimal
npm run build:profile -- custom ambient-light,notifications external
```

`full` включає всі передбачені профілем функції; `minimal` виключає оформлення субтитрів і підсвічування. У прикладі `custom` виключено підсвічування та сповіщення, CSS винесено в окремі файли. Спільний код може залишатися у збірці.

## Архітектура

![Архітектура](assets/venom-readme/architecture-uk.svg)

Збирач зв’язує відновлений runtime і типізовані модулі, після чого Vite пакує провайдер Shaka. Схема показує призначення джерел, а не повний граф викликів.

| Каталог | Призначення |
| --- | --- |
| `src/standalone/` | Runtime, фабрики скінів і CSS-модулі |
| `src/typed/` | Публічний API, медіа, UI, функції та рекламні модулі |
| `integrations/` | Провайдер Shaka, додаткові фабрики P2P і DRM |
| `sdk/` | Контракти та приклад плагіна |
| `tools/` | Компонувальник, профілі збірки, аудити та launcher |
| `tests/` | Регресійні тести й перевірки типів |

## Джерела та поширення

Проєкт містить відновлений і змінений код. У метаданих вихідного архіву вказано ISC, але підтверджених ліцензій і відомостей про авторство немає. Перед публікацією або поширенням ознайомтеся з [NOTICE.md](NOTICE.md).

---

<p align="right"><sub>Супровід: <a href="https://github.com/ilyaugly">ilyaugly</a> · <a href="https://ilyaugly.dev">ilyaugly.dev</a></sub></p>
