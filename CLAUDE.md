# CLAUDE.md — AI 작업 규칙

이 저장소에서 작업하는 AI는 아래 규칙을 따른다.

## 작업 전

- 작업 전에 항상 [docs/vision.md](docs/vision.md)를 먼저 읽는다.
- **컴포넌트를 고치기 전에 그 컴포넌트의 문서를 읽는다.** `spec.md` → `development.md`, 마크업이나 스타일이면 `publishing.md`까지. 공통 문서는 [docs/guidelines/](docs/guidelines/)에 있다. 짝이 되는 컴포넌트가 적혀 있으면 함께 고친다.

## 저장소의 성격

- design-source는 **테마 적용이 쉬운 디자인 시스템**이다. 서비스는 npm 패키지로 설치해 **브랜드 색만 입혀** 쓰고, 모든 서비스가 같은 동작 · 접근성 · 품질을 유지한다. **우선순위는 통일성이다.**
- **통일성 원칙:** 서비스는 컴포넌트 코드를 보고, 가져다 쓰고, 감싸서 확장할 수 있지만 **컴포넌트 자체를 고치는 것은 이 저장소에서만** 한다. 패키지로 해결되지 않으면 설치형으로 복사해 다른 이름의 컴포넌트를 만든다("배포" 참고).
- 테마 API는 [docs/theming.md](docs/theming.md)에 있다. 서비스는 `theme.css`에서 CSS 변수를 덮어써 브랜드를 입힌다.
- 이 프로젝트는 "AI가 코딩하는 시대에 사람은 무엇을 결정하는가"를 확인하는 실험이기도 하다. **사람은 결정, AI는 실행 · 검증한다:** AI는 계획을 먼저 보여주고, 확인을 받은 뒤 실행 · 검사하고 결과를 보여준다. 판단이 필요한 설계 결정은 진행 전에 묻는다.

## 단일 원본

- 이 저장소가 기획·디자인·개발의 단일 원본(Single Source of Truth)이다.
- 저장소와 다른 곳(Figma, 코드, 문서)이 어긋나면 이 저장소를 기준으로 맞춘다.

## 디자인 토큰

- 색상·간격·폰트는 `tokens/`에 정의된 값만 쓴다.
- 하드코딩한 값(hex 색상, px 수치, 폰트 이름 등)은 쓰지 않는다.
- 필요한 값이 없으면 먼저 `tokens/`에 추가한다(DTCG 형식).
- **Figma와 코드 양쪽에서 쓸 수 없는 토큰 값은 만들지 않는다.** 예: Figma의 Noto Sans KR에는 SemiBold(600)가 없으므로 `font-weight`는 400 · 500 · 700만 둔다. 새 값을 추가할 때 `scripts/figma/out/5-verify.js` 결과(값 일치, 폰트 `load: ok`)로 확인한다.
- 토큰은 두 층이다.
  - `tokens/primitive/`: 원색 값. 브랜드를 바꿀 때 이 값만 바꾼다.
  - `tokens/semantic/`: 의미 토큰. 원색을 참조(`"{color.sky.400}"`)만 하고 값을 직접 쓰지 않는다.
- 다크 모드는 `semantic/color.dark.json`에 라이트와 같은 이름으로 값만 바꿔 둔다. **색 이름을 추가하면 두 파일에 모두 넣는다**(빠지면 `tokens:check` 실패). 다크는 `data-theme="dark"`를 붙였을 때만 켜진다.
- 모드와 상관없는 의미 토큰(간격 · 모서리 · 테두리 두께 · 타이포)은 모드 없는 파일 `semantic/<이름>.json`에 둔다. 모든 모드에 같은 값으로 들어간다.
- 타이포는 묶음(`font.<용도>.<크기>`)마다 `size` · `weight` · `line-height` · `family`를 둔다. 컴포넌트는 묶음의 네 변수를 함께 쓰고, Figma에서는 같은 이름의 텍스트 스타일을 쓴다.
- 이름 규칙은 [docs/naming.md](docs/naming.md)를 따른다. (`color.text.default` → `--ds-color-text-default` → Figma `color/text/default`)
- **토큰 이름은 약속이다.** CSS 변수 이름(`--ds-*`)은 서비스 테마의 입구다. 이름을 바꾸거나 지우면 **major 버전**이고, 머지 전에 사람에게 확인받는다. 이름은 추가만 자유롭게 한다.
- 텍스트·배경 조합은 WCAG AA(텍스트 4.5:1, UI 요소 3:1)를 지킨다. Storybook `Foundations/Tokens`에서 확인한다.
- 파운데이션(Foundations)의 순서 · 이름 · 묶음은 `apps/storybook/src/foundations/pages.ts` 한 곳에 둔다. Storybook, 가이드 사이트의 "파운데이션", Figma `Foundations` 페이지가 함께 쓴다.
- **`registry/tokens/tokens.css`는 생성 파일이지만 커밋한다.** (PR에서 바뀐 값을 보고, 토큰 이름이 지워졌는지 이전 버전과 비교하기 위해서다. 패키지에는 빌드할 때 복사해 넣는다) `tokens/`를 바꾸면 `npm run tokens`로 다시 생성해 함께 커밋하고, `npm run tokens:check`로 일치를 확인한다.
- 테마 API(덮어쓸 수 있는 변수)가 바뀌면 [docs/theming.md](docs/theming.md)와 `registry/theme/theme.example.css`를 함께 고친다.

