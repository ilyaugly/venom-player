#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo 'Требуется Node.js 22.12 или новее.' >&2
  exit 1
fi
if [ "$#" -eq 0 ]; then
  set -- build-demo --yes
fi
exec node tools/launcher.cjs "$@"
