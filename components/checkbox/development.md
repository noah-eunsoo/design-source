---
component: checkbox
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-225' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Checkbox — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Checkbox만의 것을 적는다.

## 특징

- HTML 체크박스를 이름과 함께 `<label>`로 감싼 것이다. 선택 여부는 브라우저가 기억한다.
- **[Radio](../radio/development.md)가 짝이다.** 구조와 스타일이 같다. 비교하는 테스트는 없으니 직접 확인한다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 선택 여부를 코드에서 기억하지 않는다

- **규칙:** `checked`를 상태로 따로 두지 않는다.
- **이유:** 브라우저가 기억하면 키보드, 폼 제출, 초기화가 함께 동작한다.
- **구현 방법:** 모양은 CSS의 `:checked`와 `:indeterminate`로 고른다.

### `disabled`가 `invalid`보다 우선한다

- **규칙:** `getCheckboxState`가 정한다. 화면 코드에서 다시 비교하지 않는다.
- **이유:** 고칠 수 없는 칸에 오류를 알려도 사용자가 할 수 있는 일이 없다.
- **구현 방법:** 결과는 `data-ds-state`로 바깥 요소에 붙는다.

## 속성 처리

### 속성을 두 요소에 나눠 넣는다

- **규칙:** `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성은 `<input>`에 넣는다.
- **이유:** 놓는 자리는 전체에 적용되어야 하고, `name`과 `value`처럼 폼에 필요한 속성은 모두 안쪽 요소의 것이다.
- **구현 방법:** 약속한 `data-*`는 바깥 요소에 둔다. `{...rest}`가 들어가지 않는 요소라 서비스가 바꿀 수 없다.

### `indeterminate`는 요소에 직접 넣는다

- **규칙:** JSX 속성으로 넣지 않는다.
- **이유:** HTML에 이 속성이 없다. 요소의 값으로만 정할 수 있다.
- **구현 방법:** `useEffect`에서 `input.current.indeterminate`에 넣는다. 누르면 브라우저가 지우므로, 의존성 목록 없이 **그릴 때마다** 다시 맞춘다.

### `ref`를 두 곳에서 쓴다

- **규칙:** 컴포넌트가 쓰는 `ref`와 서비스가 넘긴 `ref`를 모두 채운다.
- **이유:** 위의 `indeterminate` 때문에 컴포넌트도 요소가 필요하다.
- **구현 방법:** `ref` 함수 안에서 `input.current`를 채우고, 서비스의 것은 함수와 객체를 구분해 채운다.

### `type`과 `children`은 받지 않는다

- **규칙:** 타입에서 뺀다.
- **이유:** `type`이 바뀌면 다른 컴포넌트가 된다. 이름은 `label`로 받는다.
- **구현 방법:** `Omit`으로 빼고, `type="checkbox"`는 `{...rest}` 뒤에 적는다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 이름을 `<label>`로 감싼다

- **규칙:** `for`와 `id`로 연결하지 않는다.
- **이유:** 네모와 이름을 한 덩어리로 누르게 하고, `id`를 빠뜨릴 수 없게 한다([a11y.md](a11y.md#이름을-감싼-이유)).
- **구현 방법:** `<label>` 안에 `<input>`과 글자를 함께 둔다.

### 오류는 `aria-invalid`로도 알린다

- **규칙:** `invalid`면 `<input>`에 `aria-invalid`를 붙인다.
- **이유:** 색만으로 알리면 스크린리더가 알 수 없다.
- **구현 방법:** `invalid`가 아니면 서비스가 넘긴 값을 그대로 둔다.

## 테스트

| 고치는 것            | 지켜 주는 테스트 |
| -------------------- | ---------------- |
| 상태 계산            | `StateLogic`     |
| 선택과 키보드        | `Toggle`         |
| 일부 선택            | `Indeterminate`  |
| 오류                 | `Invalid`        |
| 표시의 위치          | `Mark`           |
| 누르는 크기, 여러 줄 | `Layout`         |
| 속성 전달            | `Extend`         |
| 포커스 라인          | `Ring`           |

## 고칠 때 주의할 점

- [ ] Radio의 같은 코드와 스타일도 고쳤다
- [ ] `indeterminate`를 켠 채로 눌러도 표시가 유지되는지 확인했다