## 컴포넌트

- 컴포넌트마다 `components/<name>/` 아래에 속성 데이터 1개와 문서 6종을 유지한다.
  - `<name>.props.json` 컴포넌트 속성(prop) 데이터. 규칙은 [docs/vision.md](docs/vision.md)의 "props.json 규칙"을 따른다.
  - `spec.md` 기능 명세 · `design.md` 디자인 가이드 · `usage.md` 사용법 · `a11y.md` 접근성
  - `development.md` 개발 · `publishing.md` 퍼블리싱: 항목마다 **규칙 → 이유 → 구현 방법**으로 쓴다. 실제 코드에 있는 것만 쓴다. 이유를 모르면 지어내지 않고 사람에게 묻고, 답이 없으면 "기록 없음"으로 적는다. 코드를 바꾸면 함께 고친다.
  - 다른 문서나 공통 규칙과 겹치면 복사하지 않고 링크한다.
- 새 컴포넌트는 `docs/templates/`의 템플릿으로 시작하고, 템플릿의 필수 섹션을 지운 채 두지 않는다.
- 모든 컴포넌트에 공통인 규칙(포커스, 비활성과 처리 중 등)의 원본은 [docs/guidelines/common.md](docs/guidelines/common.md)다. 개발은 [development.md](docs/guidelines/development.md), 퍼블리싱은 [publishing.md](docs/guidelines/publishing.md)다. 컴포넌트 문서와 어긋나면 이 문서를 기준으로 맞춘다.
- **Figma와 코드의 속성은 이름 · 값 · 기본값을 같게 한다.** 새 속성을 더하기 전에 [docs/guidelines/props.md](docs/guidelines/props.md)의 목록에서 같은 뜻의 이름을 찾아 쓴다. 없으면 `schemas/props-names.json`에 뜻을 적고, 한쪽에만 두면 이유(`only`)도 적는다. 같은 이름의 HTML 속성과 뜻이 다르면 다른 이름을 쓴다.
- 각 문서의 frontmatter(component, doc, figma, owner, status)를 채우고 최신으로 유지한다.
- Figma 컴포넌트 속성, 코드 타입, 문서의 prop 표는 `props.json`에서 생성한다. 생성된 결과물을 손으로 고치지 않는다.

### 작성 규칙 (패키지로 배포돼도, 복사돼도 그대로 동작하도록)

- **Button과 IconButton은 비슷한 코드를 두 벌로 둔다.** 폴더 하나만 복사해도 동작해야 하기 때문이다. 색 · 라인 · 누르기 막기를 바꾸면 둘을 함께 바꾼다. `SameAsButton` 테스트가 색과 라인을 비교한다.
- 컴포넌트는 자기 폴더 밖의 저장소 내부 경로(`@design-source/...`, `packages/...`, 상대 경로로 폴더 밖 참조)에 의존하지 않는다. 필요한 것은 npm 의존성(`packages/react-ui/package.json`)으로 선언한다. 같은 코드가 npm 패키지와 설치형으로 모두 나간다.
- 컴포넌트 파일은 토큰·폰트 CSS를 import하지 않는다. CSS 변수(`var(--ds-...)`)만 쓴다. 불러오기는 서비스 앱 진입점이 맡는다.
- **컴포넌트는 의미 토큰만 쓴다.** 원색 토큰(`--ds-color-sky-400` 등)과 값을 직접 쓰지 않는다.
  - 필요한 의미 토큰이 없으면(간격·모서리·타이포 포함) 먼저 `tokens/semantic/`에 추가한 뒤 쓴다.
