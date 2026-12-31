---
component: tooltip
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-820' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Tooltip — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Tooltip만의 것을 적는다.

## 특징

- 언제 보이고 숨길지를 **스스로 기억한다.** 그래서 시간과 위치 계산이 `core/`에 있다.
- 감싼 요소를 바꾸지 않는다. `aria-describedby`만 더한다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 여기에 `core/index.ts`가 더 있고, 계산만 하는 `tooltip.state.ts`는 없다.

## 상태 로직

### 보이고 숨기는 판단은 코어가 한다

- **규칙:** 화면 코드는 일어난 일만 알린다: `enter` · `leave` · `focus` · `blur` · `press` · `dismiss`.
- **이유:** 시간을 기다리는 규칙이 흩어지면 서로 부딪친다.
- **구현 방법:** 코어가 타이머 하나만 쓰고, 새 일이 생기면 앞의 것을 지운다.

### 누른 뒤에는 벗어날 때까지 나오지 않는다

- **규칙:** `press()`가 `pressed`를 켜고 `leave()`와 `blur()`가 끈다.
- **이유:** 누르면 포커스가 옮겨 와 툴팁이 다시 나온다. 이미 누른 뒤라 화면을 가리기만 한다.
- **구현 방법:** `focus()`가 `pressed`면 아무것도 하지 않는다.

### 위치는 화면을 기준으로 계산한다

- **규칙:** `placeTooltip()`에 버튼, 툴팁, 화면의 크기를 넘긴다.
- **이유:** 요소를 읽는 일과 계산을 나누면 화면 없이 테스트할 수 있다.
- **구현 방법:** 고른 쪽에 자리가 없고 반대쪽에 있으면 뒤집는다. 양옆은 화면 안으로 민다. 스크롤하거나 창 크기가 바뀌면 다시 계산한다.

## 속성 처리

### `children`은 요소 하나다

- **규칙:** 글자나 여러 요소를 받지 않는다.
- **이유:** `aria-describedby`를 넣을 곳이 하나여야 한다.
- **구현 방법:** 타입이 `ReactElement` 하나다. `cloneElement`로 속성을 더한다.

### 서비스의 이벤트를 먼저 부른다

- **규칙:** `onFocus`처럼 컴포넌트도 쓰는 이벤트는 받아서 함께 실행한다.
- **이유:** `{...rest}`로 넘기면 뒤에 적은 컴포넌트의 것이 덮어 서비스의 것이 실행되지 않는다.
- **구현 방법:** `onPointerEnter` · `onPointerLeave` · `onPointerDown` · `onFocus` · `onBlur` 다섯 가지다. 새 이벤트를 쓰면 여기에도 더한다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 라인이 보일 때만 포커스로 나온다

- **규칙:** `:focus-visible`과 `focusWithRing`의 속성을 확인한다.
- **이유:** 마우스로 눌러 포커스한 경우에는 나오지 않아야 한다.
- **구현 방법:** `event.target.matches(RING)`으로 확인한다. 조건은 CSS의 라인 선택자와 같다.

### `Esc`는 툴팁만 닫는다

- **규칙:** `document`의 capture 단계에서 듣고 `preventDefault()`를 부른다.
- **이유:** Dialog 안에서 함께 닫히면 안 된다.
- **구현 방법:** 보이는 동안에만 듣는다. 사라지면 지운다.

### 이름과 같으면 설명으로 연결하지 않는다

- **규칙:** `describes()`가 `false`면 `aria-describedby`를 넣지 않는다.
- **이유:** "삭제, 삭제"처럼 두 번 읽힌다.
- **구현 방법:** 감싼 요소의 `aria-label`이나 `label`과 비교한다. 원래 있던 설명은 남기고 뒤에 더한다.

### 터치로는 나오지 않는다

- **규칙:** `pointerType`이 `touch`면 `enter()`를 부르지 않는다.
- **이유:** 터치에는 올려 두는 동작이 없다.
- **구현 방법:** 꼭 필요한 내용은 화면에 글자로 적는다.

## 테스트

| 고치는 것             | 지켜 주는 테스트 |
| --------------------- | ---------------- |
| 시간, 위치, 연결 규칙 | `Core`           |
| 키보드와 `Esc`        | `Keyboard`       |
| 마우스                | `Pointer`        |
| 설명 연결             | `Description`    |
| 잘리는 상자와 화면 끝 | `Position`       |
| 속성 전달             | `Extend`         |

## 고칠 때 주의할 점

- [ ] 시간을 바꿨다면 [spec.md](spec.md#동작)의 표도 고쳤다
- [ ] 라인의 조건이 바뀌면 `Tooltip.tsx`의 `RING`도 고쳤다
