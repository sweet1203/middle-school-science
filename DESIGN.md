# 중3 과학 멀티 학습 플랫폼 디자인 시스템

## 1. Atmosphere & Identity

집중을 방해하지 않는 어두운 과학 실험실을 닮은 학습 화면이다. 청록색은 탐구와 정답, 호박색은 주의와 핵심 공식을 나타내며, 조밀한 학습 정보를 명확한 계층으로 정돈한다.

## 2. Color

| Role | Token | Value | Usage |
|---|---|---|---|
| Surface/primary | `slate-900` | `#0f172a` | 페이지 배경 |
| Surface/secondary | `slate-800` | `#1e293b` | 패널과 탭 |
| Surface/deep | `slate-950` | `#020617` | 계산 결과와 강조 영역 |
| Text/primary | `slate-100` | `#f1f5f9` | 제목과 본문 |
| Text/secondary | `slate-400` | `#94a3b8` | 설명과 보조 정보 |
| Border/default | `slate-700` | `#334155` | 패널 구분선 |
| Accent/primary | `teal-400` | `#2dd4bf` | 탐색, 포커스, 정답 |
| Accent/secondary | `amber-400` | `#fbbf24` | 공식과 주의 정보 |
| Status/error | `rose-400` | `#fb7185` | 오답과 오류 |

색상은 위 Tailwind 토큰만 사용하고 청록색은 주요 상호작용과 성공 상태에 한정한다.

## 3. Typography

기본 글꼴은 Pretendard, Noto Sans KR, 시스템 산세리프 순이다. 페이지 제목은 20px/700, 섹션 제목은 18px/700, 본문은 14px/400, 보조 문구는 12px/400을 기준으로 한다. 수치와 공식은 고정폭 글꼴을 사용한다.

## 4. Spacing & Layout

4px 배수 간격 체계를 사용한다. 콘텐츠 최대 폭은 1280px이며 모바일 16px, 태블릿 24px, 데스크톱 32px 여백을 둔다. 768px 미만에서는 모든 주요 그리드를 단일 열로 전환한다.

## 5. Components

탭은 선택 시 짙은 표면과 청록색 텍스트로 표시한다. 학습 패널은 16px 모서리와 얇은 경계를 사용한다. 버튼은 hover, active, focus-visible 상태를 모두 제공하며 입력 필드는 항상 위쪽 레이블과 함께 사용한다.

## 6. Motion

화면 전환은 240ms 이내의 opacity와 transform만 사용한다. `prefers-reduced-motion`에서는 반복 및 전환 애니메이션을 사실상 제거한다.

## 7. Accessibility & Content

본문 대비는 WCAG AA 이상을 유지한다. 모든 입력은 연결된 레이블을 가지며 키보드 포커스는 청록색 2px 외곽선으로 표시한다. 과학 용어는 중학교 3학년 교육과정 수준의 한국어로 작성한다.
