'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const generated = ['dist', 'dist-vite', 'dist-independent-modules', '.build', '.typed-build', 'test-results', 'playwright-report', 'coverage'];
for (const name of generated) fs.rmSync(path.join(root, name), { recursive: true, force: true });
// Keep logs and .venom-build-* rollback backups: they may be needed after a failed build.
