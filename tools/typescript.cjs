'use strict';

// Prefer the project's pinned compiler. A globally installed compiler is useful
// for offline source audits, but production and CI should install dependencies.
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function loadTypeScript() {
  try {
    return require('typescript');
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    try {
      const windows = process.platform === 'win32';
      const root = execFileSync(windows ? 'npm.cmd' : 'npm', ['root', '-g'], {
        encoding: 'utf8',
        shell: windows
      }).trim();
      return require(path.join(root, 'typescript'));
    } catch (cause) {
      throw new Error('TypeScript is unavailable. Run npm install in the project.', { cause });
    }
  }
}

module.exports = loadTypeScript();
