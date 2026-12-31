# Figma 변수 동기화

`tokens/`(DTCG)의 디자인 토큰을 Figma 라이브러리 파일의 변수와 텍스트 스타일로 동기화합니다.

- Figma 파일: [design-source-Library](https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library) (fileKey `o0ETVcEEdpXzTv5Nc2XmDS`)
- 실행 도구: Claude Code + Figma MCP (`use_figma`)
- 이름 규칙: [docs/naming.md](../../docs/naming.md)

## 언제 실행하나

`tokens/`를 바꾼 뒤(값 변경, 토큰 추가, 다크 모드 추가 등) 다시 실행합니다. 몇 번을 실행해도 중복으로 생기지 않습니다.

## 실행 방법

### 1. 동기화 코드 생성

```bash
npm run figma:variables
```

`scripts/figma/out/`에 Figma에서 실행할 코드가 생깁니다(git에 올리지 않음).

| 파일                                   | 내용                                          |
| -------------------------------------- | --------------------------------------------- |
| `1-primitives-color.js`                | Primitives 컬렉션 + 원색 색상                 |
| `2-primitives-dimension-typography.js` | 간격 · 모서리 · 타이포                        |
| `3-semantic.js`                        | Semantic 컬렉션 + 의미 토큰 (Primitives 참조) |
| `4-text-styles.js`                     | 타이포 묶음 → 텍스트 스타일 `font/*`          |
| `5-verify.js`                          | Figma를 다시 읽어 tokens/와 비교 (읽기만)     |

### 2. Figma MCP로 순서대로 실행

Claude Code에 이렇게 요청합니다.

> scripts/figma/README.md 대로 Figma 변수를 동기화해줘.

Claude는 `out/`의 파일 1 → 2 → 3 → 4 → 5를 순서대로 `use_figma`로 실행합니다. 3번은 Primitives가, 4번은 Semantic 변수가 있어야 하므로 이 순서를 지킵니다. 바뀌지 않은 단계(예: 원색 색상이 그대로면 1번)는 건너뛰어도 되고, 5번이 모두 확인합니다.

각 단계는 `created`(새로 만듦), `updated`(갱신), `errors`, `orphans`(Figma에만 있는 변수 · 스타일)를 돌려줍니다.

### 3. 결과 확인

`5-verify.js`의 결과에서 두 컬렉션(`report`)과 텍스트 스타일(`textStyles`) 모두 `matched`가 `expected`와 같고 `mismatches`가 비어 있으면 완료입니다.

`fonts`에는 `font-family` 변수의 폰트를 Figma MCP가 실제로 불러올 수 있는지(`loadFontAsync`), `font-weight` 토큰마다 해당 스타일이 있는지가 나옵니다. `load`가 `ok`가 아니면 Figma에서 그 굵기를 쓸 수 없습니다.

## 동작 방식

- **갱신 우선:** 컬렉션 · 변수 · 텍스트 스타일을 **이름으로 찾아** 있으면 갱신하고(변수: 값 · 참조 · 코드 이름 · scope, 스타일: 폰트 · 크기 · 줄 높이 · 변수 연결), 없을 때만 만듭니다. 다시 실행해도 중복으로 생기지 않습니다.
- **삭제하지 않음:** `tokens/`에서 지운 토큰(과 `font/*` 텍스트 스타일)은 Figma에서 자동으로 지우지 않고 `orphans`로 알려줍니다. 디자인에서 쓰는 중일 수 있으니 확인 후 Figma에서 직접 지웁니다.
- **타입이 바뀐 경우:** 같은 이름인데 타입이 다르면(예: 숫자 → 색상) 건너뛰고 `errors`로 알려줍니다.

## 변환 규칙

| tokens/                               | Figma                                                         |
| ------------------------------------- | ------------------------------------------------------------- |
| `tokens/primitive/*.json`             | 컬렉션 `Primitives`, 모드 `Value`                             |
| `tokens/semantic/<이름>.<모드>.json`  | 컬렉션 `Semantic`, 모드는 파일 이름에서 (`light` → `Light`)   |
| `tokens/semantic/<이름>.json`         | 컬렉션 `Semantic`, **모든 모드에 같은 값** (간격 · 모서리 등) |
| 토큰 경로 `color.text.default`        | 변수 이름 `color/text/default`                                |
| (모든 변수)                           | 코드 이름(WEB) `var(--ds-color-text-default)`                 |
| `color` (`#RRGGBB`)                   | 색상 변수                                                     |
| `dimension` (`{ value, unit: "px" }`) | 숫자 변수 (px 값)                                             |
| `fontWeight`, `number`                | 숫자 변수                                                     |
| `fontFamily` (목록)                   | 문자 변수, **첫 번째 폰트 이름만** (`Noto Sans KR`)           |
| 참조 `"{color.blue.600}"`             | 변수 참조(alias) → `Primitives / color/blue/600`              |