- 서비스가 `className` · `style` · `ref`와 나머지 HTML 속성으로 확장할 수 있게 열어 둔다(전달받은 값을 루트 요소에 합친다).
- **루트 요소에 `data-ds="<컴포넌트 이름>"` · `data-variant` · `data-size` · `data-ds-state`를 붙인다.** 서비스가 클래스 대신 쓰는 스타일 입구다. 이 속성 이름과 값도 토큰 이름처럼 약속이다(바꾸거나 지우면 major).
  - `{...rest}` 뒤에 두어 서비스가 넘긴 값으로 바뀌지 않게 한다.
  - `data-ds-state`에는 CSS로 고를 수 없는 상태만 넣는다(default · disabled · loading). hover · pressed · focus는 넣지 않는다.
  - `data-state`는 쓰지 않는다. Radix 같은 라이브러리가 쓰는 이름이라, 서비스가 넘기면 그대로 통과시킨다.
  - **설치형 복사본은 `data-ds` 대신 `data-ds-local="<이름>"`을 쓴다**(예: `data-ds-local="toggle-button"`).
- **상태 로직은 화면 코드와 파일을 분리한다.** `<이름>.state.ts`에 두고 React를 import하지 않는다(예: `button.state.ts`).
  - 상태를 기억하는 컴포넌트(아코디언 등)는 상태 · 동작 · 접근성 속성 · 변경 알림을 **코어**(`components/<이름>/core/`, 순수 TypeScript)로 나눈다. 계산만 하는 로직은 연결부(`react/src/`) 안에 파일로 둔다.
  - **코어는 지금 따로 배포하지 않고 `react-ui`에 포함한다.** Angular를 시작할 때 `@noah-eunsoo/core` 하나로 배포한다.
    - 이유: 지금 코어를 쓰는 곳은 React뿐이라, 패키지를 나누면 버전을 맞추고 배포할 것만 늘어난다. 폴더와 검사로 나눠 두면 나중에 옮기기 쉽다.
    - 단점: 설치형으로 복사하면 코어도 함께 복사되어, 이후의 동작 · 접근성 수정을 `npm update`로 받지 못한다.
  - **코어와 `*.state.ts`는 React · Angular · CSS를 가져다 쓰지 않는다.** 연결부가 코어를 쓰고, 반대는 막는다. 코어는 `core/` 폴더 밖을 import하지 않는다. ESLint와 `packages:check`가 검사한다.
- **토큰과 CSS는 React와 무관하게 유지한다.** 다른 프레임워크에서도 그대로 쓸 수 있어야 한다.
- React 18 · 19에서 같은 코드로 동작하게 쓴다(React 19 전용 기능 금지, `forwardRef` 사용).
- 패키지에는 원본 소스(`src`, 읽기 쉬운 형태)가 함께 들어가 서비스 쪽 AI가 읽는다. 주석과 이름을 읽는 사람 기준으로 쓴다.

### 작업 순서

1. **명세:** `props.json` + `spec.md` + `design.md` + `a11y.md` (`usage.md`는 코드 완성 후)
2. **코드:** React 컴포넌트 + Storybook 스토리 + 동작 테스트 + `registry.json`의 설치형 항목 + `development.md` · `publishing.md` (npm 패키지에는 자동으로 들어간다)
3. **Figma:** 같은 `props.json`과 `design.md`로 Figma 컴포넌트 생성
4. **비교:** Storybook과 Figma를 나란히 비교하고 차이를 고친다. 접근성 확인(a11y.md 체크리스트)까지 마치면 md 6종의 frontmatter `status`를 `stable`로 바꾼다. NVDA처럼 지금 환경에서 할 수 없는 항목은 "확인 전"으로 적어 두고 넘어갈 수 있다

### Storybook 문서

