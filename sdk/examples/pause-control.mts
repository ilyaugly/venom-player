import {definePlugin} from '../index.js';

// The same contribution works with every skin that provides controls.end.
// This example deliberately uses no player internals or theme CSS selectors.
export default definePlugin({
  id: 'example-pause',
  setup(player, scope) {
    scope.registerUI({
      id: 'example-pause.button', slot: 'controls.end', order: 20,
      render({document, defer}) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Пауза';
        button.setAttribute('aria-label', 'Приостановить воспроизведение');
        const onClick = () => player.pause();
        button.addEventListener('click', onClick);
        defer(() => button.removeEventListener('click', onClick));
        return button;
      }
    });
    scope.registerUI({
      id: 'example-pause.settings', slot: 'settings', title: 'Пауза',
      render({document}) {
        const text = document.createElement('p');
        text.textContent = 'Дополнительная кнопка паузы в панели управления.';
        return text;
      }
    });
  }
});
