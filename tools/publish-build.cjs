'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Build beside the final directory. Keep the previous output until the new
// one has completed and passed its entry-file check. Same-volume renames
// avoid copying hundreds of files and work on Windows too.
function publishBuild(destination, build, { required = ['entry.mjs', 'index.html'], validate = () => {} } = {}) {
  destination = path.resolve(destination);
  const parent = path.dirname(destination);
  fs.mkdirSync(parent, { recursive: true });
  const temporary = fs.mkdtempSync(path.join(parent, '.venom-build-'));
  const staged = path.join(temporary, path.basename(destination));
  const backup = path.join(temporary, 'previous');
  let movedOld = false;
  try {
    const result = build(staged);
    for (const file of required) {
      if (!fs.statSync(path.join(staged, file)).isFile()) throw new Error(`Missing build output: ${file}`);
    }
    validate(staged);
    if (fs.existsSync(destination)) { fs.renameSync(destination, backup); movedOld = true; }
    try { fs.renameSync(staged, destination); }
    catch (error) {
      if (movedOld) { fs.renameSync(backup, destination); movedOld = false; }
      throw error;
    }
    movedOld = false; // old output is now obsolete
    return result;
  } finally {
    // If rollback itself failed, keep the backup rather than deleting it.
    if (!movedOld) fs.rmSync(temporary, { recursive: true, force: true });
    else console.error(`Previous build preserved at ${backup}`);
  }
}
module.exports = { publishBuild };