- md 6종은 Storybook Docs 페이지에 **그대로** 표시된다(`apps/storybook/.storybook/docs/ComponentDocsPage.tsx`). Storybook용 문서를 따로 쓰지 않는다. md를 고치면 Docs도 바뀐다.
- 스토리 파일은 [docs/templates/component.stories.tsx](docs/templates/component.stories.tsx)로 시작한다: `tags: ['autodocs']`, `parameters.dsComponent: '<name>'`, 첫 번째 스토리는 `Playground`.
- **조절하는 화면과 보여 주는 화면을 나눈다.** `<Name>.stories.tsx`에는 `Playground`만 두고(탭: Controls · Actions · Code), 보여 주기만 하는 스토리는 `<Name>.examples.stories.tsx`(`Components/<Name>/예시`, 탭: Code)에 둔다.
- **Code 탭의 코드는 복사하면 그대로 쓸 수 있어야 한다.** Playground의 코드는 Controls의 값으로 자동으로 만든다. 예시의 코드는 **화면에 그린 컴포넌트에서 만든다**(`parameters.dsScreen`, 묶음 제목은 `data-code`). 상태를 기억하거나 배치까지 보여야 하는 예시만 `parameters.dsCode`에 직접 적는다. `npm run code:check`가 타입과, 화면의 컴포넌트가 코드에 모두 있는지를 검사한다.
- 스토리와 테스트는 `components/<이름>/react/stories/`에 둔다(패키지에 넣지 않음). 동작 테스트는 `<Name>.test.stories.tsx`(`Components/<Name>/Tests`, `tags: ['!autodocs', 'tests']`). 메뉴에는 숨겨져 있고, 검색 칸 옆 필터에서 `tests`를 켜면 보인다.
- Figma 링크는 md frontmatter의 `figma`에 넣는다(Docs 머리말에 표시).

- 모양이 정해지지 않은 새 컴포넌트는 디자이너가 Figma에서 먼저 탐색한 뒤 명세로 옮긴다. 이 경우 AI가 먼저 모양을 정하지 않는다.

## 배포 (npm 패키지 + 설치형)

- 저장소는 하나이고, **같은 원본을 두 가지로 포장해** 내보낸다. 구조와 이유는 [docs/vision.md](docs/vision.md) "5. 배포 구조".
- **기본은 npm 패키지(GitHub Packages, 비공개)다.** 서비스는 그대로 쓰거나 감싸서 쓴다.
  - **React 컴포넌트는 모두 `@noah-eunsoo/react-ui` 하나에 넣는다.** 컴포넌트마다 패키지를 만들지 않는다. 원본은 `components/<이름>/`에 두고 `packages/react-ui`가 모아서 빌드한다. 이유와 단점은 [docs/vision.md](docs/vision.md) "왜 패키지 하나인가".
  - 들어가는 것: 컴포넌트마다 `src`(읽기 전용), `dist`(CSS Modules를 미리 처리한 일반 CSS 포함), `props.json`, md 6종. `CHANGELOG`는 패키지에 하나. `exports`로 정해진 입구만 연다.
  - `@noah-eunsoo/tokens`는 별도 패키지이고 `react-ui`의 `dependencies`라서 함께 설치된다. 서비스는 토큰 CSS · 폰트 · 테마 템플릿을 `@noah-eunsoo/react-ui/…`로 불러온다.
  - `@noah-eunsoo/react-button`은 더 이상 쓰지 않는다. 1.2.0이 마지막이고 `react-ui`의 Button을 그대로 내보낸다. 코드를 넣지 않는다.
  - **소유자는 개인 계정 `@noah-eunsoo`다. 이름에 프레임워크를 표시한다**(예: `@noah-eunsoo/react-ui`). 토큰 패키지처럼 프레임워크와 무관한 것은 표시하지 않는다.
  - 소유자나 저장소 이름은 손으로 바꾸지 않는다. `npm run rename-owner`를 쓴다([docs/moving.md](docs/moving.md)). 지금 이름의 기준은 루트 `package.json`의 `repository`다.
  - 패키지 목록과 폴더 구조는 [docs/vision.md](docs/vision.md) "패키지와 폴더 구조"를 따른다.
  - **버전:** Changesets. 1.0.0에서 시작한다. 바뀐 패키지만 버전이 오른다. `react-ui`는 모든 컴포넌트가 같은 번호를 쓰므로, 변경 기록은 컴포넌트 이름으로 시작한다. 패키지를 바꾸는 PR에는 AI가 변경 기록(changeset)을 함께 쓴다. 쓰는 법과 배포 흐름은 [docs/releasing.md](docs/releasing.md)(토큰 · data 속성 이름 변경 · 삭제는 major).
  - **버전 PR을 머지하면 실제로 배포된다.** 배포한 버전은 되돌릴 수 없다고 본다.
  - 빌드와 배포는 CI가 같은 커밋에서 한다. 사람이 패키지 결과물에 손대지 않는다.
