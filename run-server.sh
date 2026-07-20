#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

echo "Monthly Planner 서버를 준비합니다."

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js가 설치되어 있지 않습니다."
  echo "Ubuntu 24.04 예시: sudo apt update && sudo apt install -y nodejs npm"
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "npm이 설치되어 있지 않습니다."
  echo "Ubuntu 24.04 예시: sudo apt update && sudo apt install -y npm"
  exit 1
fi

NODE_MAJOR="$(node -p "Number(process.versions.node.split('.')[0])")"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Node.js 18 이상이 필요합니다. 현재 버전: $(node -v)"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "node_modules가 없습니다. 의존성을 설치합니다."
  npm install
fi

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  echo ".env가 없어 .env.example을 복사합니다."
  cp .env.example .env
fi

if [ ! -f "db.config.js" ] && [ -f "db.config.example.js" ]; then
  echo "db.config.js가 없어 db.config.example.js를 복사합니다. MySQL 접속 정보를 확인해주세요."
  cp db.config.example.js db.config.js
fi

echo "서버를 시작합니다: http://localhost:${PORT:-3000}"
npm start
