#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node.js 또는 npm이 없습니다. Ubuntu 패키지로 설치합니다."
  sudo apt-get update
  sudo apt-get install -y nodejs npm
fi

if [ ! -d "node_modules" ] || ! npm ls --omit=dev >/dev/null 2>&1; then
  echo "설치되지 않은 npm 의존성이 있어 설치합니다."
  npm install
else
  echo "npm 의존성이 이미 설치되어 있습니다."
fi

npm start
