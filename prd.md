# PRD (Product Requirements Document) - 1인용 Set 보드게임 웹앱 (Next.js & Tailwind CSS)

본 문서는 Next.js와 Tailwind CSS를 활용해 새롭게 설계하는 1인용 인터랙티브 'Set(세트)' 보드게임 웹앱의 요구사항을 정의합니다. 기존의 바닐라 JavaScript 구현을 바탕으로 하되, 더욱 세련된 디자인과 완성도 높은 흐름을 가진 웹앱으로 마이그레이션합니다.

---

## 1. 프로젝트 개요
*   **프로젝트명**: Solo Set Challenge (Next.js Edition)
*   **플랫폼**: 웹 브라우저 (데스크톱 및 태블릿 최적화, 반응형 지원)
*   **개발 스택**: Next.js (App Router), React 18, TypeScript, Tailwind CSS, Lucide React (아이콘)
*   **핵심 목적**: 혼자서 15장의 고정된 카드 중 성립 가능한 모든 세트(Set)를 찾아내며 점수를 획득하고, 정답 확인 모달을 통해 모든 경우의 수를 파악하고 훈련할 수 있는 고품질의 인터랙티브 웹앱 서비스 제공.

---

## 2. 게임 규칙 및 핵심 메커니즘

### 2.1. 카드의 4가지 속성 (총 81장)
각 카드는 다음 4가지 속성의 조합으로 고유하게 정의됩니다 (3 * 3 * 3 * 3 = 81장).
1.  **모양 (Shape)**: 타원 (Oval - 0), 물결 (Squiggle - 1), 다이아몬드 (Diamond - 2)
2.  **색상 (Color)**: 빨간색 (Red - 0: `#ff3366`), 초록색 (Green - 1: `#00e676`), 보라색 (Purple - 2: `#b300ff`)
3.  **개수 (Number)**: 1개 (0), 2개 (1), 3개 (2)
4.  **음영 (Shading)**: 채우기 (Solid - 0), 빗금 (Striped - 1), 테두리만 (Open - 2)

### 2.2. 세트(Set) 판정 조건
선택한 3장의 카드에 대해 각 속성(모양, 색상, 개수, 음영)의 수치 합을 3으로 나눈 나머지가 모두 0이어야 세트로 인정됩니다.
*   예시: `(c1.shape + c2.shape + c3.shape) % 3 === 0` (모두 같거나 모두 다른 경우 성립)

### 2.3. 게임 진행 및 흐름 (Game Flow)
1.  **초기화 (Start/Reset)**:
    *   81장의 카드로 덱을 만들고 셔플합니다.
    *   바닥에 15장의 카드를 배치합니다 (`board`). 남은 덱 수는 66장이 됩니다.
    *   바닥에 배치된 15장의 카드에서 조합할 수 있는 모든 세트의 수(`totalSetsOnBoard`)를 실시간으로 계산합니다.
    *   만약 바닥에 성립되는 세트가 하나도 없다면(`totalSetsOnBoard === 0`), 자동으로 15장의 카드를 다시 덱에 넣고 셔플한 뒤 새로운 15장을 배치합니다 ("No Sets Available. Reshuffling..." 안내 오버레이 표시).
2.  **카드 선택 및 판정**:
    *   플레이어는 바닥의 15장 카드 중 3장을 클릭하여 선택합니다.
    *   3장이 선택되면 즉시 세트 여부를 판정합니다.
        *   **성공**: 
            *   해당 세트가 이미 찾은 세트 목록(`matchedSetKeys`)에 있는지 검증합니다.
            *   **처음 찾은 세트**: 스코어(`Sets Found`)를 1 증가시키고, 화면 상단에 성공 토스트("세트를 찾았습니다! 🎉")를 표시하며, 우측 사이드바 매칭 로그에 추가합니다. 카드는 사라지지 않고 그대로 판에 유지됩니다 (Non-Replacement 메커니즘).
            *   **이미 찾은 세트**: 실패 애니메이션과 함께 중복 알림 토스트("이미 찾은 세트입니다! ⚠️")를 띄우고 선택을 해제합니다.
        *   **실패**: 오답 애니메이션(카드 흔들림)과 함께 오답 알림 토스트("틀렸습니다! 세트가 아닙니다. ❌")를 표시하고 선택을 해제합니다.
3.  **라운드 완료 및 자동 전환 (Auto Transition)**:
    *   현재 바닥에서 찾을 수 있는 모든 세트를 다 찾은 경우 (`matchedSetKeys.size === totalSetsOnBoard`), "모든 세트를 찾았습니다! 🎉" 라는 라운드 완료 토스트/오버레이를 표시합니다.
    *   잠시 후, 자동으로 현재 15장의 카드를 덱에 섞어 넣고 새로 셔플한 뒤, 다음 15장의 카드를 배치하여 새로운 라운드를 시작합니다. 이로써 점수를 누적하며 계속 게임을 이어갈 수 있는 명확한 루프가 완성됩니다.
