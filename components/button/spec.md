---
component: button
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=39-567' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Button — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

사용자가 **동작을 실행**하게 한다(저장, 제출, 삭제, 대화상자 열기 등). 다른 페이지로 **이동**하는 것은 링크(`<a>`)의 일이며 Button으로 만들지 않는다.

## 종류와 크기

| prop      | 값           | 설명                                                                                                             |
| --------- | ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `variant` | `primary`    | 화면의 주요 동작. 한 영역(폼 · 대화상자 · 툴바)에 하나만 둔다                                                    |
|           | `secondary`  | 보조 동작(취소, 이전 등). 흰 배경 + 테두리                                                                       |
|           | `ghost`      | 낮은 강조(툴바, 카드 안 동작). 배경 · 테두리 없음                                                                |
|           | `danger`     | 되돌리기 어려운 동작(삭제, 해지). 확인 단계와 함께 쓴다                                                          |
| `size`    | `sm`         | 높이 32px. 표 · 툴바처럼 촘촘한 곳                                                                               |
|           | `md`         | 높이 40px. 기본                                                                                                  |
|           | `lg`         | 높이 48px. 모바일 주요 동작, 랜딩                                                                                |
| `state`   | (Figma 전용) | `default` · `hover` · `pressed` · `focus` · `disabled` · `aria-disabled` · `loading`. 코드는 CSS 상태와 prop으로 |

