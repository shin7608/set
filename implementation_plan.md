# Next.js & Tailwind CSS 기반 Set 보드게임 구현 계획서

기존 Vanilla HTML/CSS/JS 프로젝트를 Next.js (App Router), TypeScript, Tailwind CSS 스택으로 마이그레이션하여 모듈화되고 유지보수가 용이한 React 컴포넌트 아키텍처로 구축하기 위한 상세 계획입니다.

## User Review Required

> [!IMPORTANT]
> **프로젝트 빌드 및 폴더 구조**
> *   `create-next-app`을 활용하여 TypeScript, ESLint, Tailwind CSS, App Router(`src/` 디렉토리 포함) 환경으로 프로젝트를 구성합니다.
> *   모든 컴포넌트와 비즈니스 로직은 `src/components`, `src/hooks`, `src/utils` 폴더로 철저하게 관심사 분리(Separation of Concerns)를 실행합니다.

> [!TIP]
> **Tailwind CSS 커스텀 애니메이션 확장**
> *   Vanilla CSS로 작성했던 오답 진동(`.shake`), 정답 펄스(`.success`), 힌트 강조(`.hint-glow`) 애니메이션들을 `tailwind.config.ts` 파일의 `extend.keyframes` 및 `extend.animation` 속성에 추가하여 유틸리티 클래스 형태로 사용할 수 있게 구성합니다.

---

## Open Questions

> [!NOTE]
> *   Next.js 프로젝트를 초기화할 때 현재 폴더(`c:\Antigravity\set`)에 바로 설치해야 하므로, `npx create-next-app@latest ./` 명령을 실행할 예정입니다. 이때 기존 바닐라 웹앱 파일들(`index.html`, `style.css`, `app.js`)은 백업 폴더를 만들어 안전하게 옮기거나 필요시 정리하게 되는데 괜찮으실까요?

---

## Proposed Changes

폴더 구조를 아래와 같이 재구성하여 정교한 React 컴포넌트 시스템을 구축합니다.

### Next.js Project Structure

```
c:\Antigravity\set\
├── src/
│   ├── app/
│   │   ├── layout.tsx         # 전역 폰트 로드 및 HTML 골격
│   │   ├── page.tsx           # 게임 메인 대시보드
│   │   └── globals.css        # Tailwind 지시어 및 기본 베이스 스타일
│   ├── components/
│   │   ├── Header.tsx         # 타이머 및 스코어 헤더
│   │   ├── GameBoard.tsx      # 15장 카드 배치 Grid
│   │   ├── Card.tsx           # 개별 SVG 렌더링 카드 컴포넌트
│   │   ├── Sidebar.tsx        # 기록 로그 및 컨트롤 버튼
│   │   ├── HistoryLog.tsx     # 발견한 세트 기록 리스트
│   │   ├── AnswersModal.tsx   # 정답 리스트 모달 팝업
│   │   └── Toast.tsx          # 성공/오답/중복 피드백 토스트
│   ├── hooks/
│   │   └── useSetGame.ts      # 상태 제어 커스텀 훅 (Deck, Board, Selection, Timer)
│   └── utils/
│       └── gameLogic.ts       # 순수 함수 게임 도메인 로직 (Set 체크, 셔플, 정답 추출)
├── tailwind.config.ts         # Neon 컬러 테마 및 Keyframe 확장 설정
└── package.json
```

---

### 구성 요소별 변경 상세 계획