다크 모드는 `tokens/semantic/color.dark.json`에 있습니다. `Semantic` 컬렉션의 `Dark` 모드에 들어갑니다. 컴포넌트는 하나만 두고, 다크 화면은 프레임의 변수 모드를 `Dark`로 바꿔서 봅니다.

## scope (선택 목록에 보이는 곳)

규칙은 `build-variables.mjs`의 `PRIMITIVE_SCOPES`, `SEMANTIC_SCOPES`에 있습니다. 규칙에 없는 새 분류의 토큰을 추가하면 생성 단계에서 오류가 나므로, 여기에 scope를 먼저 정합니다.

| 변수                                     | scope                                                    |
| ---------------------------------------- | -------------------------------------------------------- |
| Primitives 전체                          | 없음 (숨김: 디자이너는 의미 토큰과 텍스트 스타일만 사용) |
| `color/primary*`                         | FRAME_FILL, SHAPE_FILL, TEXT_FILL                        |
| `color/danger*`                          | FRAME_FILL, SHAPE_FILL                                   |
| `color/text/*`                           | TEXT_FILL                                                |
| `color/background/*`                     | FRAME_FILL, SHAPE_FILL                                   |
| `color/border/*`                         | STROKE_COLOR                                             |
| `color/status/*`                         | TEXT_FILL, SHAPE_FILL, STROKE_COLOR                      |
| `border-width/focus-offset`              | GAP (포커스 링 레이어와 요소 사이 여백)                  |
| `border-width/*` (그 밖)                 | STROKE_FLOAT                                             |
| `size/control/*` · `size/icon/*`         | WIDTH_HEIGHT                                             |
| `spacing/inset/*` · `gap/*` · `layout/*` | GAP (오토 레이아웃 간격 · 안쪽 여백)                     |
| `radius/control` · `container` · `pill`  | CORNER_RADIUS                                            |
| `font/<용도>/<크기>/size`                | FONT_SIZE                                                |
| `font/<용도>/<크기>/weight`              | FONT_WEIGHT                                              |
| `font/<용도>/<크기>/family`              | FONT_FAMILY                                              |
| `font/<용도>/<크기>/line-height`         | 없음 (텍스트 스타일에서 %로 적용)                        |

원색은 의미 토큰의 참조 대상으로만 남습니다. 32px 이상의 큰 간격은 `spacing/layout/*`을 씁니다.

## 텍스트 스타일

타이포 묶음(`font.<용도>.<크기>.*`)마다 같은 이름의 텍스트 스타일을 만듭니다: `font/body/sm` ~ `font/heading/lg` (9개).

| 텍스트 스타일 속성 | 값                                                                             |
| ------------------ | ------------------------------------------------------------------------------ |
| 크기 · 굵기 · 폰트 | 같은 묶음의 Semantic 변수에 연결 (`font/label/md/size` 등)                     |
| 줄 높이            | %로 직접 입력 (`line-height` 1.25 → 125%). 변수에 연결하지 않음                |
| 폰트 스타일 이름   | 굵기에서 정함: 400 → Regular, 500 → Medium, 700 → Bold                         |
| 설명               | 대응하는 CSS 변수 (`var(--ds-font-label-md-{size,weight,line-height,family})`) |

## 알려진 제약

- **line-height:** 토큰 값은 배수(1.5)인데 Figma 줄 높이 변수는 숫자를 px로 해석합니다. 그래서 변수는 만들되 숨기고, 줄 높이는 텍스트 스타일에서 %(150%)로 적용합니다.
- **font-family:** Figma 문자 변수에는 폰트 이름 하나만 들어가므로 첫 번째 이름 `Noto Sans KR`만 넣습니다. 코드에서는 대체 폰트 목록까지 그대로 씁니다. 목록의 `Noto Sans KR Variable`은 레지스트리 항목 `fonts`(`registry/fonts/fonts.css`)가 배포하는 웹폰트 이름입니다.
- **Figma MCP는 Figma 서버의 폰트만 씁니다:** 로컬에만 설치한 폰트(예: Pretendard, macOS 기본 폰트)는 MCP 폰트 목록에 없어서 AI가 그 폰트로 텍스트를 만들 수 없습니다. 그래서 기본 폰트를 Figma 기본 폰트인 Noto Sans KR로 정했습니다(2026-11-17).
- **Noto Sans KR의 Figma 스타일:** Thin · Light · DemiLight · Regular · Medium · Bold · Black만 있고 SemiBold(600)가 없습니다. 그래서 `font-weight`는 Figma와 코드 양쪽에서 쓸 수 있는 400 · 500 · 700만 둡니다(2026-11-17, semibold 삭제).

