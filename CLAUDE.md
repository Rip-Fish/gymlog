# gymlog — Soo의 개인 안드로이드 운동 기록 앱

- 스택: Capacitor 7 + 바닐라 JS(`src/main.js`, `src/styles.css`) → esbuild 번들(`./build.sh` → `www/`).
- 디자인: Nike 뼈대 + 네온 그린(#39FF14), 다크 전용. 목업 캔버스: https://claude.ai/artifact/Pw9xEuw7rX2ZQomCxPJ791
- 데이터: 폰 안 Preferences 키 `db` 한 덩어리(JSON). 진행 중 운동은 `db.draft`, 저장된 운동은 `db.sessions`.
- 휴식 알림: LocalNotifications 예약(id 1001), 채널 `rest-vibrate`(무음 진동) / `rest-sound`.

## 화면·기능만 바꿀 때 (자동 업데이트, 재설치 없음)
1. `src/main.js`의 `APP_VERSION`을 올린다 (예: 1.0.1).
2. `./release.sh 1.0.1` → `updates/bundles/1.0.1.zip`, `updates/manifest.json` 생성.
3. 커밋 후 main에 push. 앱은 켤 때 manifest를 확인해 받아 두고, 다음 실행 때 적용.

## 네이티브(플러그인, 권한, 아이콘)를 바꿀 때
- `npx cap sync android` 후 `cd android && ./gradlew assembleRelease` (서명 키는 저장소 밖에 보관, 환경변수 GYMLOG_KEYSTORE / GYMLOG_STORE_PASS / GYMLOG_KEY_PASS).
- versionCode를 올리고 같은 키로 서명해야 덮어 설치되고 기록이 유지된다.
- 서명 키(gymlog.jks)는 절대 이 공개 저장소에 올리지 않는다.
