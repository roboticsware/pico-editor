# CLAUDE.md — Antigravity → Claude Code 통합 인수인계 문서 (`pico-editor`)

- **작성일**: 2026-12-09 (Windows 측 `ANTIGRAVITY_MIGRATION.md` `2026-12-08` 내용 통합)
- **리모트 저장소**: `https://github.com/roboticsware/pico-editor.git`
- **작업 환경 구분**:
  - **macOS (현재 작업 환경)**: `/Users/comseong/dev/vue/pico-editor`
    - 체크아웃 브랜치: `pygame_zero` (최신 커밋 `a881fa3`)
    - Antigravity 대화 이력: 15건 / 7,811스텝 (최근 대화 `2026-02-20 05:43:14`)
  - **Windows**: `C:\dev\pico-editor` (연관 패키지 `C:\dev\espzero`)
    - 활성 브랜치: `esp32_flash` (`origin/esp32_flash`, 최신 커밋 `57608d2`)
    - Antigravity 주요 대화 이력: 6건 (`2026-02-25` · `2026-05-07`)

---

## 1. 프로젝트 개요

### 목적
**Pico Editor**는 Raspberry Pi Pico(Pico, Pico W, Pico 2, Pico 2 W), 파생 하드웨어 보드(SoCo Pico, Rauf 등), 그리고 `esp32_flash` 브랜치에서 확장된 **ESP32 / ESP32-S3**을 대상으로 **Blockly 블록 코딩**과 **CodeMirror Python(MicroPython) 텍스트 코딩**을 동시에 지원하는 하이브리드 IDE입니다.
- **멀티플랫폼 지원**: Web(PWA, Vercel 데모 배포), Desktop(Electron, `@capacitor-community/electron`), Mobile Tablet(Android, Capacitor 8)
- **멀티 연결(Transport) 지원**: Web Serial / Electron Serial / Android USB Serial, Wi-Fi WebREPL(`ws://192.168.4.1`), BLE UART(`BleTransport`)
- **Pygame Zero 모드 (`pygame_zero` 브랜치)**: Electron 데스크톱 환경 전용으로 번들된 Python 실행기(`pgzrunner`) 또는 로컬 Python `pgzero` 환경을 통해 Pico를 컨트롤러로 사용하는 Pygame Zero 게임 제작 지원
- **ESP32-S3 듀얼 모드 AI Vision (`origin/esp32_flash` 브랜치)**: PC 측 MediaPipe HandLandmarker 스트리밍과 온디바이스 TFLite 추론 블록 지원

