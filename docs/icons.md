# 아이콘

design-source의 아이콘은 **[Lucide](https://lucide.dev)**를 씁니다. 코드와 Figma가 같은 아이콘을 같은 이름으로 씁니다.

## 출처와 라이선스

| 항목        | 내용                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------- |
| 출처        | Lucide — https://lucide.dev · https://github.com/lucide-icons/lucide                            |
| 라이선스    | **ISC License** (Copyright (c) Lucide Icons and Contributors)                                   |
| 일부 아이콘 | Feather에서 유래한 아이콘은 **MIT License** (Copyright (c) 2013-present Cole Bemis)도 함께 적용 |
| 확인한 날   | 2026-11-18, Lucide 저장소 `LICENSE`, npm `lucide-react` 1.74.0 (license: ISC)                   |

- 두 라이선스 모두 상업적 사용 · 수정 · 배포를 허용합니다. 조건은 **저작권 표시와 라이선스 문구를 함께 두는 것**입니다.
- Feather 유래 아이콘 목록은 Lucide 저장소의 [`LICENSE`](https://github.com/lucide-icons/lucide/blob/main/LICENSE) 파일에 있습니다.

지금 쓰는 아이콘

| Lucide 이름     | 쓰는 곳                                                           | 라이선스                 | React (`lucide-react`) | Figma 컴포넌트                          |
| --------------- | ----------------------------------------------------------------- | ------------------------ | ---------------------- | --------------------------------------- |
| `loader-circle` | Button `spinner`                                                  | ISC                      | `LoaderCircle`         | `icon/loader-circle`                    |
| `plus`          | Button · IconButton 예시                                          | ISC + MIT (Feather 유래) | `Plus`                 | `icon/plus`                             |
| `arrow-right`   | Button 아이콘 예시                                                | ISC + MIT (Feather 유래) | `ArrowRight`           | `icon/arrow-right`                      |
| `check`         | Checkbox의 선택 표시, Figma 사용 예시의 "좋은 예"                 | ISC + MIT (Feather 유래) | `Check`                | `icon/check`                            |
| `minus`         | Checkbox의 일부 선택 표시                                         | ISC + MIT (Feather 유래) | `Minus`                | `icon/minus`                            |
| `chevron-down`  | Select · Accordion의 펼침 표시                                    | ISC + MIT (Feather 유래) | `ChevronDown`          | `icon/chevron-down`                     |
| `x`             | Dialog의 닫기, IconButton 예시(닫기), Figma 사용 예시의 "나쁜 예" | ISC + MIT (Feather 유래) | `X`                    | `icon/x`                                |
| `trash`         | IconButton 예시(삭제)                                             | ISC + MIT (Feather 유래) | `Trash`                | `icon/trash`                            |
| `pin`           | IconButton 예시(고정)                                             | ISC                      | `Pin`                  | `icon/pin`, 채운 것은 `icon/pin-filled` |
| `question-mark` | Tooltip 예시(안내)                                                | ISC                      | `QuestionMark`         | `icon/question-mark`                    |

새 아이콘을 쓰면 이 표에 추가합니다.

가이드 사이트에만 쓰는 아이콘. 컴포넌트에 쓰지 않아서 Figma 컴포넌트는 만들지 않습니다. 라이선스는 `lucide-react`의 `LICENSE`에 있는 Feather 목록으로 확인했습니다(2026-12-31). Figma와 GitHub는 회사 로고 대신 Lucide 아이콘을 씁니다.

| Lucide 이름       | 쓰는 곳                         | 라이선스                 | React (`lucide-react`) |
| ----------------- | ------------------------------- | ------------------------ | ---------------------- |
| `rocket`          | 위쪽 메뉴의 시작하기            | ISC                      | `Rocket`               |
| `swatch-book`     | 위쪽 메뉴의 파운데이션          | ISC                      | `SwatchBook`           |
| `component`       | 위쪽 메뉴의 컴포넌트            | ISC                      | `Component`            |
| `palette`         | 위쪽 메뉴의 테마, 첫 화면       | ISC                      | `Palette`              |
| `book-open`       | 위쪽 메뉴의 규칙, 첫 화면, 특징 | ISC                      | `BookOpen`             |
| `git-branch`      | 위쪽 메뉴의 기여하기            | ISC                      | `GitBranch`            |
| `layers`          | 첫 화면                         | ISC                      | `Layers`               |
| `panels-top-left` | Storybook 링크                  | ISC + MIT (Feather 유래) | `PanelsTopLeft`        |
| `pen-tool`        | Figma 링크                      | ISC                      | `PenTool`              |
| `code`            | GitHub 링크, 특징의 개발자      | ISC + MIT (Feather 유래) | `Code`                 |
| `lightbulb`       | 위쪽 메뉴의 특징                | ISC                      | `Lightbulb`            |
| `clipboard-list`  | 특징의 기획자                   | ISC                      | `ClipboardList`        |
| `layout-template` | 특징의 퍼블리셔                 | ISC                      | `LayoutTemplate`       |
| `accessibility`   | 특징의 접근성 담당              | ISC                      | `Accessibility`        |
| `moon`            | 다크로 바꾸기                   | ISC + MIT (Feather 유래) | `Moon`                 |
| `sun`             | 라이트로 바꾸기                 | ISC                      | `Sun`                  |
| `menu`            | 좁은 화면의 메뉴 열기           | ISC                      | `Menu`                 |
| `copy`            | 복사 버튼                       | ISC                      | `Copy`                 |

## 코드

| 플랫폼         | 패키지                                                  |
| -------------- | ------------------------------------------------------- |
| React          | `lucide-react`                                          |
| Vue (예정)     | Lucide 공식 Vue 패키지 (도입할 때 패키지 이름 확인)     |
| Angular (예정) | Lucide 공식 Angular 패키지 (도입할 때 패키지 이름 확인) |

- 아이콘을 쓰는 컴포넌트는 패키지의 `package.json`에 `lucide-react`를 의존성으로 선언합니다. 서비스가 설치할 때 함께 설치됩니다.
- npm 패키지 안에 라이선스 파일이 포함되어 있으므로 서비스 코드에서 따로 표시할 것은 없습니다.
- 크기는 의미 토큰 `size.icon.*`, 색은 `currentColor`(글자 색), 선 두께는 Lucide 기본값(2)을 씁니다.

## Figma

- Lucide SVG를 가져와 라이브러리에 **아이콘 컴포넌트**로 만듭니다. 이름은 `icon/<Lucide 이름>`(예: `icon/plus`)입니다. 코드에서 `fill="currentColor"`로 채워 쓰는 아이콘은 `-filled`를 붙인 컴포넌트를 따로 둡니다(예: `icon/pin-filled`).
- 필요한 아이콘만 추가합니다. 지금은 위 표의 아이콘이고 `Icons` 페이지에 있습니다. `npm run figma:components`가 만드는 코드로 추가합니다.
- 라이브러리 파일에 라이선스 표시를 둡니다: 아이콘 페이지에 "Icons: Lucide (ISC), some derived from Feather (MIT)"와 위 `LICENSE` 링크를 적습니다.
- 선은 면으로 바꿔 둡니다(레이어 이름 `shape`). 크기를 바꿔도 선 두께가 코드처럼 함께 줄고, instance에서 채우기를 글자 색 변수로 바꿀 수 있습니다.
