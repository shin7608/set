# PRD (Product Requirements Document) - 1인용 Set 보드게임 웹앱 (Next.js & Tailwind CSS)

본 문서는 Next.js와 Tailwind CSS를 활용해 새롭게 설계하는 1인용 인터랙티브 'Set(세트)' 보드게임 웹앱의 요구사항을 정의합니다.

---

## 1. 프로젝트 개요
*   **프로젝트명**: Solo Set Challenge (Next.js Edition)
*   **플랫폼**: 웹 브라우저 (데스크톱 및 태블릿 최적화, 반응형 지원)
*   **개발 스택**: Next.js (App Router), React 18, TypeScript, Tailwind CSS, Lucide React (아이콘)
*   **핵심 목적**: 혼자서 15장의 고정된 카드 중 성립 가능한 세트(Set)를 찾아내며, 정답 확인 모달을 통해 모든 경우의 수를 파악하고 훈련할 수 있는 고품질의 인터랙티브 웹앱 서비스 제공.

---

## 2. 게임 규칙 및 핵심 메커니즘

### 2.1. 카드의 4가지 속성 (총 81장)
1.  **모양 (Shape)**: 타원 (Oval), 물결 (Squiggle), 다이아몬드 (Diamond)
2.  **색상 (Color)**: 빨간색 (Red), 초록색 (Green), 보라색 (Purple)
3.  **개수 (Number)**: 1개, 2개, 3개
4.  **음영 (Shading)**: 채우기 (Solid), 빗금 (Striped), 테두리만 (Open)

### 2.2. 세트(Set) 판정 및 게임 진행
*   **Set 검증**: 선택한 3장의 카드에 대해 각 속성의 합을 3으로 나눈 나머지가 0이어야 함 (`(a + b + c) % 3 === 0`).
*   **카드 구성 고정 (Non-Replacement)**: 세트를 맞추더라도 덱에서 새로운 카드를 공급하지 않고, 기존 15장의 카드가 화면에 계속 유지됩니다.
*   **중복 매칭 방지**: 사용자가 이미 맞춘 세트 조합을 다시 선택하면 중복 처리되며 점수가 올라가지 않고 경고 메시지가 발생합니다.
*   **정답 확인 (Show Answers)**: 현재 15장의 카드 속에서 조합할 수 있는 모든 세트 조합(위치 및 미니어처 그래픽)을 모달 창을 통해 알려줍니다.

---

## 3. UI/UX 화면 구성 및 디자인 시스템

### 3.1. 레이아웃 구조 (Next.js Component-driven Layout)
*   **Header / Header Stats (`<Header />`)**:
    *   로고, 세트 스코어, 경과 시간 타이머 표시. (카드 구성이 고정되므로 남은 덱 수는 미표시되거나 고정 처리)
*   **Main Workspace**:
    *   **좌측 (게임판 - `<GameBoard />`)**: 15장의 카드가 CSS Grid 격자로 배열됨.
    *   **우측 (사이드바 - `<Sidebar />`)**:
        *   성공한 Set 리스트 기록 (`<HistoryLog />`).
        *   컨트롤 패널: 힌트(HINT), 정답 확인(ANSWERS), 게임 리셋(RESET) 버튼 배치.
*   **Answers Modal (`<AnswersModal />`)**:
    *   "정답 확인" 클릭 시 나타나는 글래스모피즘 팝업 레이아웃. 조합 가능한 모든 정답 세트와 각 카드 미니어처 출력.
*   **Toast Alert System (`<Toast />`)**:
    *   성공 알림("세트를 찾았습니다! 🎉"), 오답 알림("틀렸습니다! 세트가 아닙니다. ❌"), 중복 매칭 알림("이미 찾은 세트입니다! ⚠️")을 제공하는 최상단 토스트 시스템.

### 3.2. 프리미엄 디자인 콘셉트 (Tailwind CSS 활용)
*   **Color Theme**: 
    *   배경: Tailwind `slate-50`에서 `slate-200`으로 이어지는 부드럽고 세련된 라이트그레이 그라데이션.
    *   텍스트: `text-slate-900`(주요 타이틀) 및 `text-slate-600`(보조 레이블).
    *   유리 재질(Glassmorphism): `bg-white/70 backdrop-blur-md border border-slate-200/50 shadow-md`
*   **카드 테마 및 애니메이션**:
    *   호버 효과: `hover:-translate-y-1 hover:scale-[1.02] hover:bg-white/90 transition-all duration-300`
    *   선택 상태: 테두리에 `sky-500` 네온 글로우 링 적용.
    *   애니메이션:
        *   오답 시 좌우 흔들리는 `animate-shake` 커스텀 애니메이션 적용 (Tailwind config 확장).
        *   성공 시 펄싱 효과를 주는 `animate-success-pulse`.

---

## 4. 기능적 요구사항 (Functional Requirements)

1.  **React State Management**:
    *   `board`: 15장의 카드 객체 배열.
    *   `selected`: 선택된 카드의 인덱스 배열 (최대 3개).
    *   `matchedSets`: 이미 발견한 세트 조합의 키(Set) 세트.
    *   `isAnswersOpen`: 정답 확인 모달의 가시성 상태.
2.  **정답 추출 알고리즘**:
    *   15장의 카드 중 세 장을 고르는 모든 조합($_{15}C_3 = 455$가지)을 전수 조사하여 유효한 세트 목록을 실시간 계산.
3.  **반응형 최적화**:
    *   Tailwind `grid-cols-3 md:grid-cols-5` 지시어를 사용해 모바일은 5행 3열, 데스크톱은 3행 5열 그리드로 미디어 쿼리 없이 반응형 격자 구축.