- **비상구는 설치형이다.** 복사하는 방법은 두 가지다: `react-ui`에 들어 있는 복사 명령(`npx @noah-eunsoo/react-ui copy`, 기본)과 shadcn 레지스트리(`registry.json`). 서비스용 문서에서는 **"개별 설치"**라고 쓴다. 패키지를 쓰면서 한 컴포넌트를 서비스에 맞게 커스텀할 때, 서비스 전용 컴포넌트를 새로 만들 때, 기여할 변형을 써 볼 때 쓴다.
  - **서비스에서만 쓸 것이라도 이슈를 먼저 만든다.** 왜 복사했는지 디자인 시스템 팀이 알아야 한다.
  - 메이저 버전별로 고정해서 제공한다. 태그(예: `react-ui-v1`)는 그 메이저의 마지막 배포를 가리킨다. (태그는 다음 과제. 지금은 `main`의 소스를 복사한다)
  - 복사 명령의 코드는 `packages/react-ui/bin/`에 있다. 이름을 바꾸는 규칙은 `scripts/packages/copy.test.mjs`가 컴포넌트 전체로 검사한다(`npm run packages:check`).
  - 연결부 소스는 **빠짐없이** 복사한다(화면 코드, CSS, `*.state.ts`, `*.props.gen.ts`). 코어가 있으면 함께 복사한다.
  - 복사본은 서비스의 `src/design-system/local/`에 두고, 패키지 컴포넌트와 다른 이름을 쓴다(예: `ToggleButton`).
  - 복사본 파일 머리에 원본 패키지와 버전, 복사한 이유, 관련 이슈를 남긴다.
  - 복사본도 토큰은 `react-ui`와 함께 설치된 npm 패키지를 쓰고, 같은 린트 규칙을 적용한다. 예외는 `local/`에 있고 머리 정보를 갖춘 파일의 HTML `<button>` 하나다.
- **서비스용 AI 규칙에는 이 순서를 명시한다:** 패키지 그대로 → 감싸기 → 설치형 복사(이슈 필수) → 역기여.
- **역기여:** 서비스의 좋은 변형은 이 저장소에 이슈로 받는다. 단계, 담당, 결정 기준은 [docs/contributing.md](docs/contributing.md).
  - 기존 컴포넌트에 추가 / 새 컴포넌트로 추가 / 서비스 전용으로 유지 중 무엇으로 할지는 **사람(디자인 시스템 팀)이 결정한다.**
  - 받기로 하면 **복사본을 붙여 넣지 않는다.** 명세 → 코드 → Figma → 비교 순서로 다시 만들고 패키지 버전을 올린다.
  - 서비스는 `npm update`로 새 버전을 받은 뒤 복사본을 지운다. 새 컴포넌트로 추가해도 같은 패키지라서 방법이 같다.
- 설치형 항목은 `registry.json`에 **컴포넌트만** 둔다. 토큰 · 폰트 · 테마 템플릿(`theme.example.css`)은 npm 패키지로만 준다. 복사하고 이름을 바꾸는 방법은 [docs/copy-install.md](docs/copy-install.md).
  - 컴포넌트의 소스 파일이나 의존성을 바꾸면 항목도 함께 고친다. 빠지면 `npm run registry:check`가 실패한다.
- **저장소는 공개, 패키지는 비공개다.** 커밋 · PR · 이슈 · Actions 기록이 모두 공개되므로 토큰, 개인 정보, 내부 주소를 적지 않는다.
- 가이드 사이트와 Storybook은 패키지를 배포한 뒤 GitHub Pages에 올린다(`pages.yml`). 배포하지 않은 버전을 설명하는 사이트를 먼저 공개하지 않는다.

## Figma

