---
component: button
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=39-567' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Button — 개발 문서

> 코드를 고치기 전에 읽는다. 항목마다 **규칙 → 이유 → 구현 방법** 순서로 적는다.
>
> 무엇을 해야 하는지는 [spec.md](spec.md), 화면은 [publishing.md](publishing.md), 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다.

## 특징

- 네이티브 `<button>` 하나로 만든다. 키보드와 폼 동작은 브라우저가 맡고, 코드는 **누르기를 막는 일**만 더한다.
- 상태를 기억하지 않는다. 받은 prop으로 그때그때 계산한다.
- [IconButton](../icon-button/development.md)과 비슷한 코드를 두 벌로 둔다. 하나를 고치면 다른 하나도 고친다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 상태 계산은 `getButtonState` 한 곳에서 한다

- **규칙:** 우선순위는 `disabled` → `loading` → `aria-disabled`다. 화면 코드에서 이 셋을 다시 비교하지 않는다.
- **이유:** 한 곳에서 정해야 화면, `data-ds-state`, 누르기 막기가 어긋나지 않는다. 파일을 나눈 이유는 [공통 규칙](../../docs/guidelines/development.md#상태-계산은-화면-코드와-나눈다)에 있다.
- **구현 방법:** `getButtonState({ disabled, loading, ariaDisabled })`가 두 값을 돌려준다.

| 받은 값         | `state`    | `blocked` | 누르기를 막는 쪽     |
| --------------- | ---------- | --------- | -------------------- |
| `disabled`      | `disabled` | `false`   | 브라우저             |
| `loading`       | `loading`  | `true`    | `handleClickCapture` |
| `aria-disabled` | `default`  | `true`    | `handleClickCapture` |
| 없음            | `default`  | `false`   | 막지 않음            |

- `state`는 그대로 `data-ds-state`가 된다. `aria-disabled`가 `default`인 것은 CSS에서 `[aria-disabled='true']`로 고를 수 있어서다.

## 누르기 막기

### 클릭 이벤트 하나로 세 입력을 막는다

- **규칙:** `blocked`면 마우스, `Enter`, `Space`를 모두 막는다. `keydown` 처리를 따로 넣지 않는다.
- **이유:** `aria-disabled`는 브라우저가 동작을 막아 주지 않는다. 네이티브 `<button>`은 `Enter`와 `Space`도 클릭 이벤트로 보내므로 클릭만 막으면 된다.
- **구현 방법:** `onClickCapture`에 `handleClickCapture`를 건다. 막을 때의 순서는 아래와 같다.
  1. `preventDefault()`: `submit`과 `reset`의 폼 동작을 막는다.
  2. `stopPropagation()`: `onClick`과 부모의 클릭 처리를 막는다.
  3. `loading`이 아니면 `onDisabledClick`을 부른다.

### `onClick`이 아니라 capture 단계에서 막는다

- **규칙:** `handleClickCapture`를 `onClick`으로 옮기지 않는다.
- **이유:** 버튼에 닿기 전에 멈춰야 `onClick`과 부모의 클릭 처리가 모두 실행되지 않는다.
- **구현 방법:** 서비스가 `onClickCapture`를 넘기면 막지 않을 때만 불러 준다. `onClick`은 따로 꺼내지 않고 `{...rest}`로 전달한다.

막는 범위와 막지 못하는 이벤트는 [spec.md](spec.md#누르기-막기-aria-disabled--loading)에 있다.

## 속성 처리

### `label`은 문자열로 받고 `children`은 받지 않는다

- **규칙:** 글자는 `label`로만 받는다. 타입에서 `children`을 뺀다.
- **이유:** `label`은 버튼의 접근 가능한 이름이 된다. 글자로만 받아야 이름이 빠지지 않고, Figma의 텍스트 속성과도 똑같이 맞는다.
- **구현 방법:** `Omit<…, 'children'>`으로 막고, `<span class="label">` 안에 넣는다.

### `type`의 기본값은 `button`이다

- **규칙:** 기본값을 지우지 않는다.
- **이유:** HTML의 기본값은 `submit`이라, 폼 안에 두면 의도하지 않은 제출이 일어난다.
- **구현 방법:** `buttonDefaults.type`을 쓴다. 제출 버튼은 서비스가 `type="submit"`을 넘긴다.

속성을 전달하는 방법과 약속한 `data-*`의 자리는 [공통 규칙](../../docs/guidelines/development.md#속성-처리)을 따른다.

## 접근성 처리

읽히는 문구와 키보드 동작의 기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### `loading`에는 네이티브 `disabled`를 쓰지 않는다

- **규칙:** `loading`이면 `aria-disabled`와 `aria-busy`를 붙인다. `disabled`는 붙이지 않는다.
- **이유:** `disabled`를 붙이면 누른 직후 포커스가 사라진다.
- **구현 방법:** `disabled={disabled}`에는 받은 값만 넣는다. `aria-disabled`는 `blocked`에서, `aria-busy`는 `isLoading`에서 만든다.

### 처리 중 문구를 이름 뒤에 붙인다

- **규칙:** `loading`이면 이름이 "저장 처리 중"이 된다. `aria-label`로 바꾸지 않고 글자를 더한다.
- **이유:** "처리 중"만 읽으면 무엇을 처리하고 있는지 알 수 없다.
- **구현 방법:** 화면에 보이지 않는 `<span>`에 빈칸과 `loadingLabel`을 넣는다. 원래 글자는 `opacity: 0`으로만 감춰서 이름에 남긴다.

아이콘과 스피너는 감싼 `<span>`에서 숨긴다. 서비스가 넘긴 아이콘을 고치지 않아도 어떤 아이콘이든 숨겨진다.

## 테스트

`npm run test`가 라이트와 다크로 한 번씩 실행한다. 고치는 곳에 맞춰 아래 테스트를 먼저 본다.

| 고치는 것              | 지켜 주는 테스트                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------ |
| 상태 계산              | `StateLogic`, `DisabledOverLoading`                                                  |
| 누르기 막기            | `Loading`, `AriaDisabled`, `DisabledClickOnlyAria`, `InForm`                         |
| 키보드                 | `Basic`, `Keyboard`, `Disabled`                                                      |
| 속성 전달, data 속성   | `DataAttributes`, `ForwardedDataAttributes`                                          |
| 아이콘 숨김            | `IconsHidden`                                                                        |
| 크기, 너비, 말줄임     | `SizeHeights`, `SecondaryBorder`, `LongLabel`, `LabelClip`, `FullWidth`, `PillShape` |
| hover · 포커스 라인    | `HoverLikeFocus`, `FocusOutside`, `Ring`                                             |
| 비활성 색, 다크, 테마  | `UnavailableColors`, `DarkColors`, `ThemedByDataAttribute`                           |
| 전환, 스피너           | `ReducedMotion`, `SpinnerReducedMotion`                                              |
| IconButton과 같은 모양 | IconButton의 `SameAsButton`                                                          |

- 테스트에서는 마우스를 실제로 올릴 수 없다. `freezeHover`가 `:hover` 규칙을 `.is-hover` 클래스로 복사해 고정한다.
- 색을 비교하는 테스트는 `globals: { theme: 'light' }`로 라이트에서만 돈다.

## 고칠 때 주의할 점

- [ ] IconButton의 같은 코드도 고쳤다: 색, 라인, 누르기 막기
- [ ] 속성을 바꿨다면 `props.json`을 고치고 `npm run props`를 실행했다
- [ ] `data-*` 속성의 이름과 값을 바꾸지 않았다. 바꾸면 major 버전이다
- [ ] 소스 파일을 더하거나 뺐다면 `registry.json`의 `button` 항목도 고쳤다
- [ ] 동작이 바뀌었다면 `spec.md`와 `a11y.md`를 고치고 변경 기록(changeset)을 썼다
