# Загрузка проекта на GitHub

Архив содержит исходники и оформление. Распакуйте папку `venom-player/`. Не добавляйте `node_modules`, `dist`, `dist-vite`, `.build`, `logs` или локальные ключи. Сохраните скрытые файлы `.github`, `.gitignore`, `.nvmrc`, `.gitattributes` и `.editorconfig`.

## Если репозиторий уже существует

1. Клонируйте свой репозиторий через GitHub Desktop (File → Clone repository) или командой `git clone https://github.com/ilyaugly/venom-player.git`.
2. Скопируйте **содержимое** распакованной папки в локальный клон, заменив одноимённые файлы. Не заменяйте папку `.git`.
3. Просмотрите изменения в GitHub Desktop или `git status --short`. Удалите только заведомо устаревшие файлы оформления; не удаляйте исходники или старые ресурсы, если их назначение неизвестно.
4. Commit to main (или в рабочую ветку) → Push origin. История сохранится. Не используйте force push.

При загрузке через сайт: Add file → Upload files → выберите содержимое архива → Commit changes. Одноимённые файлы заменяются, а старые файлы с другими именами остаются. Для полного проекта предпочтителен Git или GitHub Desktop, чтобы сохранить скрытые файлы и режимы доступа.

## Настройки

- Description: `Modular web video player for VOD and live streaming.`
- Topics: `video-player typescript vite shaka-player hls mpeg-dash iptv streaming`
- Settings → General → Social preview (если доступно): `assets/venom-readme/social-preview.png`.
- Visibility: Private до проверки прав на исходный код и графику. См. `NOTICE.md`.

## Локальный запуск

Node.js 22.12+ и npm. Windows: `BUILD.bat`. Linux: `sh build.sh`. В терминале можно выполнить `npm install`, затем `npm run demo`.

Не добавляйте собственную лицензию, пока не проверены лицензии исходного кода. Полная производственная сборка требует доступа к npm registry.