- Figma 작업 시 라이브러리 컴포넌트와 변수만 쓴다.
- Figma 라이브러리 파일: https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library
- `tokens/`를 바꾸면 [scripts/figma/README.md](scripts/figma/README.md) 절차로 Figma 변수와 텍스트 스타일을 다시 동기화하고, `5-verify.js` 결과가 모두 일치하는지 확인한다.
- 라이브러리에 없는 요소를 임의로 만들지 않는다.
- 아이콘은 Lucide만 쓴다(코드 `lucide-react`, Figma `icon/<Lucide 이름>` 컴포넌트). 새 아이콘을 쓰면 [docs/icons.md](docs/icons.md)의 표에 추가하고 라이선스(ISC, Feather 유래는 MIT)를 확인한다.

## 변경 절차 (PR과 머지)

- 작업은 브랜치에서 한다. `main`에 직접 커밋하거나 push하지 않는다.
- 검사 9가지(`npm run check`: tokens:check · props:check · build · packages:check · changeset:check · lint · format:check · registry:check · test)가 모두 통과하면 AI가 PR을 만든다. **머지는 사람이 한다.** 버전 PR도 같다. AI는 머지하지 않는다.
- 머지는 PR의 CI(GitHub Actions `CI`)가 통과한 뒤에만 한다. CI가 실패하면 AI가 고쳐서 다시 push한다.
  - `main`은 GitHub 브랜치 보호로 지킨다: PR 필수, `check` 통과 필수, 관리자도 예외 없음. 이 설정을 끄거나 우회하지 않는다.
- PR 본문에는 아래 섹션을 둔다. "결정"과 "발견"은 프로젝트 회고에 쓰므로 짧게라도 빠뜨리지 않는다(없으면 "없음").
  - **변경 요약**
  - **결정:** 작업 중 정한 것 (사람이 정한 것과 AI가 정한 것을 구분)
  - **발견:** 새로 알게 된 것 (문제, 제약, 정정한 것)
  - **검사 결과:** `npm run check`의 검사, Figma 동기화를 했다면 `5-verify.js` 결과
- 머지 방식은 merge commit이고, 머지한 브랜치는 지운다(사람이 머지했다고 알려 주면 AI가 정리한다).
- **다음 변경은 서비스에 영향이 크다.** PR 본문 맨 위에 무엇이 깨질 수 있는지 적어, 사람이 알고 머지하게 한다.
  - `registry.json`의 항목 이름 또는 설치 경로(`target`) 변경 · 삭제 (서비스 설치 명령이 깨진다)
  - 토큰 이름 변경 · 삭제 (서비스 `theme.css`와 Figma 디자인의 참조가 깨진다)
  - major 버전을 올리는 버전 PR
  - 컴포넌트의 `data-*` 속성 이름 · 값 변경 · 삭제, 패키지 이름 · `exports` 입구 변경 · 삭제 (서비스 코드가 깨진다)
  - 대량 파일 삭제
- 커밋 · push · PR 생성 자체는 작업의 일부로 진행한다. 단, 사람이 "보여주고 확인 후 커밋"을 요청한 작업은 그 요청을 따른다.

## 코드

- 지금은 React + TypeScript만 만든다.
- 나중에 Vue·Angular·Web Component를 생성기만 추가해서 지원할 수 있게 설계한다.
- `tokens/`와 `props.json`에는 특정 프레임워크에 묶인 정보를 넣지 않는다. event는 중립 이름(`click`)으로 적는다. React 이름(`onClick`)은 생성기가 만든다.

## 실행 명령

저장소 루트에서 실행한다. 처음 한 번은 `npm install`.