### 주요 기술 스택
- **Frontend / UI**: Vue 3 (`^3.5.26`), TypeScript (`~5.9.3`), Vite (`^7.3.0`), Pinia (`^3.0.4`), Vue Router (`^4.6.4`), Ionic Vue (`^8.7.17`), `splitpanes`, `vue-i18n` (`ko`/`en`), `lucide-vue-next`
- **에디터**: `blockly` (`^12.3.1`), `codemirror` (`^6.0.2`, `@codemirror/lang-python`, `@codemirror/theme-one-dark`)
- **네이티브 / 하이브리드**: Capacitor 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor-community/electron`, `@capacitor-community/bluetooth-le`, `@capgo/capacitor-wifi`, `capacitor-native-settings`, `@capacitor/filesystem`, `@capacitor/share` 등)
- **Pygame Zero Runner (Electron / `pygame_zero`)**: Python 3.10+, `pgzero`, `pgzhelper-rw`, `pygame`, `pyserial`, PyInstaller (`electron/assets/bin/pgzrunner`)
- **Hardware / AI (`origin/esp32_flash`)**: `esptool-js`, `@mediapipe/tasks-vision` (PC-Side HandLandmarker)
- **라이선스**: AGPL-3.0-only

### 연관 레포 및 참고 대상
- 본 프로젝트는 단일 Git 레포지토리(`pico-editor`)로 관리됩니다.
- **Windows 측 연관 저장소**: `C:\dev\espzero` — ESP32/ESP32-S3용 MicroPython 패키지(`espzero`) 원본 저장소로, `public/assets/libs/espzero/` 번들 에셋과 동기화가 필요합니다.
- **외부 참고 자료**: `EduBlocks` 구조(Blockly 커스텀 블록 UX 참조), `pylib_neobot` API(→ `public/assets/libs/neosoco.py`로 `picozero` 기반 포팅), `picozero` 레시피 문서.

---

## 2. 디렉토리 구조 및 핵심 파일

### 현재 체크아웃(`pygame_zero`, macOS) 기준 구조
```text
pico-editor/
├── src/
│   ├── App.vue                         # 앱 루트, 테마/모바일/플랫폼 초기화
│   ├── main.ts                         # Vue, Ionic, Pinia, i18n 진입점
│   ├── views/HomeView.vue              # Blockly + Python 에디터 + 터미널 분할 화면
│   ├── components/
│   │   ├── NavBar.vue                  # 상단 바(모드 선택, 난이도 토글, 연결, 실행/정지, 저장, 업데이트 확인)
│   │   ├── BlocklyEditor.vue           # Blockly 래퍼
│   │   ├── BlocklyCanvas.vue           # Blockly 워크스페이스, 카테고리 스타일, 툴박스 관리
│   │   ├── PythonCodeViewer.vue        # CodeMirror 기반 Python 코드 뷰어/에디터(폰트 확대/축소)
│   │   ├── RightPanel.vue              # 우측 패널(코드 뷰어 + 터미널)
│   │   ├── TerminalLog.vue             # REPL/실행 로그 터미널(복사/지우기)
│   │   ├── ModeSelectModal.vue         # 코딩 모드 선택 모달 (isElectronOnly 필터링 포함)
│   │   ├── SetupGuideModal.vue         # Pico 펌웨어 플래싱 + boot.py/라이브러리 설치 마법사
│   │   ├── BleDeviceModal.vue          # 커스텀 BLE 기기 스캔 및 연결 모달
│   │   └── LibManager.vue              # Pico 내장 라이브러리 및 .lib_manifest.json 관리
│   ├── blocks/
│   │   ├── loader.ts                   # 모드별 블록/생성기/i18n/난이도(beginner/intermediate) 로더
│   │   ├── common/basic/               # 공통 Python/Basic 블록
│   │   ├── socopico/neosoco/           # SoCo Pico(NeoSoCo) 블록
│   │   ├── rauf/led/                   # Rauf 블록 (origin/esp32_flash에서는 esp32s3/led로 전환)
│   │   ├── rpipico/pico_led/           # RPi Pico 블록
│   │   └── pygame/game/                # Pygame Zero 블록 (definitions, generators, toolbox, index)
│   ├── stores/
│   │   ├── serialStore.ts              # Pico 연결/REPL 실행/라이브러리 검사·설치/Pygame 실행 제어
│   │   ├── projectStore.ts             # 프로젝트 JSON 저장/불러오기 (Android/Electron/Web 분기)
│   │   ├── modeStore.ts                # 현재 코딩 모드, 난이도(beginner/intermediate), 플랫폼 필터링
│   │   ├── codeStore.ts                # Blockly ↔ Python 코드 동기화
│   │   ├── deviceStore.ts              # 연결된 기기 정보 및 무선 선호(wifi/ble) 상태
│   │   ├── logStore.ts                 # 터미널 로그 상태
│   │   ├── langStore.ts                # 다국어(ko/en) 상태
│   │   └── themeStore.ts               # 다크/라이트 테마 상태
│   ├── utils/
│   │   ├── connection/
│   │   │   ├── ConnectionManager.ts    # Transport 추상화 매니저
│   │   │   ├── SerialTransport.ts      # Web / Electron Serial 전송 계층
│   │   │   ├── AndroidSerialTransport.ts
│   │   │   ├── WebSocketTransport.ts   # WebREPL 통신
│   │   │   └── BleTransport.ts         # BLE UART 통신
│   │   ├── firmware-flash.ts           # UF2 플래싱 및 injectLibraries() 통합 로직
│   │   ├── serial.ts                   # 저수준 시리얼/reconnect 유틸
│   │   └── code-sanitizer.ts           # Blockly 생성 코드 정리 (튜플 이중 괄호 보존 처리)
│   ├── constants/
│   │   ├── modes.ts                    # AVAILABLE_MODES ('socopico', 'rauf', 'rpipico', 'pygame')
│   │   └── libraries.ts                # 라이브러리 버전/파일 매니페스트 정의
│   └── locales/{ko,en}.json            # 다국어 번역 리소스
├── electron/
│   ├── package.json                    # Electron 전용 빌드/패키징 스크립트 (v0.0.3)
│   ├── electron-builder.config.json
│   ├── src/
│   │   ├── index.ts                    # Electron 메인 진입점
│   │   ├── setup.ts                    # 윈도우 설정, 자동 시리얼/커스텀 BLE 기기 선택 처리
│   │   ├── ipcHandlers.ts              # 파일 저장/열기, Pygame Zero 실행(pgzrunner), 업데이트 IPC
│   │   ├── preload.ts                  # FileOps 등 렌더러 브리지
│   │   └── services/firmwareService.ts # Electron 측 펌웨어 복사 서비스
│   └── assets/
│       ├── pico_controller.py          # Pygame Zero용 Pico 시리얼 컨트롤러 헬퍼
│       ├── python/game_runner.py       # Pygame Zero 실행 엔트리 스크립트
│       └── bin/pgzrunner/              # PyInstaller로 빌드된 macOS용 실행 바이너리
├── public/assets/
│   ├── firmwares/*.uf2                 # Pico / Pico 2 / Pico W / Pico 2 W MicroPython v1.27.0 및 flash_nuke.uf2
│   └── libs/                           # neosoco.py, picozero.py, nec.py, ble_uart.py, boot_wifi.py, boot_ble.py, webrepl_cfg.py
├── docs/
│   ├── PYGAME_ZERO_RUNNER.md           # pgzrunner 빌드 및 크로스플랫폼 안내
│   └── WIFI_SETUP.md                   # Pico W Wi-Fi / WebREPL 설정 가이드
├── android/                            # Capacitor Android 프로젝트
├── capacitor.config.ts
├── package.json
└── vite.config.ts
```

### `origin/esp32_flash` 브랜치(Windows 측 작업)에만 존재하는 주요 추가/변경 파일
`git pull`/`fetch`를 통해 리모트 `origin/esp32_flash`(`57608d2`)에 아래 파일들이 반영되어 있습니다(현재 macOS `pygame_zero` 워킹 트리에는 체크아웃되어 있지 않음):
- `ANTIGRAVITY_MIGRATION.md`: Windows 측 Antigravity 인수인계 문서 원본 (`57608d2`)
- `src/components/CameraViewer.vue`: 우측 패널 카메라 스트리밍/AI 추적 뷰어
- `src/utils/ai-engine.ts`: `@mediapipe/tasks-vision` 기반 PC 측 HandLandmarker 엔진
- `src/utils/esp-firmware-flash.ts`: `esptool-js` 기반 ESP32/ESP32-S3 펌웨어 플래싱 유틸
- `src/blocks/esp32s3/led/` (기존 `rauf/led/`에서 전환) 및 `src/blocks/esp32s3/vision/`: ESP32-S3 LED 및 AI Vision(PC Vision / Device Vision) 블록
- `public/assets/libs/espzero/` (`__init__.py`, `_core.py`, `_hal.py`, `_touch.py`, `_wifi.py`, `vision.py`, `profiles/`): ESP32 패키지 번들
- `public/assets/libs/boot_esp32_wifi.py`: ESP32 Wi-Fi 부팅 스크립트
- `vercel.json`, `.vercelignore`: Vercel 배포 설정

---

## 3. Antigravity 통합 작업 이력 (macOS + Windows)

macOS Git 이력(`f22ed05` ~ `a881fa3`, `959a5f8`) 및 Windows 측 `origin/esp32_flash` 이력(`5eebb83` ~ `57608d2`)과 양쪽 Antigravity 대화 기록을 통합 정리합니다.

1. **UI/테마 정비 및 하이브리드 플랫폼 기반 구축 (`2026-01-15 ~ 01-27`)**
   - Ionic Vue + Blockly v12 + CodeMirror 6 기반 UI/색상·그리드·반응형 네비바 정비 및 Capacitor Android 태블릿 플랫폼 추가(`f22ed05`).
   - Electron 자동 업데이트 체크를 수동/사일런트 확인 방식으로 전환.
   - `2026-01-27`(`e1ed50a`, `a6f2110`): `@capacitor/app` 타입 누락 해결, `cordova-plugin-wifiwizard2` → `@capgo/capacitor-wifi` 교체, Android 10+ 대응 `capacitor-native-settings` Wi-Fi 설정 화면 이동 및 Web/Electron/Android 3개 플랫폼별 프로젝트 저장 분기 구현.

2. **펌웨어 플래싱 마법사 및 라이브러리 자동 설치 2단계 플로우 (`2026-01-18 ~ 02-25`, Windows 대화 `dae51c5b`, `49dfe3b7`)**
   - `SetupGuideModal.vue`와 `firmware-flash.ts`를 통해 UF2 펌웨어 플래싱 + `/lib/picozero.py`, `/lib/neosoco.py` 등 필수 라이브러리 및 Pico W용 `boot.py`/`webrepl_cfg.py` 설치 2단계 플로우 구축.
   - Electron(60% 중간 확인 화면/자동 포트)과 Web(Step 4 포트 선택 안내 화면) 각각의 라이브러리 주입 핸들러(`injectLibraries`) 통합 및 `neosoco.py` 누락 점검.
   - `serialStore.ts`의 `checkAndInstallLibraries`에서 `.lib_manifest.json` 지연 로딩 및 `/lib/{filename}` 경로 설치, `executeCommand` 연결 상태 체크 오류 수정.

3. **연결 계층 추상화: Wi-Fi(WebREPL) 및 BLE REPL 지원 (`2026-01-25 ~ 02-25`, Windows 대화 `10c59c55`)**
   - `ConnectionManager` 및 Transport 인터페이스(`SerialTransport`, `AndroidSerialTransport`, `WebSocketTransport`, `BleTransport`) 도입(`ab2d842`, `7f2a4c7`).
   - `boot_wifi.py` / `boot_ble.py` 선택·버전 관리, `BleDeviceModal.vue` 커스텀 UI 구현(`4b22f3c`), `SetupGuideModal` 자동 감지 폴링, `NavBar` Wi-Fi 우선순위 처리, Store 연결 해제 감지 수정 및 레거시 `handleSwitchToWireless` 제거.
   - Windows Electron에서 Web Bluetooth `requestDevice()`가 즉시 취소되던 문제 수정(`2b30b23`: `setup.ts`의 `select-bluetooth-device` 핸들러와 IPC 연동) 및 Android BLE 전원 꺼짐 감지 처리.

4. **SoCo Pico 확장, 업데이트 UI 및 블록 코딩 난이도(초급/중급) 모드 (`2026-02-02 ~ 02-25`, Windows 대화 `37794f84`)**
   - `pylib_neobot` API를 `picozero` 기반의 `public/assets/libs/neosoco.py`로 포팅하고 EduBlocks 스타일 Blockly 블록/카테고리/아이콘/i18n 구축(`88461c2`, `91188a9`).
   - `socopicolab` 모드를 `socopico`로 통합 리팩토링 및 Electron 사일런트 업데이트/다운로드 진행률 표시 추가(`df6430f`, `fa7cde2`).
   - `PythonCodeViewer.vue` 폰트 크기 조절(`+`/`-`) 구현.
   - **블록 코딩 난이도 모드(`60d6068`)**: `modeStore`에 `difficulty`(`beginner` 자연어 / `intermediate` 파이썬 문법) 상태 및 `localStorage` 영속화 추가, `src/blocks/common/basic/definitions.ts`/`index.ts` 및 `src/blocks/loader.ts`에서 `Blockly.Msg` 동적 머지 구현, `NavBar.vue`에 🐣/🐍 토글 버튼 및 페이지 리로드 없는 워크스페이스 재직렬화(블록 텍스트 핫스왑) 구현.

5. **Pygame Zero 모드 개발 및 UI 개선 (`2026-02-19 ~ 02-25`, macOS 브랜치 `pygame_zero`, Windows 대화 `dc00527a`)**
   - `df75c26`: `Capacitor.getPlatform() === 'electron'` 기반 `pygame` 모드(`isElectronOnly: true`) 추가, Blockly Pygame Zero 블록/생성기 구현, Electron 메인 프로세스(`ipcHandlers.ts`/`index.ts`)에서 시리얼 포트 해제 → Pygame Zero 실행 → 종료 후 시리얼 재연결 + `electron/assets/pico_controller.py` 연동.
   - `296e251` (`main`에서는 `db5229d`): 터미널 로그 복사/지우기 액션 및 코딩 창 텍스트 복사 허용.
   - `a881fa3`: PyInstaller `--onedir` 기반 커스텀 `pgzrunner` 및 `electron/assets/python/game_runner.py` 고도화, `src/utils/code-sanitizer.ts`에서 튜플 이중 괄호(`((128, 0, 0))`) 보존 정규식 보강(`/\(\(([^,()]+)\)\)/g`).
   - `959a5f8` (로컬 `main` 브랜치): Electron 앱 프로젝트 저장 실패(`Share API not available`) 수정(`src/stores/projectStore.ts`, `src/blocks/loader.ts`).

6. **ESP32 / ESP32-S3 지원 및 `espzero` 다중 파일 패키지 번들/업로드 (`2026-05-07`, Windows 대화 `c8d3a9a4`, 커밋 `5eebb83` ~ `0793733`)**
   - `src/constants/libraries.ts`에 `targetFamily`(`'pico' | 'esp32' | 'all'`), `isPackage`, `packageFiles` 도입.
   - `public/assets/libs/espzero/`(및 `profiles/`)에 `espzero` 패키지 번들링 및 `boot_esp32_wifi.py`, `esp-firmware-flash.ts`(`esptool-js`) 추가.
   - `src/utils/firmware-flash.ts`의 `injectLibraries`를 보드 패밀리별 필터링 및 패키지형 라이브러리 하위 디렉토리(`os.mkdir()`) 생성/다중 파일 업로드가 가능하도록 확장.
   - `rauf/led` 블록을 `esp32s3/led`로 전환 및 모드 상수/라이브러리 호출 수정(`0793733`).

7. **ESP32-S3 듀얼 모드 AI Vision 아키텍처 구현 (`2026-05-07`, Windows 대화 `c8d3a9a4`, 커밋 `661cfb6`)**
   - `CameraViewer.vue` 우측 패널 추가.
   - `SerialTransport.ts` 및 `WebSocketTransport.ts`에서 일반 REPL 텍스트를 깨뜨리지 않고 JPEG 바이너리 프레임(`FF D8` ~ `FF D9`)을 인터셉트·디코딩하는 프로토콜 구현.
   - `@mediapipe/tasks-vision` 기반 `src/utils/ai-engine.ts`(HandLandmarker) 구현 및 `__pc_ai_data` REPL 주입.
   - `src/blocks/esp32s3/vision/`에 **AI Vision (ESP32-S3)** 카테고리 추가 (PC Vision: `espzero.vision.start_stream_to_pc()` / Device Vision: 온디바이스 TFLite 추론 블록).

---

## 4. 현재 상태, 설계 주의사항 및 이어서 할 작업

### Git 및 작업 트리 상태
- **macOS (`/Users/comseong/dev/vue/pico-editor`)**:
  - **현재 브랜치**: `pygame_zero` (`origin/main` `97938e8` 위에 `df75c26`, `296e251`, `a881fa3` 3개 커밋이 앞서 있음)
  - **로컬 `main` 브랜치**: `959a5f8` (`origin/main` 위에 `db5229d`, `959a5f8` 2개 커밋이 앞서 있음)
  - **리모트 `origin/esp32_flash`**: `57608d2` (`git pull`/fetch 반영 완료, `ANTIGRAVITY_MIGRATION.md` 및 ESP32-S3/`espzero`/AI Vision 작업 포함)
  - **로컬 브랜치 목록**: `main`, `pygame_zero`, `feature/mobile-app`, `feature/multi-platform-electron`, `refactor/ionic-migration`
  - **워킹 트리**: 기존 소스 변경 없음(`CLAUDE.md`만 untracked 상태. `ANTIGRAVITY_MIGRATION.md`는 `origin/esp32_flash`에 존재하며 현재 `pygame_zero` 워킹 트리에는 미체크아웃)
- **Windows (`C:\dev\pico-editor`)**:
  - **활성 브랜치**: `esp32_flash` (`57608d2`)
  - **미커밋 작업 파일 존재 주의**: Windows 로컬 `esp32_flash` 워킹 트리에 아래 파일들이 수정된 채 미커밋 상태였으므로, Windows 측에서 이어서 작업할 때 반드시 `git diff`로 내용을 확인하세요.
    - `src/blocks/common/basic/generators.ts`
    - `src/components/BlocklyCanvas.vue`
    - `src/components/NavBar.vue`
    - `src/locales/en.json`, `src/locales/ko.json`
    - `src/store` (또는 `src/stores`)

### 연관 저장소 동기화 체크리스트
1. **`C:\dev\espzero` ↔ `public/assets/libs/espzero/` 동기화**
   - `C:\dev\espzero`가 최근(2026-11~12월) `0.1.2`로 구조 리팩터링(`espzero/` 패키지 레이아웃) 및 기능 추가가 이루어졌으므로, `origin/esp32_flash`의 `public/assets/libs/espzero/` 번들 파일은 구버전(2026-05 기준)일 가능성이 높습니다.
   - ESP32 플래싱/업로드 및 블록 생성기 작업 전 `C:\dev\espzero` 최신 버전과 `public/assets/libs/espzero/` 및 `src/constants/libraries.ts`의 파일 목록(`packageFiles`) 일치 여부를 반드시 확인하세요.
2. **브랜치 간 통합 (`main` ↔ `pygame_zero` ↔ `esp32_flash`)**
   - `pygame_zero` 브랜치의 Electron Pygame Zero 기능과 `main`(`959a5f8`)의 `projectStore.ts` 저장 수정, 그리고 `origin/esp32_flash`(`57608d2`)의 ESP32-S3 / AI Vision / `rauf` → `esp32s3` 전환 변경분 간의 머지 계획 정리가 필요합니다.

### 확인된 미해결 이슈 / 설계 주의사항
1. **Electron 프로젝트 저장 시 `Share API not available` 에러 (`src/stores/projectStore.ts`)**
   - 로컬 `main`(`959a5f8`)에서는 수정되었으나, **현재 체크아웃된 `pygame_zero` 브랜치(`a881fa3`)의 `src/stores/projectStore.ts`에는 아직 반영되어 있지 않습니다.**
   - `pygame_zero`의 `saveProject`(`L55-L88`)는 여전히 `if (Capacitor.isNativePlatform())`이 `if ((window as any).FileOps?.saveProject)`보다 먼저 실행되므로, Electron 체크를 최상단으로 이동하거나 `959a5f8` 변경을 반영해 검증해야 합니다.
2. **`start_comment` 블록 정의 오류 확인 필요**
   - macOS 최근 대화(`3a69bb00`, 2026-02-20) 첫 질문에서 `TypeError: Invalid block definition for type: start_comment` (`BlocklyCanvas.vue:250` `workspace.newBlock('start_comment')`) 스택 트레이스가 보고되었으나 원인 분석/조치가 미완료 상태입니다. 모드 전환/초기화 시 `common/basic/definitions.ts` 등록 타이밍을 재현 확인하세요.
3. **Pygame Zero 모드 마무리 (`pygame_zero` 브랜치)**
   - `src/constants/modes.ts` (`L45-L46`): `pygame` 모드의 `icon`과 `image`가 임시로 `rpipicoIcon`, `rpipicoImg`를 사용 중이며 `// TODO: Replace with pygame icon / image` 주석이 남아 있습니다.
   - `docs/PYGAME_ZERO_RUNNER.md`: 현재 `electron/assets/bin/pgzrunner/`는 **macOS용**으로만 빌드되어 있습니다. Windows(`pgzrunner.exe`) 및 Linux용 바이너리 빌드와 `electron/src/ipcHandlers.ts`의 OS별 경로 분기 확인이 필요합니다. (참고: Windows 측 초기 구현에서는 시스템 PATH의 `python` 및 `pgzero` 설치를 전제함)
   - Electron에서 Pico 시리얼 연동 + Pygame Zero 실행/종료 후 시리얼 재연결 전체 동작 검증 후 `main` 머지 여부 결정이 필요합니다.
4. **기타 `esp32_flash` 후속 과제**
   - 난이도 모드(`beginner` / `intermediate`)를 `common/basic` 외 다른 카테고리(NeoSoCo, LED, ESP32 등)로 확장.
   - 펌웨어 플래싱 + 라이브러리 설치 전체 플로우의 Electron/Web E2E 실기기 검증.

---

## 5. 개발·빌드·테스트 명령어

**공통 요구 환경**: Node.js `^20.19.0 || >=22.12.0`

### macOS (`zsh` / `yarn` 권장, `/Users/comseong/dev/vue/pico-editor`)
```bash
# 의존성 설치 (최초 Electron 빌드 시 electron/ 내부에서도 별도 설치 필요)
yarn install
cd electron && yarn install && cd ..

# 웹 개발 서버 및 프로덕션 빌드
yarn dev                  # vite dev server
yarn build                # vue-tsc --build && vite build (타입 체크 포함)
yarn type-check           # vue-tsc --build

# Electron 데스크톱 빌드 및 실행
yarn electron:build       # CONF_PLATFORM=electron npm run build && npx cap copy electron
yarn electron:open        # npx cap open electron
yarn electron:debug       # electron . --remote-debugging-port=9222
yarn electron:make:mac    # macOS DMG 생성
yarn electron:make:win    # Windows NSIS 설치파일 생성
yarn electron:make:linux  # Linux AppImage/deb 생성
yarn electron:publish     # dotenv-cli를 통해 환경변수 로드 후 Windows dist 퍼블리시 (electron/package.json 기준)

# Pygame Zero Python 실행기(pgzrunner) 재빌드 (Python 3.10+, PyInstaller 필요)
yarn electron:build-runner # 주의: electron:clean-runner 스크립트에 sudo rm -rf 포함됨

# Android (Capacitor)
yarn android:build        # npm run build && npx cap copy android && npx cap sync android
yarn android:open         # Android Studio 열기
yarn android:run          # 연결된 안드로이드 기기에서 실행
```

### Windows (`PowerShell` / `npm` 기준, `C:\dev\pico-editor`)
```powershell
cd C:\dev\pico-editor
npm install
cd electron; npm install; cd ..

npm run dev                  # 웹 개발 서버 (Vite)
npm run type-check           # vue-tsc --build
npm run build                # 타입 체크 + 웹 빌드
npm run electron:build       # Electron용 빌드 + cap copy
npm run electron:make:win    # Windows Electron 패키징
npm run electron:publish     # dotenv 기반 자동 배포
npm run android:build        # Android 빌드 및 sync
```

> **테스트 참고**: `package.json`에 별도의 단위 테스트(`test`) 스크립트는 정의되어 있지 않습니다. 코드 수정 후 최소 `yarn type-check`(또는 `npm run type-check`) 및 `yarn build`(또는 `npm run build`)로 타입/번들 오류를 검증하세요.

---

## 6. 작업 컨벤션, 주의사항 및 사용자 선호 규칙

### 기술적 주의사항 및 컨벤션
- **플랫폼 및 보드 패밀리 분기**: Web / Electron / Android 3개 플랫폼과 Pico / ESP32 보드 패밀리를 동시에 지원하므로, 플랫폼 전용 기능(Pygame Zero, 로컬 파일 다이얼로그, BLE/Wi-Fi 설정, 플래싱/라이브러리 주입 등) 수정 시 `Capacitor.getPlatform()` 및 Electron IPC(`window.FileOps` 등) 우선순위와 폴백을 반드시 확인하세요.
- **환경변수 / 배포 시크릿 보호**: `electron:publish`는 `dotenv-cli`를 사용합니다. GitHub Release 자동 배포 토큰 등 시크릿이 담긴 `.env` 파일은 절대 커밋하거나 문서에 원문을 노출하지 마세요.
- **코드 정리기(`src/utils/code-sanitizer.ts`)**: Blockly Python 생성 후 중복 괄호를 제거할 때 튜플(쉼표 포함 표현식 예: `screen.fill((128, 0, 0))`)의 괄호가 손상되지 않도록 주의하세요.
- **다국어(`src/locales/ko.json`, `en.json` & `src/blocks/*/i18n`)**: 새 UI 텍스트나 Blockly 블록 추가 시 한국어/영어 키를 함께 추가해야 하며, `blocks/loader.ts`는 `beginner` / `intermediate` 난이도별 블록 텍스트 키를 지원합니다.
- **빌드 명령 주의**: `package.json`의 `electron:clean-runner`에 `sudo rm -rf`가 포함되어 있으므로, 일반 빌드 시 불필요하게 실행하지 않도록 유의하세요.

### 사용자 선호 및 작업 규칙
- **즉시 적용**: Fast 모드(대화 모드)에서는 확인이나 리뷰를 묻지 말고 코드 변경/수정 사항을 파일에 즉시 적용하세요.
- **최소 변경 원칙**: 이슈를 수정할 때는 거대한 리팩토링이 아니라 가능한 한 변경 범위를 최소화하는 해결책을 우선 적용하세요.
- **근본적·통합적 해결**: 국소적 임시방편(워크어라운드)보다 Web/Electron/Android 멀티플랫폼 및 보드 패밀리(Pico/ESP32) 구조를 아우르는 통합적이고 근본적인 해결 방식을 지향하세요.
