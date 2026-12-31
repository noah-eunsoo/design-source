# @noah-eunsoo/react-ui

## 2.0.0

### Major Changes

- 9082702: 속성 이름을 정리했습니다. 같은 이름의 HTML 속성과 뜻이 다르거나 컴포넌트마다 뜻이 다른 이름을 바꿨습니다. **옛 이름은 동작하지 않습니다.** 모양과 동작은 바뀌지 않습니다.

  - Accordion: `type` → `openMode`, `open` → `openItems`, `defaultOpen` → `defaultOpenItems`. AccordionItem: `value` → `itemId`, `title` → `heading`
  - Accordion: 타입과 값 목록 `AccordionType` → `AccordionOpenMode`, `accordionTypes` → `accordionOpenModes`
  - Dialog: `title` → `heading`, `onClose` → `onCloseRequest`
  - Label: `required` → `showRequired`. 입력칸의 `required`는 그대로입니다

  TypeScript를 쓰면 고칠 곳이 오류로 나옵니다.

## 1.3.0

### Minor Changes

- 105d749: 개별 설치: 컴포넌트를 복사하면서 이름까지 바꾸는 명령을 더했습니다. 파일, 컴포넌트, 타입의 이름과 `data-ds-local`을 바꾸고, 파일 머리에 원본 버전 · 이유 · 이슈를 적습니다.

  ```bash
  npx @noah-eunsoo/react-ui copy button ServiceButton --reason "복사한 이유" --issue "이슈 주소"
  ```

  `shadcn` 명령도 그대로 쓸 수 있습니다. 컴포넌트의 모양과 동작은 바뀌지 않습니다.

## 1.2.1

### Patch Changes

- 07bc052: 컴포넌트마다 개발 문서(`development.md`)와 퍼블리싱 문서(`publishing.md`)를 더했습니다. 코드 구조와 스타일 규칙의 이유, 서비스에서 덮어써도 되는 것과 안 되는 것을 적었습니다. 컴포넌트의 동작과 모양은 바뀌지 않습니다.

  Dialog: 삭제처럼 되돌리기 어려운 동작은 오른쪽 버튼에 `danger`를 쓰도록 안내를 고치고, 창을 연 버튼이 사라질 때 포커스를 옮기는 예시를 더했습니다.

## 1.2.0

### Minor Changes

- 5d643f3: Accordion: 제목을 누르면 내용을 펼치는 `Accordion`과 `AccordionItem`을 추가했습니다. 여러 개 또는 하나만 펼치게 할 수 있고, 상태를 서비스가 기억할 수도 있습니다.
- b63e05b: Checkbox: 켜고 끄는 선택을 추가했습니다. 일부 선택(`indeterminate`)과 오류 · 비활성 상태가 있습니다. 토큰에 작은 표시의 모서리 `--ds-radius-mark`(4px)를 추가했습니다.
- 022e9a4: Dialog: 화면 위에 띄워 먼저 답하게 하는 창을 추가했습니다. HTML `<dialog>`를 쓰고, 여닫는 상태는 서비스가 `open`과 `onClose`로 정합니다. 토큰에 `--ds-size-dialog-sm`(400px) · `--ds-size-dialog-md`(560px) · `--ds-color-background-backdrop`을 추가했습니다.
- 67a2d97: Input: 한 줄 입력칸을 추가했습니다. 크기 3가지와 오류(`invalid`) · 읽기 전용 · 비활성 상태가 있습니다. 이름은 Label로 붙입니다.
- eb1abbc: Label: 입력칸의 보이는 이름을 추가했습니다. `htmlFor`로 입력칸과 연결하고, `required`면 "(필수)"를 글자로 붙입니다.
- 452b2dc: Radio: 여럿 중 하나만 고르는 선택을 추가했습니다. 묶음은 HTML `<fieldset>`과 `<legend>`로 만듭니다.
- d9f3636: Select: 펼치는 목록에서 하나를 고르는 칸을 추가했습니다. HTML `<select>`라서 항목은 `<option>`으로 넣습니다.
- c35cab6: Textarea: 여러 줄 입력칸을 추가했습니다. 크기 3가지와 오류(`invalid`) · 읽기 전용 · 비활성 상태가 있습니다. 이름은 Label로 붙입니다.
- b5fec6a: Tooltip: 마우스를 올리거나 키보드로 포커스하면 나오는 짧은 설명을 추가했습니다. IconButton을 감싸서 씁니다. 토큰에 `--ds-size-tooltip-max`(240px)를 추가했습니다.
- 9336dc3: 공통: 코드로 포커스를 옮길 때 라인을 보일지 정하는 `focusWithRing`과, 컴포넌트가 아닌 요소에도 같은 포커스 라인을 쓰는 `focus.css`(선택)를 추가했습니다.

  Button · IconButton: hover 라인을 마우스를 쓰는 기기에만 보이고, `focusWithRing`이 붙이는 속성을 따릅니다. 모양은 같습니다.

### Patch Changes

- Updated dependencies [b63e05b]
- Updated dependencies [022e9a4]
- Updated dependencies [b5fec6a]
- Updated dependencies [9336dc3]
  - @noah-eunsoo/tokens@1.2.0

## 1.1.0

### Minor Changes

- ac97663: IconButton: 아이콘만 있는 버튼을 추가했습니다. 닫기, 삭제, 고정처럼 아이콘만으로 뜻이 통하는 동작에 씁니다.

  - `icon`과 `label`은 필수입니다. `label`은 화면에 보이지 않고 스크린리더가 읽는 이름입니다.
  - `variant`, `size`, 비활성, 처리 중의 모양과 동작은 Button과 같습니다. Button은 바뀌지 않았습니다.
  - 설치형으로 복사해 만든 IconButton이 있으면, import를 바꾸고 복사본을 지우세요. 루트의 속성은 `data-ds-local`에서 `data-ds="icon-button"`으로 바뀝니다.

## 1.0.0

### Major Changes

- b1e7092: 첫 배포. 모든 React 컴포넌트를 이 패키지 하나로 씁니다. 지금은 Button이 들어 있고, `@noah-eunsoo/react-button` 1.1.0과 모양 · 동작 · 속성이 같습니다.

  - 디자인 토큰(`@noah-eunsoo/tokens`)이 함께 설치됩니다. 토큰, 폰트, 테마 템플릿은 `@noah-eunsoo/react-ui/tokens.css`, `/fonts.css`, `/theme.example.css`로 씁니다.
  - `react-button`에서 옮길 때는 패키지와 import 이름만 바꿉니다. `theme.css`와 `data-ds` 선택자는 그대로 둡니다.

### Patch Changes

- Updated dependencies [8d7fbef]
  - @noah-eunsoo/tokens@1.1.1
