---
component: select
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1844' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Select — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Select만의 것을 적는다.

## 특징

- HTML `<select>`를 화살표 아이콘과 함께 감싼 것이다. 고른 값은 브라우저가 기억한다.
- 펼친 목록은 브라우저와 운영체제가 그린다. 코드로 다루지 않는다.
- 테두리와 라인은 [Input](../input/development.md)과 같게 유지한다. 비교하는 테스트는 없으니 직접 확인한다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 펼침 여부와 고른 값을 코드에서 기억하지 않는다

- **규칙:** 목록이 열렸는지 알려고 하지 않는다.
- **이유:** 브라우저마다 여는 방법이 다르고 휴대폰은 다른 화면을 연다.
- **구현 방법:** `children`으로 받은 `<option>`을 그대로 넣는다.

### `disabled`가 `invalid`보다 우선한다

- **규칙:** `getSelectState`가 정한다. 화면 코드에서 다시 비교하지 않는다.
- **이유:** 고칠 수 없는 칸에 오류를 알려도 사용자가 할 수 있는 일이 없다.
- **구현 방법:** 결과는 `data-ds-state`로 바깥 요소에 붙는다.

## 속성 처리

### 속성을 두 요소에 나눠 넣는다

- **규칙:** `className`과 `style`은 바깥 `<span>`에, `ref`와 나머지 속성은 `<select>`에 넣는다.
- **이유:** 놓는 자리는 전체에 적용되어야 하고, `name`과 `value`처럼 폼에 필요한 속성은 모두 안쪽 요소의 것이다.
- **구현 방법:** 약속한 `data-*`는 바깥 요소에 둔다. `{...rest}`가 들어가지 않는 요소라 서비스가 바꿀 수 없다.

### `multiple`은 받지 않는다

- **규칙:** 타입에서 뺀다.
- **이유:** 여러 개를 고르는 `<select>`는 펼친 목록 모양이라 이 스타일과 맞지 않는다. [Checkbox](../checkbox/usage.md)를 쓴다.
- **구현 방법:** `Omit`으로 뺀다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 목록을 직접 만들지 않는다

- **규칙:** `role="listbox"`로 흉내 내지 않는다.
- **이유:** 보조 기술, 특히 휴대폰에서 지원이 고르지 않다([a11y.md](a11y.md#패턴과-다르게-한-부분)).
- **구현 방법:** 네이티브 `<select>`를 쓴다. 대신 목록의 모양은 바꿀 수 없다.

### 오류는 `aria-invalid`로도 알린다

- **규칙:** `invalid`면 `<select>`에 `aria-invalid`를 붙인다.
- **이유:** 색만으로 알리면 스크린리더가 알 수 없다.
- **구현 방법:** `invalid`가 아니면 서비스가 넘긴 값을 그대로 둔다.

## 테스트

| 고치는 것               | 지켜 주는 테스트 |
| ----------------------- | ---------------- |
| 상태 계산               | `StateLogic`     |
| 고르기와 Tab            | `Choose`         |
| 오류와 크기             | `Invalid`        |
| 높이, 아이콘, 좁은 너비 | `Layout`         |
| 속성 전달               | `Extend`         |
| 포커스 라인             | `Ring`           |

## 고칠 때 주의할 점

- [ ] 펼친 목록은 테스트로 열 수 없다. 바꿨다면 브라우저에서 직접 봤다
- [ ] 테두리나 라인을 고쳤다면 Input과 Textarea도 고쳤다
