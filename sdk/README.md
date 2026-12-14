# Venom Player Plugin SDK (API 1)

Локальный ESM-пакет, не опубликованный в npm registry. Не включает плеер и не имеет внешних зависимостей.

Из корня Venom выполните `npm run pack:sdk`, затем в проекте плагина `npm install /путь/к/venom-player-plugin-sdk-1.0.0.tgz`.

```ts
import {definePlugin} from '@venom-player/plugin-sdk';
export default definePlugin({
  id: 'my-pause',
  setup(player, scope) {
    scope.registerUI({
      id: 'my-pause.button', slot: 'controls.end', order: 20,
      render({document, defer}) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Пауза';
        const pause = () => player.pause();
        button.addEventListener('click', pause);
        defer(() => button.removeEventListener('click', pause));
        return button;
      }
    });
  }
});
```

Передайте объект в `player.usePlugin(plugin)` или `player.loadPlugins([...])` с манифестом и локальным import(). `player.removePlugin(id)` удаляет плагин. `definePlugin` и `defineLazyPlugin` — типизированные identity helpers, а не второй загрузчик. Проверка манифеста, зависимостей и откат остаются в ядре.

Экспорт: `PLUGIN_API_VERSION`, `UI_SLOTS`, `FEATURE_IDS`, типы Player, PlayerPlugin, PluginScope, PluginManifest, PluginDefinition, PlayerEventMap, PlayerOptions, FeatureId, UIContribution, UIMountContext и связанные типы. `FEATURE_IDS` — полный список известных функций, а `player.features.available()` — доступные в текущей сборке.

Плагины — доверенный JS, не песочница. `setup` синхронный; каждый `render` возвращает новый отсоединённый HTMLElement. `scope.defer` и `scope.listen` управляют ресурсами плагина; `render`-контекст `defer` управляет ресурсами конкретного монтажа. При замене core UI создаётся заново; публичные `player.on/once/off` привязаны к текущему core, автоматическое восстановление произвольных подписок после renew не гарантировано. Внешний HTML не получает автоматически полный дизайн скина; settings предоставляет штатную оболочку. Не используйте внутренние `_settings` и CSS-классы как стабильное расширение SDK.
