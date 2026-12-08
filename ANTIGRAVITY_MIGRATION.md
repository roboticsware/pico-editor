# Antigravity → Claude Code 마이그레이션 인수인계 문서 (`pico-editor`)

> 작성일: 2026-12-08  
> 이 문서는 Antigravity 에이전트가 `C:\dev\pico-editor` 저장소에서 수행한 작업 이력과 컨텍스트를 Claude Code가 이어받아 작업할 수 있도록 정리한 인수인계 문서입니다.

---

## 1. 프로젝트 개요 & 기술 스택
- **프로젝트**: **Pico Editor** — Raspberry Pi Pico 및 ESP32 / ESP32-S3용 블록(Blockly) + 텍스트(MicroPython) 하이브리드 코딩 IDE (Web / Electron / Android 지원)
- **로컬 경로**: `C:\dev\pico-editor` (리모트: `https://github.com/roboticsware/pico-editor.git`)
- **활성 브랜치**: `esp32_flash` (`origin/esp32_flash`)
- **기술 스택**:
  - Frontend: Vue 3 (`^3.5.26`), TypeScript, Vite, Pinia, Vue Router, vue-i18n (`ko.json`, `en.json` 등), Ionic Vue (`^8.7.17`)
  - Editor: Blockly (`^12.3.1`), CodeMirror 6 (`@codemirror/lang-python`)
  - Hardware / AI: `esptool-js`, Web Serial / WebSocket / BLE (`@capacitor-community/bluetooth-le`), `@mediapipe/tasks-vision` (PC-Side HandLandmarker)
  - Multi-platform: Capacitor 8 (`@capacitor/android`, `@capacitor-community/electron`)

---

## 2. 빌드·실행·배포 방법 (Windows / PowerShell)
- **요구 환경**: Node.js `^20.19.0 || >=22.12.0`
```powershell
cd C:\dev\pico-editor
npm run dev                  # 웹 개발 서버 (Vite)
npm run type-check           # vue-tsc --build
npm run build                # 타입 체크 + 웹 빌드
npm run electron:build       # Electron용 빌드 + cap copy
npm run electron:make:win    # Windows Electron 패키징
npm run electron:publish     # dotenv 기반 자동 배포
npm run android:build        # Android 빌드 및 sync
```

---

## 3. Antigravity 수행 작업 이력

### 2026-02-25 (대화 `37794f84`, `10c59c55`, `49dfe3b7`, `dae51c5b`, `dc00527a`)
1. **블록 코딩 난이도 모드(초급/중급) 구현** (`37794f84`, 커밋 `60d6068`)
   - `modeStore`에 `difficulty` (`beginner` 자연어 / `intermediate` 파이썬 문법) 상태 및 `localStorage` 영속화 추가.
   - `src/blocks/common/basic/definitions.ts`, `index.ts`, `src/blocks/loader.ts`에서 `Blockly.Msg` 동적 머지 구현.
   - `NavBar.vue`에 🐣/🐍 토글 버튼 추가 및 페이지 리로드 없이 워크스페이스 재직렬화로 블록 텍스트 핫스왑 구현.
2. **보드 연결 UX 개선** (`10c59c55`)
   - `SetupGuideModal` 자동 감지 폴링, `NavBar` WiFi 우선순위 처리, Store 연결 해제 감지 수정, 레거시 `handleSwitchToWireless` 제거.
3. **펌웨어 플래싱 + 필수 라이브러리 설치 2단계 플로우** (`dae51c5b`, `49dfe3b7`)
   - `src/utils/firmware-flash.ts`, `SetupGuideModal.vue`, `src/constants/libraries.ts`, `ko.json`/`en.json` 수정.
   - Electron(60%에서 중간 확인 화면) 및 Web(포트 선택 안내 화면) 각각의 라이브러리 주입 핸들러 구현 및 `neosoco.py` 누락 점검.