# Figma 컴포넌트와 안내 화면

`components/<이름>/`의 props.json과 md 문서에서 Figma 컴포넌트와 안내 화면을 만듭니다. Figma에서 직접 고치지 않고, 문서를 고친 뒤 다시 만듭니다.

```bash
npm run figma:components
```

`scripts/figma/out/`에 생긴 파일을 번호 순서대로 `use_figma`로 실행합니다. 변수와 텍스트 스타일이 먼저 있어야 합니다(1~4번).

| 파일                  | Figma 페이지                               | 내용                                                                                                                                   |
| --------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `6-icons.js`          | `Icons`                                    | Lucide 아이콘 컴포넌트, 라이선스 표시                                                                                                  |
| `7-<이름>.js`         | `Button`, `IconButton`                     | 컴포넌트마다 84개. 치수와 색은 design.md의 표에서 읽음. IconButton의 색과 라인은 Button의 표를 씀                                      |
| `8-<이름>-screens.js` | `Button`, `IconButton`                     | "컴포넌트"(이름표가 붙은 목록), "비교"(Storybook의 States · Sizes · Variants와 대조, 라이트와 다크), "사용 예시"(usage.md의 코드 예시) |
| `9-common-screen.js`  | `사용 방법 (공통)`                         | 공통 규칙의 예시. 설명은 Specs에                                                                                                       |
| `10-verify-<이름>.js` | (읽기만)                                   | 다시 읽어 props.json · design.md · 토큰과 비교. 칠해진 색과, 화면에서 아이콘을 바꾼 버튼의 색도 검사. `bad`가 0이면 완료               |
| `11-spec-*.js`        | `Button`, `IconButton`, `사용 방법 (공통)` | md 원문을 Figma Specs로 넣음 (문서마다 파일 하나)                                                                                      |
| `12-verify-spec-*.js` | (읽기만)                                   | Specs를 다시 읽어 md와 비교. 모두 `같음`이면 완료                                                                                      |