크기별 치수와 토큰은 [design.md](design.md#크기별-치수)에 있다.

## 동작

### 누르기

- 마우스 클릭, 터치, 키보드 `Enter` · `Space`로 누르면 `onClick`이 호출된다. (네이티브 `<button>` 동작)
- `type` 기본값은 `button`이다. 폼 안에서 제출 버튼으로 쓸 때만 `type="submit"`을 지정한다. (HTML 기본값 `submit` 때문에 생기는 의도치 않은 제출을 막는다)

### 비활성 (`disabled`)

- 네이티브 `disabled` 속성을 쓴다. 누를 수 없고, `Tab` 포커스를 받지 않으며, `onClick`이 호출되지 않는다.
- `disabled`와 `loading`이 함께 `true`이면 `disabled`가 우선한다(스피너를 보이지 않음).
- 왜 비활성인지는 버튼 밖(주변 안내 문구)에서 알려 준다. 버튼 자체에 툴팁을 붙이지 않는다(비활성 버튼은 포커스를 받지 않아 키보드 사용자가 볼 수 없음).

### 포커스를 받는 비활성 (`aria-disabled`)

- `aria-disabled="true"`면 비활성으로 보이지만 `Tab` 포커스를 받고 라인이 보인다. 왜 누를 수 없는지 알려야 할 때 쓴다.
- 누르면 `onClick` 대신 선택 prop `onDisabledClick`을 실행한다. 비활성 이유를 안내하는 용도이고, `disabled`와 `loading`에서는 실행하지 않는다.
- 우선순위는 `disabled` → `loading` → `aria-disabled`다.
- hover · pressed 효과가 없다.
- `data-ds-state`는 `default`다. CSS에서는 `[aria-disabled='true']`로 고른다.

### 누르기 막기 (`aria-disabled` · `loading`)

`aria-disabled`는 동작을 막아 주지 않는다. 브라우저는 평소처럼 누르므로 컴포넌트가 막는다. 마우스, `Enter`, `Space`가 모두 같다(네이티브 `<button>`은 키보드 입력도 클릭 이벤트로 보낸다).

- `onClick`을 실행하지 않는다.
- `type="submit"` · `type="reset"`의 폼 제출과 초기화를 막는다. 입력창에서 `Enter`를 눌러 제출하는 것도, 이 버튼이 폼의 첫 제출 버튼이면 막힌다.
- 부모 요소로 클릭을 전달하지 않는다.
- 막는 것은 클릭뿐이다. `pointerdown`, `keydown` 같은 다른 이벤트로 동작하는 라이브러리는 따로 막아야 한다.

### 모션

- 누르면 색이 부드럽게 바뀌고, 떼면 즉시 돌아온다. 라인은 짧게 나타나고 사라진다. 시간은 [design.md](design.md#모션)를 따른다.
- **동작 줄이기 설정(`prefers-reduced-motion: reduce`)에서는 전환을 끈다.** 상태는 똑같이 바뀌고 즉시 바뀌기만 한다.

### 처리 중 (`loading`)

- 글자 자리에 스피너를 보인다. 글자는 화면에서 감추되 **자리를 유지**해 버튼 너비가 바뀌지 않는다.
- 누를 수 없다: 클릭 · `Enter` · `Space`에 `onClick`을 호출하지 않는다. (중복 제출 방지)
- 막는 방법은 위 "누르기 막기"와 같다. `onDisabledClick`은 실행하지 않는다.
- `aria-disabled`를 쓰지만 회색이 되지 않고 variant 색을 유지한다. hover · pressed 효과는 없다.
- **포커스는 유지한다.** 네이티브 `disabled`가 아니라 `aria-disabled="true"`를 쓴다. 누른 직후 `loading`이 되어도 포커스가 사라지지 않는다.
- 스크린리더 안내는 [a11y.md](a11y.md#스크린리더)를 따른다(`loadingLabel`).
- `loading`이 `false`로 돌아오면 원래 글자 · 아이콘으로 돌아오고 포커스는 그대로다.

### 글자와 아이콘

- `label`은 한 줄이다. 줄바꿈하지 않는다. 버튼 너비가 제한될 때(`fullWidth`, 부모 너비 제한) 넘치는 글자는 말줄임(`…`)으로 자른다.
- `iconStart` · `iconEnd`는 장식용이다. 아이콘은 [Lucide](../../docs/icons.md)를 쓴다(React: `lucide-react`). 다른 아이콘 컴포넌트도 넣을 수 있지만 크기 · 색 규칙은 같다. 아이콘만 있는 버튼(글자 없음)은 이 컴포넌트에서 지원하지 않는다(별도 IconButton에서 `aria-label` 필수로 다룬다).
- 아이콘 크기는 버튼 크기에 따라 정해진다. 아이콘 색은 글자 색을 따른다(`currentColor`).
- `spinner`는 Lucide `loader-circle` 아이콘을 회전시켜 쓴다.

### 너비 (`fullWidth`)

- 기본은 내용에 맞는 너비다. `fullWidth`면 부모 너비를 꽉 채우고, 내용은 가운데 정렬한다.

### 확장

- `className`과 `style`을 받아 루트 `<button>`에 합친다. 그 밖의 `<button>` 속성(`aria-*`, `form`, `name` 등)도 루트에 전달한다.
- `ref`는 루트 `<button>`을 가리킨다.
- 루트에 `data-ds="button"` · `data-variant` · `data-size` · `data-ds-state`(default · disabled · loading)를 붙인다. 서비스가 같은 이름으로 넘겨도 바뀌지 않는다. 그 밖의 `data-*`(예: Radix의 `data-state`)는 그대로 전달한다.

## 완료 기준 체크리스트

공통

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 색상·간격·폰트에 의미 토큰 CSS 변수만 쓴다 (값 직접 사용 없음)
- [x] 컴포넌트 폴더 밖의 저장소 경로에 의존하지 않고, 필요한 것은 패키지의 `package.json`에 의존성으로 선언했다
- [x] `className`, `style`로 확장할 수 있다
- [ ] a11y.md의 체크리스트를 통과한다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다 (너비만 1px 미만 차이: Figma가 글자 폭을 정수로 올린다)
- [x] usage.md를 작성했다 (코드 완성 후)
- [x] Storybook Docs 페이지(`tags: ['autodocs']`, `parameters.dsComponent`)에 md 4종 · Playground · 전체 예시가 보인다

Button

- [x] 4 variant × 3 size × 상태(기본 · hover · pressed · focus · disabled · aria-disabled · loading)가 Storybook과 Figma에 모두 있다 (Figma Variant 84개)
- [x] 크기별 높이가 32 · 40 · 48px이고, 아이콘이 있어도 높이가 바뀌지 않는다
- [x] `type` 기본값이 `button`이다 (폼 안에서 눌러도 제출되지 않음을 Storybook에서 확인)
- [x] `disabled`: 클릭 · `Enter` · `Space`에 `onClick`이 호출되지 않고 `Tab`으로 건너뛴다
- [x] `loading`: `onClick`이 호출되지 않고, 포커스가 유지되며, 버튼 너비가 바뀌지 않는다
- [x] `aria-disabled="true"`(`loading` 포함)일 때 **클릭 · `Enter` · `Space`를 코드에서 막는다**: 클릭 이벤트에서 `preventDefault()` 후 `onClick`을 호출하지 않는다. Storybook 테스트로 세 입력 모두 확인한다
- [x] `aria-disabled`: `Tab`으로 도달하고, 폼 제출 · 초기화와 부모의 클릭 처리도 실행되지 않으며, `onDisabledClick`만 실행된다
- [x] `onDisabledClick`은 `disabled` · `loading`에서 실행되지 않는다
- [x] 동작 줄이기 설정에서 전환이 꺼진다
- [x] `secondary` 테두리는 모든 상태에서 2px이고, 다른 variant와 높이 · 너비가 같다
- [x] `loading`인 `type="submit"` 버튼을 눌러도 폼이 제출되지 않는다
- [x] `disabled`와 `loading`이 함께 `true`이면 `disabled`로 보인다
- [x] 긴 `label`이 한 줄로 유지되고, 너비가 제한되면 말줄임된다
- [x] `fullWidth`가 부모 너비를 채운다
- [x] `ref`, `aria-*` 등 나머지 속성이 루트 `<button>`에 전달된다
- [x] 루트의 `data-ds` · `data-variant` · `data-size` · `data-ds-state`가 prop에 맞고, 서비스가 넘긴 `data-state`는 유지된다
- [x] 상태 로직(`button.state.ts`)이 화면 코드와 분리되어 있고 React를 import하지 않는다
- [x] 레지스트리 항목 `button`이 `tokens`에 의존하고(`registryDependencies`), npm 의존성 `lucide-react`를 선언하며(`dependencies`), `src/design-system/` 아래에 설치된다
- [ ] Figma 비교(4단계)와 접근성 확인이 끝나면 md 4종(spec · design · usage · a11y)의 frontmatter `status`를 `stable`로 바꾼다 (Storybook Docs 머리말 배지가 "안정"으로 바뀜)
- [x] Figma 아이콘 컴포넌트(`icon/loader-circle`, `icon/plus`, `icon/arrow-right`)가 Lucide SVG로 라이브러리에 있고, iconStart · iconEnd는 instance swap으로 바꿀 수 있다
