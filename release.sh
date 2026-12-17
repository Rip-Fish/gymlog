#!/bin/sh
# 화면/기능 업데이트 배포: ./release.sh 1.0.1
# src/main.js 의 APP_VERSION 을 먼저 같은 번호로 올린 뒤 실행.
set -e
cd "$(dirname "$0")"
V="$1"; [ -n "$V" ] || { echo "usage: ./release.sh <version>"; exit 1; }
grep -q "APP_VERSION = '$V'" src/main.js || { echo "src/main.js APP_VERSION 이 $V 가 아님"; exit 1; }
./build.sh
mkdir -p updates/bundles
rm -f "updates/bundles/$V.zip"
(cd www && zip -qr "../updates/bundles/$V.zip" .)
printf '{"version":"%s","url":"https://raw.githubusercontent.com/Rip-Fish/gymlog/main/updates/bundles/%s.zip"}\n' "$V" "$V" > updates/manifest.json
echo "ready: updates/manifest.json -> $V (커밋 후 main 에 push 하면 앱이 다음 실행 때 받음)"
