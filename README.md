<p align="center"><img src="./resources/icon.png" alt="HwanNote Logo" width="128" height="128"></p>

# HwanNote

![Version](https://img.shields.io/badge/version-0.9.23-2f7d32) ![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux-blue) ![Tauri](https://img.shields.io/badge/Tauri-v2-24C8D8) ![React](https://img.shields.io/badge/React-18-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![License](https://img.shields.io/badge/License-MIT-green)

> Windows 11 메모장 감성을 바탕으로 만든 데스크톱 마크다운 메모 앱

HwanNote는 Tauri v2 + React 18 + TypeScript 기반의 로컬 우선 메모 앱입니다. 메모는 기본적으로 표준 `.md` 파일로 저장되며, 폴더 분류, 탭 기반 편집, 분할 보기, 로컬/클라우드 라이브러리 전환, 자동 업데이트 같은 데스크톱 사용성을 함께 제공합니다.

## 현재 상태

- 최신 버전: `v0.9.23`
- 기본 저장소: `문서/HwanNote/Notes`
- 지원 언어: 한국어, English
- 기본 대상 플랫폼: Windows 10/11 (64-bit)
- Linux는 개발/빌드 환경을 지원하며 Ubuntu 24.04 기준 검증 흐름을 포함합니다.

## 주요 기능

### 편집

- 제목(H1~H3), 굵게, 기울임, 링크, 표, 글머리 기호, 번호 목록 지원
- 체크리스트와 중첩 체크 상태 저장
- Notion 스타일 토글/접기 블록 지원
- 상태바에서 `Markdown <-> Text` 형식 전환
- `.txt` 파일 가져오기 및 외부 `.txt` 파일 열기/저장
- 날짜/시간 삽입(`F5`)
- 링크 자동 감지 및 편집
- 편집기 맞춤법/문법 밑줄 표시 on/off

### 메모 / 탭 / 작업 공간

- 여러 메모를 탭으로 동시에 열기
- 탭 순서 드래그 앤 드롭 정렬
- 탭 고정, 다른 탭 닫기, 저장되지 않은 변경 표시
- 마지막으로 열어둔 탭 세션 복원
- 탭을 작업 영역 바깥으로 드롭해 좌우 분할 보기
- 분할 보기 비율 조절

### 폴더 / 검색 / 정리

- 계층형 폴더 생성, 이름 변경, 삭제
- 현재 선택한 폴더 문맥에서 새 메모 만들기
- 메모를 폴더로 드래그해서 이동
- 제목/내용/전체 기준 검색
- 해시태그 자동 추출과 태그별 필터링
- 최근 수정순, 이름순, 생성일순 정렬

### 저장 / 동기화

- 라이브러리 메모 자동 저장
- 기본 저장 경로 변경 지원
- 메모 삭제 시 휴지통 이동
- 로컬 라이브러리와 클라우드 라이브러리 전환
- OneDrive, Google Drive Desktop 폴더 기반 동기화 지원
- 앱 내 업데이트 확인, 다운로드, 설치 지원

### 설정

- 라이트 / 다크 / 시스템 테마
- 글꼴 크기 조절
- 줄 간격 조절
- 탭 크기 설정
- 단축키 변경 및 초기화

## 기술 스택

| 영역 | 기술 |
|---|---|
| 데스크톱 프레임워크 | Tauri v2 |
| 백엔드 | Rust |
| UI 프레임워크 | React 18 |
| 언어 | TypeScript |
| 에디터 엔진 | Tiptap (ProseMirror 기반) |
| 상태 관리 | Zustand |
| 빌드 도구 | Vite |

## 최근 반영된 내용

- `v0.9.23`
  - Windows에서 한글 입력 중 커서가 다음 줄로 튀거나 메모를 다시 클릭해야 입력을 이어갈 수 있던 문제 수정
  - 글자를 입력한 직후 창을 이동하거나 크기를 바꿔도 편집기 포커스 유지
  - 저장 충돌로 복구 사본을 만들 때 조합 중인 글자와 커서 위치 보존
- `v0.9.22`
  - 백그라운드 재로딩 등으로 분할 화면 배치가 바뀌어도 사이드바·툴바·탭·메뉴·대화상자의 키보드 포커스를 편집기가 가져가지 않도록 수정, 탭·사이드바·단축키로 직접 고른 노트로는 기존처럼 포커스 이동(실제 Windows 앱 효과는 미확인)
  - 팝업을 닫거나 분할 화면 배치가 바뀐 뒤의 포커스 복구는 창이 보이고 활성일 때까지 기다리며, 그사이 다른 컨트롤·편집기를 고르면 그쪽이 우선(실제 Windows 앱 효과는 미확인)
  - 두 칸이 노트를 맞바꿀 때 입력하던 편집기의 커서·선택을 표 셀 안에서도 유지(실제 Windows 앱 효과는 미확인)
- `v0.9.21`
  - 분할 화면을 열고 닫거나 앱 언어를 바꿀 때 남아 있는 편집기의 커서·선택·실행 취소 기록 보존, 옆에 새로 연 노트는 기존처럼 포커스를 받고 분할 종료 시 남은 편집기의 포커스 복구 개선(실제 Windows 앱 효과는 미확인)
  - 링크·표 팝업이 닫힐 때 다른 입력란·버튼으로 옮긴 포커스를 편집기가 다시 가져가지 않도록 수정(실제 Windows 앱 효과는 미확인)
  - 저장 폴더 상태 확인 때 바뀐 것이 없으면 창 전체를 다시 그리지 않도록 개선
- `v0.9.20`
  - Windows에서 타이핑 중 편집기 포커스가 풀려 다시 클릭해야 하던 문제 수정(실제 듀얼 모니터·한글 입력 환경 효과는 미확인)
- `v0.9.19`
  - 캘린더 외부 변경 감지, 충돌 복사본 보존 및 미편집 종료 저장 생략
  - 클라우드 파일 도착 순서가 달라도 메모 ID·고정 상태·캘린더 연결 보존
  - 저장·재열기 시 2칸 들여쓰기, 문장부호 주변 강조, 목록 안 토글 구조 보존
  - 폴더명 생성·변경 중 한글 조합 Enter·Escape 보호
  - 설정에서 업데이트 확인, 다운로드·설치 실패 후 앱 재시작 없이 재시도
- `v0.9.18`
  - 저장 충돌·클라우드 복구 중 편집기, 커서와 실행 취소 기록 유지
  - 자동 복구 알림 및 Tab·Shift+Tab에 의한 입력 포커스 이탈 방지
  - 한글 조합 중 Enter·Escape와 전역 단축키 처리 보호
  - Windows 창 이동·배율 변경 뒤 IME 위치 갱신 보완(실제 듀얼 모니터 표시 효과는 미확인)
- `v0.9.17`
  - 외부에서 수정된 메모 덮어쓰기 방지 및 충돌 사본 보존
  - 저장 위치 전환 중 일정 편집 보호, 업데이트 실패 후 종료 저장 보호 복구
  - TXT 줄바꿈, Text 형식, 빈 문단과 문자 그대로의 체크박스 표기 보존
  - 캘린더 부분 손상 복구, 설정·TXT 원자 저장, 클라우드 복사 재시도 안정화
  - Tiptap 3 전환 및 의존성 보안 업데이트
- `v0.9.16`
  - 줄 간격·글꼴 크기 변경 시 체크박스와 첫 번째 텍스트 줄의 정렬 수정
  - 줄바꿈·중첩·빈 체크리스트 항목에서도 동일한 정렬 유지
- `v0.9.15`
  - 초기 로딩·종료 대기 중 작성한 메모 보존 및 종료 취소 후 자동 저장 재개
  - 폴더 삭제 시 외부에서 추가된 파일 보존, 폴더 변경 실패 후 노트 ID·고정 상태 복구
  - 마감일을 지정한 Inbox 항목의 완료·수정·삭제 및 한글 조합 Enter 처리 수정
  - Shift+Enter 다음 줄과 문자 그대로 입력한 `<br>`의 마크다운 저장·재열기 안정화
  - Linux 업데이트 설치 실패 시 불필요한 재시작 방지
  - Windows·Ubuntu 검증과 Windows·Linux 릴리스 빌드 전에 프런트엔드·Rust 테스트 실행
- `v0.9.14`
  - 노트와 인덱스 저장을 4단계 durable journal로 묶어 비정상 종료 후 시작 시 결정적으로 복구
  - 제목·폴더 변경 도중 실패해도 기존 note ID와 생성 시각을 유지하고 중복·orphan 파일 증가 방지
  - 모든 임시 파일을 `write_all`/`sync_all`한 뒤 Unix rename 또는 Windows `ReplaceFileW`로 원자 게시
  - 기존 파일 cleanup, index 교체, journal 교체 실패를 숨기지 않고 다음 재시도 전에 replay
  - 원자성 범위와 crash/power-loss 복구 경계를 `docs/note-autosave-transactions.md`에 문서화
- 최근 작업 기준
  - 라이브러리 메모 자동 저장 복구
  - 폴더 이동 경로 정규화 및 드래그 피드백 추가
  - 상단 `+` 탭 생성 시 현재 폴더 문맥 반영
  - Linux / Ubuntu 네이티브 실행 경로 안정화
  - 레거시 클라우드 동기화 설정 마이그레이션 보강
  - 저장 및 동기화 이후 메모 제목 유지 안정성 개선

## 저장 구조

기본적으로 메모는 로컬 라이브러리에 `.md` 파일로 저장됩니다.

- 로컬 기본 경로: `문서/HwanNote/Notes`
- 클라우드 연동 시 경로
  - OneDrive: `<OneDrive>/HwanNote/Notes`
  - Google Drive: `<Google Drive>/HwanNote/Notes`

클라우드 동기화는 별도 클라우드 API를 직접 호출하는 방식이 아니라, 데스크톱 동기화 클라이언트가 제공하는 로컬 동기화 폴더를 라이브러리 위치로 사용하는 방식입니다. 연동 후에는 설정에서 로컬 라이브러리와 클라우드 라이브러리 중 현재 보기를 전환할 수 있습니다.

`v0.9.19`부터 클라우드 파일 도착 순서와 삭제 기록을 보호하기 위해 메모의 숨김 식별 정보를 저장합니다. 같은 클라우드 라이브러리를 편집하는 모든 기기를 `v0.9.19` 이상으로 업데이트하세요. 이전 버전은 새 식별 정보와 삭제 기록을 이해하지 못합니다.

동기화 중 메모 파일이 누락되면 파일과 인덱스가 일치할 때까지 저장을 보류합니다. 동기화가 끝났고 파일을 실제로 외부에서 삭제했다면 복구 안내의 `누락 파일을 삭제로 확정`을 사용할 수 있습니다. 이전 인덱스를 백업하고 현재 편집 내용은 별도 사본으로 보존합니다.

## 다운로드 및 설치

최신 설치 파일은 [GitHub Releases](https://github.com/hwankr/hwanNote/releases)에서 받을 수 있습니다.

- Windows용 NSIS 설치 파일(`.exe`) 제공
- 설치 후 앱 내 업데이트 기능으로 최신 버전 유지 가능
- 코드 서명이 없어서 SmartScreen 경고가 나타날 수 있음

### Windows SmartScreen 경고

설치 파일에 코드 서명이 되어 있지 않아 실행 시 Windows Defender SmartScreen 경고가 표시될 수 있습니다.

<p align="center"><img src="./warning.png" alt="Windows SmartScreen 경고" width="360"></p>

`추가 정보`를 누른 뒤 `실행`을 선택하면 설치를 계속할 수 있습니다.

## 개발 환경 설정

### 요구사항

- Node.js `>= 20`
- Rust stable
- Windows 10/11 (64-bit) 또는 Linux
- Windows 빌드 시 Microsoft Visual Studio C++ Build Tools 또는 Visual Studio Community
  - `Desktop development with C++` 워크로드 필요

### Linux / WSL (Ubuntu 24.04) 준비

```bash
sudo apt update
sudo apt install -y \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  libwebkit2gtk-4.1-dev \
  patchelf
```

Rust가 없다면:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
source "$HOME/.cargo/env"
```

자동화 스크립트:

```bash
npm run setup:linux
```

### 설치 및 실행

```bash
git clone https://github.com/hwankr/hwanNote.git
cd hwanNote
npm install
npm run dev
```

### 점검 및 검증 명령

| 명령어 | 설명 |
|---|---|
| `npm run dev` | Tauri 개발 모드 실행 |
| `npm run dev:frontend` | 프런트엔드만 Vite로 실행 |
| `npm run build` | 프로덕션 데스크톱 빌드 |
| `npm run build:frontend` | 프런트엔드 빌드 |
| `npm run preview` | 프런트엔드 빌드 결과 미리보기 |
| `npm run typecheck` | TypeScript 타입 검사 |
| `npm test` | 프런트엔드 회귀 테스트 |
| `cargo test --manifest-path src-tauri/Cargo.toml --lib` | Rust 회귀 테스트 |
| `npm run verify:ubuntu` | Ubuntu 개발/빌드 baseline 검증 |

Linux에서 Tauri 환경 확인:

```bash
npm exec tauri info
```

`npm run verify:ubuntu`는 아래를 순서대로 확인합니다.

- TypeScript 타입 검사
- Tauri / Linux prerequisite 점검
- `cargo check`

### Windows 개발 체크리스트

1. Node.js 확인
   ```bash
   node -v
   npm -v
   ```
2. Rust 확인
   ```bash
   rustc -V
   cargo -V
   ```
3. MSVC 빌드 도구 확인
4. 프로젝트 실행
   ```bash
   npm install
   npm run typecheck
   npm run dev
   ```

### Windows + WSL 혼용 팁

- 같은 체크아웃에서 `node_modules`, `dist`, `src-tauri/target` 산출물을 Windows/WSL 환경끼리 섞어 쓰지 않는 것을 권장합니다.
- Windows를 주 개발 환경으로 쓸 때는 Windows에서 의존성을 설치하고 실행하세요.
- Linux/WSL을 주 개발 환경으로 쓸 때는 Linux 쪽에서 다시 의존성을 설치하세요.
- WSL에서 GUI 앱을 띄우려면 WSLg 같은 GUI 세션이 필요합니다.
- 이 저장소는 `.gitattributes`, `.editorconfig`를 통해 LF 기준을 유지합니다.

## 기본 단축키

| 기능 | 기본 단축키 |
|---|---|
| 새 메모 | `Ctrl+N` |
| 메모 저장 | `Ctrl+S` |
| 사이드바 토글 | `Ctrl+B` |
| 다음 탭 | `Ctrl+Tab` |
| 이전 탭 | `Ctrl+Shift+Tab` |
| 탭 닫기 | `Ctrl+W` |
| 굵게 | `Ctrl+B` (에디터 내) |
| 기울임 | `Ctrl+I` (에디터 내) |
| 체크리스트 토글 | `Ctrl+Shift+X` (에디터 내) |
| 토글 블록 삽입 | `Ctrl+Shift+T` (에디터 내) |
| 날짜/시간 삽입 | `F5` (에디터 내) |

모든 단축키는 설정에서 변경할 수 있습니다.

## 알려진 제한 사항

- Windows 11 스타일 제목 표시줄과 상호작용은 Windows 기준으로 가장 많이 다듬어져 있습니다.
- 클라우드 동기화는 OneDrive / Google Drive Desktop의 로컬 동기화 폴더 존재를 전제로 합니다.
- 로컬 저장 위치를 바꿔도 기존 메모를 자동 이동하지는 않습니다.
- 외부 파일 직접 열기는 현재 `.txt` 중심으로 동작합니다.
- 이미지 삽입/첨부 기능은 아직 지원하지 않습니다.

## 라이선스

이 프로젝트는 [MIT](./LICENSE) 라이선스로 배포됩니다.

<p align="center">
  Made by <a href="https://github.com/HwanKR">HwanKR</a><br>
  이 프로젝트가 유용했다면 GitHub에서 Star를 눌러 주세요.
</p>
