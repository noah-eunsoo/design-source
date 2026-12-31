---
component: radio
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1220' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Radio — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Radio만의 것을 적는다.

## 특징

- HTML 라디오를 이름과 함께 `<label>`로 감싼 것이다. 하나를 고르면 나머지를 해제하는 일은 브라우저가 한다.
- 묶음 컴포넌트는 없다. 서비스가 `<fieldset>`으로 묶는다.
- **[Checkbox](../checkbox/development.md)가 짝이다.** 구조와 스타일이 같다. 비교하는 테스트는 없으니 직접 확인한다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 묶음과 선택 여부를 코드에서 기억하지 않는다

- **규칙:** Radio는 다른 Radio를 알지 못한다.
- **이유:** 같은 `name`끼리 묶고 화살표로 옮기는 일을 브라우저가 한다.
- **구현 방법:** `name`은 `{...rest}`로 `<input>`에 들어간다. 모양은 CSS의 `:checked`로 고른다.

### `disabled`가 `invalid`보다 우선한다

- **규칙:** `getRadioState`가 정한다. 화면 코드에서 다시 비교하지 않는다.
- **이유:** 고칠 수 없는 칸에 오류를 알려도 사용자가 할 수 있는 일이 없다.
- **구현 방법:** 결과는 `data-ds-state`로 바깥 요소에 붙는다.

## 속성 처리

### 속성을 두 요소에 나눠 넣는다

- **규칙:** `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성은 `<input>`에 넣는다.
- **이유:** 놓는 자리는 전체에 적용되어야 하고, `name`과 `value`처럼 폼에 필요한 속성은 모두 안쪽 요소의 것이다.
- **구현 방법:** 약속한 `data-*`는 바깥 요소에 둔다. `{...rest}`가 들어가지 않는 요소라 서비스가 바꿀 수 없다.

### `type`과 `children`은 받지 않는다

- **규칙:** 타입에서 뺀다.
- **이유:** `type`이 바뀌면 다른 컴포넌트가 된다. 이름은 `label`로 받는다.
- **구현 방법:** `Omit`으로 빼고, `type="radio"`는 `{...rest}` 뒤에 적는다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### `aria-invalid`를 넣지 않는다

- **규칙:** Checkbox와 달리 `invalid`여도 `<input>`에 `aria-invalid`를 붙이지 않는다.
- **이유:** radio 역할에 쓸 수 없는 속성이다.
- **구현 방법:** 테두리만 빨갛게 바꾼다. 알리는 일은 서비스가 묶음에 한다([a11y.md](a11y.md#오류-알리기)).

### 화살표 키를 처리하지 않는다

- **규칙:** 키보드 코드를 넣지 않는다.
- **이유:** 브라우저가 이미 한다. 겹치면 두 칸씩 움직일 수 있다.
- **구현 방법:** 같은 `name`을 주면 된다.

## 테스트

| 고치는 것            | 지켜 주는 테스트 |
| -------------------- | ---------------- |
| 상태 계산            | `StateLogic`     |
| 화살표와 Tab         | `Arrows`         |
| 표시의 위치          | `Mark`           |
| 누르는 크기, 여러 줄 | `Layout`         |
| 속성 전달            | `Extend`         |
| 포커스 라인          | `Ring`           |

## 고칠 때 주의할 점

- [ ] Checkbox의 같은 코드와 스타일도 고쳤다
- [ ] `aria-invalid`를 옮겨 오지 않았다. Checkbox에만 있다