4. **Pygame Zero 모드(Electron 전용) & Pico 컨트롤러 연동** (`dc00527a`)
   - `Capacitor.getPlatform() === 'electron'` 기반으로 `pygame` 모드를 Electron 전용 노출(`src/constants/modes.ts`, `modeStore.ts`).
   - `toolbox_pygame.ts`, `generator_pygame.ts` 추가 및 Electron 메인 프로세스(`electron/index.ts`)에서 시리얼 해제 → `pgzrun` 실행 → 종료 후 시리얼 재연결 + `electron/assets/pico_controller.py` 연동.

### 2026-05-07 (대화 `c8d3a9a4`, 커밋 `5eebb83` ~ `661cfb6`)
5. **ESP32 / ESP32-S3 지원 및 `espzero` 다중 파일 패키지 번들/업로드**
   - `src/constants/libraries.ts`에 `targetFamily` (`'pico' | 'esp32' | 'all'`), `isPackage`, `packageFiles` 도입.
   - `public/assets/libs/espzero/`(및 `profiles/`)에 `espzero` 패키지 번들링.
   - `src/utils/firmware-flash.ts`의 `injectLibraries`가 보드 패밀리별로 필터링하고, 패키지형 라이브러리는 보드 내 `os.mkdir()`로 하위 디렉토리를 생성하며 다중 파일 업로드하도록 확장.
6. **ESP32-S3 듀얼 모드 AI Vision 아키텍처 구현** (`661cfb6`)
   - `CameraViewer.vue` 우측 패널 추가.
   - `SerialTransport.ts` 및 `WebSocketTransport.ts`에서 일반 REPL 텍스트를 깨뜨리지 않고 JPEG 바이너리 프레임(`FF D8` ~ `FF D9`)을 인터셉트·디코딩하는 프로토콜 구현.
   - `@mediapipe/tasks-vision` 기반 `ai-engine.ts`(HandLandmarker) 구현 및 `__pc_ai_data` REPL 주입.
   - Blockly **AI Vision (ESP32-S3)** 카테고리 추가 (PC Vision: `espzero.vision.start_stream_to_pc()` / Device Vision: 온디바이스 TFLite 추론 블록).

---

## 4. 주요 설계 결정·주의사항·알려진 이슈
- **미커밋 작업 파일 존재 (`git status`)**:
  현재 `esp32_flash` 브랜치에 아래 파일들이 수정된 채 미커밋 상태입니다. 작업 전 반드시 `git diff`로 내용을 확인하세요.
  - `src/blocks/common/basic/generators.ts`
  - `src/components/BlocklyCanvas.vue`
  - `src/components/NavBar.vue`
  - `src/locales/en.json`, `src/locales/ko.json`
  - `src/store`
- **`espzero` 에셋 동기화 주의**: `C:\dev\espzero`가 최근(2026-11~12월) `0.1.2`로 구조 리팩터링(`espzero/` 패키지 레이아웃) 및 기능 추가가 이루어졌으므로, `public/assets/libs/espzero/`의 번들 파일이 구버전(2026-05 기준)일 가능성이 높습니다. ESP32 플래싱/업로드 작업 시 최신 `C:\dev\espzero`와 동기화 여부를 확인하세요.
- **Pygame Zero 모드**: 시스템 PATH에 `python` 및 `pgzero`가 설치되어 있음을 전제합니다.

---

## 5. 미완료 작업 / 다음 할 일
- `esp32_flash` 브랜치의 미커밋 변경사항 검증 및 커밋/병합.
- 난이도 모드(초급/중급)를 기본 블록 외 다른 카테고리(NeoSoCo, LED, ESP32 등)로 확장.
- 펌웨어 플래싱 + 라이브러리 설치 전체 플로우의 Electron/Web E2E 실기기 검증.
- `public/assets/libs/espzero/`를 최신 `C:\dev\espzero` 버전과 동기화.

---

## 6. 사용자 선호 및 작업 규칙
- **즉시 적용**: Fast 모드에서는 확인/리뷰를 묻지 말고 코드 변경을 즉시 적용.
- **최소 변경 원칙**: 문제 해결 시 변경 범위를 최소화.
- **근본적·통합적 해결**: Web/Electron/Android 멀티플랫폼 및 보드 패밀리(Pico/ESP32) 구조를 고려한 통합적 해결 선호.