- `npm run tokens`: `tokens/` → `registry/tokens/tokens.css`(배포용), `packages/tokens/dist/`(npm 패키지) 생성
- `npm run tokens:check`: `registry/tokens/tokens.css`가 `tokens/`와 일치하는지, 라이트와 다크의 이름이 같은지 검사
- `npm run props` / `npm run props:check`: `components/*/*.props.json` → 코드 타입(`*.props.gen.ts`) · usage.md prop 표 · 전체 속성 목록(`docs/guidelines/props.md`) 생성 / 형식(`schemas/props.schema.json`), 이름(`schemas/props-names.json`), 일치 검사, 일부러 틀린 예시가 실패하는지 확인
- `npm run test`: Storybook 스토리를 테스트로 라이트 · 다크로 한 번씩 실행(play 함수 + axe 접근성 검사). 로컬은 설치된 Google Chrome, CI는 Playwright Chromium
- `npm run dev`: 토큰 생성 후 Storybook 실행 (http://localhost:6006)
- `npm run dev:docs`: 가이드 사이트 실행 (http://localhost:5180). 문서는 md 원본을 그대로 읽는다. 사이트용 사본을 만들지 않는다
- `npm run build`: 토큰 생성 + 패키지 빌드(`react-ui` → `react-button`) + Storybook과 가이드 사이트 타입 검사 + Code 탭의 코드 검사 + 가이드 사이트 빌드(깨진 링크가 있으면 실패)
- `npm run code:check`: Storybook의 Code 탭에 나오는 코드를 서비스처럼 패키지를 불러와 타입 검사. 예시는 화면에 있는 컴포넌트와 개수도 비교한다. `npm run build`에 들어 있다
- `npm run pages:build`: GitHub Pages에 올릴 가이드 사이트(루트)와 Storybook(`/storybook`) 빌드. 결과는 `apps/docs/dist/`
- `npm run packages:check`: 배포될 파일 기준으로 패키지 검사(이름, `exports`, 빠진 컴포넌트, 문서, 의존성, 토큰 이름), 코어의 React 금지, hover와 포커스 CSS 규칙 검사, 일부러 틀린 예시가 실패하는지 확인. 먼저 `npm run build`
- `npm run figma:variables`: Figma 변수 동기화 코드 생성
- `npm run figma:components`: 컴포넌트 문서와 props.json → Figma 컴포넌트 · 비교 화면 · "사용 예시" 화면 · Specs(md 원문)를 만드는 코드 생성. 문서를 바꾸면 다시 실행한다([scripts/figma/README.md](scripts/figma/README.md))
- `npm run figma:foundations`: 토큰 → Figma `Foundations` 페이지를 만드는 코드 생성. `tokens/`나 `docs/icons.md`를 바꾸면 다시 실행한다
- `npm run changeset:check`: 패키지에 들어가는 내용을 바꿨는데 변경 기록이 없으면 실패. 토큰 이름을 지웠는데 major가 아니어도 실패
- `npm run lint` / `npm run format` / `npm run format:check`: ESLint 검사 / Prettier 포맷 / 포맷 검사
- `npm run registry:check`: 설치형 항목 검사(빠진 파일, 설치 위치, 의존성, 일부러 틀린 예시)와 `shadcn build`(결과는 `node_modules/.cache/`에 버림)
- `npm run check`: 검사 9가지(tokens:check · props:check · build · packages:check · changeset:check · lint · format:check · registry:check · test)를 CI와 같은 순서로 실행

작업을 마치기 전에 `npm run check`가 통과하는지 확인한다. 같은 검사가 PR마다 GitHub Actions(`.github/workflows/ci.yml`)에서 돈다.

## 스타일

- 컴포넌트 스타일은 CSS Modules(일반 CSS)와 `--ds-*` CSS 변수로 작성한다.
- 값을 직접 쓰는 **예외**(토큰으로 만들지 않음, CSS에 주석으로 이유를 남긴다):
  - 애니메이션 · 전환 시간(예: 스피너 회전 `0.8s`, 전환 `0.1s` · `0.2s`): Figma에 시간 변수가 없어 "양쪽에서 쓸 수 있는 값만" 원칙상 토큰으로 만들지 않는다.
  - 스크린리더 전용 텍스트를 숨기는 표준 기법(`1px`, `clip-path` 등): 디자인 값이 아니다.
  - 고대비 모드(`forced-colors`)의 시스템 색(`GrayText` 등): 사용자가 정한 색이라 토큰으로 바꾸면 안 된다.
  - `0`, `100%`, `transparent`, `none` 같은 키워드 · 단위 없는 값.
- 컴포넌트 안에서 variant · size를 전달하는 내부 CSS 변수는 `--_` 접두사를 쓴다(예: `--_bg`). 서비스 테마 API가 아니다.
- 컴포넌트에 특정 프레임워크 전용 스타일 도구(CSS-in-JS, Tailwind 등)를 쓰지 않는다. Tailwind 프로젝트용 연결은 나중에 별도 선택 항목으로 제공한다.
- 패키지의 `dist/`와 `docs/`, `packages/react-ui/src/`, `registry/tokens/tokens.css`, `*.props.gen.ts`, usage.md의 prop 표, `docs/guidelines/props.md`의 속성 목록은 생성 결과물이다. 손으로 고치지 않는다.