#### [NEW] [tailwind.config.ts](file:///c:/Antigravity/set/tailwind.config.ts)
*   **역할**: 라이트 모드 글래스모피즘 전용 컬러 및 애니메이션 설정.
*   **주요 확장**:
    *   `colors`: `neon-cyan` (#0088cc), `neon-green` (#10b981), `neon-magenta` (#db2777).
    *   `keyframes` & `animation`:
        *   `shake`: 오답 선택 시 좌우로 흔들리는 모션.
        *   `successPulse`: 정답 매칭 시 크기가 커졌다가 작아지는 모션.
        *   `dealCard`: 카드 딜링 시 회전하며 페이드인되는 모션.
        *   `pulseBorder`: 힌트 하이라이트 상태에서 테두리가 부드럽게 점멸하고 뜨는 모션.

#### [NEW] [gameLogic.ts](file:///c:/Antigravity/set/src/utils/gameLogic.ts)
*   **역할**: React 상태와 의존성 없는 유틸리티 함수 구현.
*   **주요 함수**:
    *   `createDeck()`: 81장 카드 객체 배열 생성.
    *   `shuffleDeck(deck)`: Fisher-Yates 셔플.
    *   `checkIsSet(c1, c2, c3)`: `(c1[prop] + c2[prop] + c3[prop]) % 3 === 0` 판정.
    *   `findAllSets(board)`: 15장 중 세트가 성립하는 모든 조합(인덱스 배열 목록) 반환.

#### [NEW] [useSetGame.ts](file:///c:/Antigravity/set/src/hooks/useSetGame.ts)
*   **역할**: 게임 엔진 상태 관리 및 조작 로직 캡슐화.
*   **주요 State**:
    *   `board` (Card[]), `selected` (number[]), `setsFoundCount` (number), `secondsElapsed` (number), `matchedSetKeys` (Set<string>).
*   **제공 Handler & Logic**:
    *   `selectCard(index)`: 카드 선택/해제 로직 및 3장 도달 시 자동 검증.
    *   `showHint()`: 현재 보드의 정답 세트 중 첫 번째를 찾아 임시 상태 하이라이트 트리거.
    *   `resetGame()`: 전체 상태 초기화 및 재생성.
    *   **라운드 자동 완료 감지**: `matchedSetKeys.size === totalSetsOnBoard` 상태가 되면 자동으로 라운드 완료 안내와 함께 보드를 덱으로 회수 및 재딜링.

#### [NEW] [Card.tsx](file:///c:/Antigravity/set/src/components/Card.tsx)
*   **역할**: 카드 정보를 받아 동적으로 SVG 도형들을 렌더링.
*   **주요 속성**:
    *   `card`: 모양, 색상, 개수, 음영 데이터 객체.
    *   `isSelected`: 선택 여부 (Tailwind 링 및 글로우 효과 적용).
    *   `isHinted`: 힌트 하이라이트 여부 (애니메이션 적용).
    *   `status`: 'success' | 'mismatch' | null (매칭 결과 애니메이션 적용).

#### [NEW] [AnswersModal.tsx](file:///c:/Antigravity/set/src/components/AnswersModal.tsx)
*   **역할**: 조합 가능한 모든 세트 모달 창 표시.
*   **특징**:
    *   전달받은 모든 정답 목록을 돌며, 각각에 대해 3장 카드의 실시간 미니어처 SVG 형상을 가로 배치해 표시.

---

## Verification Plan

### Automated Tests
*   `npm run build` 명령을 실행해 TypeScript 컴파일 에러 및 Next.js 정적 번들 빌드 정상 동작 여부 검증.

### Manual Verification
1.  **프로젝트 부팅 및 로딩**: `npm run dev` 구동 후 로컬 서버(localhost:3000) 진입 시 카드판 정상 출력 검증.
2.  **Tailwind 스타일 검증**: 화이트/라이트 모드 배경 및 글래스모피즘 컴포넌트 마감 상태 확인.
3.  **정답 확인 기능**: "정답 확인" 클릭 시 모달이 정상 팝업되며 모든 성립 세트 미니어처가 뜨는지 확인.
4.  **카드 고정 및 중복 검증**: 세트 완성 시 우측 로그엔 기록되되 카드는 그대로 유지되는지, 같은 카드를 다시 고르면 중복 토스트가 잘 뜨는지 확인.
5.  **라운드 완료 및 자동 전환 검증**: 보드 내에 성립 가능한 모든 세트를 찾아 완료했을 때, 자동으로 오버레이가 나타나며 보드를 리샤플하여 새로운 라운드가 활성화되는지 검증.