4.  **힌트 (Hint)**:
    *   힌트 버튼 클릭 시, 현재 바닥에 있는 정답 세트 중 하나를 골라 구성 카드 3장을 3초 동안 테두리 펄싱 애니메이션(`hint-glow`)으로 강조합니다.
5.  **정답 확인 (Show Answers)**:
    *   현재 15장 속에서 조합할 수 있는 모든 세트 조합(각 카드의 번호와 미니어처 SVG 렌더링 포함)을 모달 창을 통해 확인할 수 있습니다.

---

## 3. UI/UX 화면 구성 및 디자인 시스템

### 3.1. 레이아웃 구조 (Next.js Component-driven Layout)
*   **Header / Header Stats (`<Header />`)**:
    *   좌측: 로고 (`SOLOSET`, `SOLO`는 Neon Cyan 강조 색상).
    *   우측: 스코어 정보 패널 (남은 덱 수 `DECK`, 찾은 세트 수 `SETS FOUND`, 경과 시간 `TIMER` 00:00).
*   **Main Workspace**:
    *   **좌측 (게임판 - `<GameBoard />`)**: 15장의 카드가 반응형 그리드(`grid grid-cols-3 md:grid-cols-5 gap-4`)로 배열됩니다.
    *   **우측 (사이드바 - `<Sidebar />`)**:
        *   발견한 세트 기록 목록 (`<HistoryLog />`): 각 세트의 타임스탬프, 매칭된 3장 카드의 미니어처, 보드 상의 위치(예: `위치: [1, 5, 12]`)를 표기합니다.
        *   컨트롤 패널: 힌트(HINT), 정답 확인(ANSWERS), 게임 리셋(RESET) 버튼 배치.
*   **Answers Modal (`<AnswersModal />`)**:
    *   글래스모피즘 스타일의 팝업 창. 현재 보드에서 성립 가능한 모든 세트의 수와 각 조합의 미니어처 카드를 리스트로 보여줍니다.
*   **Toast Alert System (`<Toast />`)**:
    *   화면 최상단에 부드럽게 등장했다 사라지는 Toast 알림 (성공, 오답, 중복 경고 등).

### 3.2. 프리미엄 디자인 콘셉트 (Tailwind CSS 활용)
*   **배경 (Theme)**:
    *   Slate 계열의 세련된 그라데이션 (`bg-gradient-to-br from-slate-50 to-slate-200`).
    *   잔잔한 점선 또는 별빛 오버레이 효과(`stars-overlay`)를 주어 깊이감 있는 텍스트 질감 표현.
*   **유리 효과 (Glassmorphism)**:
    *   대시보드 패널, 헤더, 모달은 투명도와 블러가 적용된 유리 질감 구현 (`bg-white/70 backdrop-blur-md border border-slate-200/50 shadow-lg`).
*   **카드 디자인 & 피드백**:
    *   기본 카드: 흰색 반투명 배경에 부드러운 섀도우.
    *   호버 상태: 살짝 위로 뜨며 밝아지는 부드러운 전환 효과 (`hover:-translate-y-1 hover:scale-[1.02] hover:bg-white/90 transition-all duration-300`).
    *   선택 상태 (`selected`): Neon Cyan 테두리 글로우 효과 (`ring-2 ring-sky-500 shadow-[0_0_12px_rgba(0,136,204,0.25)]`).
    *   힌트 상태 (`hint-glow`): Neon Green 글로우와 함께 테두리가 깜빡이는 펄스 애니메이션.
    *   성공 상태 (`success`): Neon Green 글로우 효과와 함께 카드 크기가 커진 후 페이드아웃되는 피드백.
    *   오답 상태 (`mismatch`): Neon Magenta 글로우 효과와 함께 좌우로 흔들리는 진동 피드백.

---

## 4. 기능적 요구사항 (Functional Requirements)

1.  **React State Management (useSetGame 훅)**:
    *   `deck`: 81장의 카드 배열.
    *   `board`: 15장의 카드(또는 빈 슬롯) 배열.
    *   `selected`: 선택된 카드들의 인덱스 배열 (최대 3개).
    *   `matchedSetKeys`: 찾은 세트들의 ID를 조합한 키들의 Set (중복 검사 및 라운드 종료 조건 체크용).
    *   `secondsElapsed` & `timer`: 게임 경과 시간 타이머.
2.  **반응형 최적화**:
    *   Tailwind 미디어 쿼리를 사용해 모바일 화면에서는 3열 5행(`grid-cols-3`), 태블릿 이상 데스크톱 화면에서는 5열 3행(`md:grid-cols-5`)으로 자동 전환되도록 설정.
3.  **SEO 및 접근성**:
    *   페이지 타이틀 ("Solo Set Challenge - 1인용 세트 보드게임") 및 Meta 설명 제공.
    *   HTML5 시맨틱 마크업 사용 (`<header>`, `<main>`, `<aside>`, `<section>`).
    *   각 카드 및 버튼 요소에 고유 ID 및 ARIA 속성 정의.