- **모든 화면은 같은 틀을 씁니다.** 너비 1812, 옅은 회색 바탕, 화면 제목 32px → 구역 제목 20px → 흰 카드. 틀은 `components/tree.mjs`의 `screen` · `card` · `example` · `groups`에 있고, 새 컴포넌트도 이것으로 만듭니다.
- **목록의 이름표는 컴포넌트 묶음 밖에 있습니다.** Figma는 묶음 안에 글자를 둘 수 없어서, 이름표를 그린 카드 위에 묶음을 올려 칸을 맞춥니다. 옮길 때는 카드("컴포넌트")와 묶음("Button", "IconButton")을 함께 고릅니다. 기본값(`md`)은 왼쪽 위에 둡니다(Figma가 왼쪽 위를 기본 Variant로 씀).
- **설명은 md 원문을 Figma Specs로 넣습니다.** 요약하거나 고쳐 쓰지 않습니다. 원본은 `components/<이름>/`의 md 6종과 [docs/guidelines/](../../docs/guidelines/)의 공통 문서 4개이고, Specs에서 고치지 않습니다.
  - Specs가 frontmatter를 제목으로 잘못 읽어서, 맨 위 정보만 코드 블록으로 감싸 넣습니다. 글자는 그대로입니다.
  - 비교할 때는 빈 줄, 표의 정렬용 빈칸, Specs가 저장하며 붙이는 이스케이프 기호(`\`)만 맞춥니다.
  - 내용이 같으면 건드리지 않고, 다르면 문서 전체를 저장소 원문으로 바꿉니다. 이때 Specs에 단 댓글이 떨어질 수 있습니다.
- **"사용 예시"는 usage.md의 코드 블록에서 만듭니다.** 예시를 더하거나 고치면 명령을 다시 실행하고 `8-<이름>-screens.js`를 실행합니다.
  - `tsx` 예시는 빈 줄로 나누고, 첫 줄 `// 제목` 주석에서 제목을 가져옵니다. `<Button ... />`의 속성을 읽어 같은 속성의 인스턴스를 둡니다.
  - 첫 줄에 제목 주석이 없으면 md의 바로 위 제목을 씁니다. 제목 주석도 import도 없는 조각은 앞 조각에 이어 붙입니다.
  - `loading={값}`, `aria-disabled={값}`은 값이 false일 때와 true일 때를 나란히 둡니다.
  - `overflow: hidden`인 `<div>`는 같은 여백과 간격의 잘리는 상자로 만들고, 라인이 보이도록 버튼을 focus 상태로 둡니다.
  - 화면이 없는 예시(설치, 불러오기)는 빼지 않고 이유를 적습니다.
  - 구역 제목은 usage.md의 제목을 그대로 씁니다. "좋은 예"와 "나쁜 예"에는 아이콘을 붙입니다.
  - 읽을 줄 모르는 예시(기본이 아닌 아이콘, 다른 CSS 변수 등)가 있으면 명령이 실패합니다. 이때 `components/usage.mjs`(공통)나 `components/<이름>.mjs`에 방법을 더합니다.
- **색은 변수의 실제 값을 함께 넣습니다.** 임시 색을 넣고 변수만 연결하면, 다시 실행할 때 그 임시 색이 화면에 남습니다. 컴포넌트를 다시 만든 뒤에는 10번 검사와 화면 캡처로 확인합니다.
- **다시 실행하면** 컴포넌트는 이름으로 찾아 그 자리에서 갱신하고(인스턴스 연결 유지), 화면은 같은 프레임 안을 비우고 다시 그립니다. 이 프레임들 안에 직접 넣은 것은 지워집니다.
- **아이콘을 이미 들어 있는 것과 같은 아이콘으로 다시 지정하지 않습니다.** Figma가 아이콘의 색과 투명도를 원래대로 되돌립니다(2026-12-31 확인). 다른 아이콘으로 바꿀 때는 유지됩니다.
- **새 컴포넌트를 더할 때:** `components/kits.mjs`에 Variant 하나의 그림(`draw`)과 usage.md의 태그를 읽는 방법(`read`)을 적습니다. 컴포넌트 · 화면 · 검사가 `7-<이름>.js` 하나로 나옵니다. 실행하면 만든 것을 다시 읽어 데이터와 비교하고, 맞은 수(`ok`)와 다른 수(`bad`)를 돌려줍니다. 문서는 `11-spec-<이름>.js`(4종)와 `11-spec-<이름>-dev.js`(개발 · 퍼블리싱)에 들어갑니다.
- **여러 개를 한 번에:** `npm run figma:components -- label,input`처럼 이름을 적으면 함께 실행할 파일(`7-label+input.js`)도 만듭니다.
- **문서가 많으면 SVG로 옮깁니다.** `use_figma`는 인터넷을 읽지 못해 본문을 모두 코드에 적어야 합니다. 한 줄을 `<rect id="|줄 내용">` 하나로 담은 SVG를 `upload_assets`로 올리면, 레이어 이름에서 원문을 그대로 읽을 수 있습니다. 해시가 원문과 같은지 확인한 뒤 쓰고, 올린 임시 레이어는 지웁니다.
- 변수와 텍스트 스타일은 읽기만 합니다. 문서에서 없앤 Variant는 자동으로 지우지 않고 10번 결과에 나옵니다.

# Figma 파운데이션(Foundations) 페이지

토큰을 눈으로 확인하는 페이지입니다. Storybook의 `Foundations/Tokens`, 가이드 사이트의 "파운데이션"와 같은 순서 · 이름 · 묶음을 씁니다(원본: `apps/storybook/src/foundations/pages.ts`).

```bash
npm run figma:foundations
```

`scripts/figma/out/13-foundations.js`를 `use_figma`로 실행하면 `Icons` 앞에 `Foundations` 페이지를 만듭니다. 변수, 텍스트 스타일, 아이콘 컴포넌트가 먼저 있어야 합니다(1~6번).

- 견본은 Figma 변수와 텍스트 스타일에 연결합니다. 변수를 바꾸면 견본도 바뀝니다. 옆에 적힌 값(hex, px, 대비)은 글자라서, 토큰을 바꾸면 명령을 다시 실행합니다.
- 색은 라이트와 다크를 나란히 둡니다. 다크는 프레임의 변수 모드만 `Dark`로 바꾼 것입니다.
- 아이콘은 `Icons` 페이지의 컴포넌트를 가져다 놓은 것입니다.
- 실행하면 견본에 연결된 변수의 값을 다시 읽어 토큰과 비교하고, 맞은 수(`ok`)와 다른 것(`bad`)을 돌려줍니다.
- 다시 실행하면 같은 이름의 화면을 새로 그린 것으로 바꿉니다. 화면 안에 직접 넣은 것은 지워집니다.
- 파일이 5만 자를 넘어 한 번에 넣을 수 없습니다. 위의 "문서가 많으면 SVG로 옮깁니다"와 같은 방법으로 옮깁니다.
