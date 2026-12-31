---
component: icon-button
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=88-351' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# IconButton — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 IconButton만의 것을 적는다.

## 특징

- 글자 없이 아이콘 하나만 있는 버튼이다. 그래서 이름(`label`)을 화면이 아니라 `aria-label`로 전한다.
- 누르기 막기와 상태 계산은 [Button](../button/development.md)과 같은 코드다. **Button이 짝이다.** 하나를 고치면 둘 다 고친다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 상태 계산은 Button과 똑같이 둔다

- **규칙:** `getIconButtonState`의 우선순위와 결과를 Button과 다르게 하지 않는다.
- **이유:** 두 버튼을 나란히 놓았을 때 같은 상태가 똑같이 동작해야 한다.
- **구현 방법:** 코드를 함께 쓰지 않고 같은 내용을 `icon-button.state.ts`에 한 벌 더 둔다. 이유는 [폴더 밖의 파일을 불러오지 않는다](../../docs/guidelines/development.md#폴더-밖의-파일을-불러오지-않는다)에 있다. 표는 [Button의 상태 로직](../button/development.md#상태-로직)을 본다.

## 속성 처리

### `aria-label`은 받지 않는다

- **규칙:** 타입에서 `aria-label`을 빼고 `label`만 받는다.
- **이유:** 이름을 넣는 곳이 두 군데면 서로 달라질 수 있다. `label`은 필수라 빠뜨리면 타입 검사가 실패한다.
- **구현 방법:** `Omit`으로 `aria-label`을 뺀다. 타입 검사를 피해 넘겨도 `{...rest}` 뒤의 `aria-label`이 덮는다.

### `children`은 받지 않는다

- **규칙:** 내용은 `icon`으로만 받는다.
- **이유:** 글자를 넣으면 원 모양이 깨진다. 글자가 있으면 Button을 쓴다.
- **구현 방법:** `Omit`으로 `children`을 뺀다.

누르기 막기, `type`의 기본값, `onDisabledClick`은 [Button](../button/development.md#누르기-막기)과 같다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 처리 중 문구를 이름에 이어 붙인다

- **규칙:** `loading`이면 `aria-label`이 "삭제 처리 중"이 된다.
- **이유:** "처리 중"만 읽으면 무엇을 처리하고 있는지 알 수 없다.
- **구현 방법:** Button처럼 보이지 않는 글자를 더하지 않고 `aria-label` 문자열을 합친다. 화면에 글자가 없어서 숨길 자리도 필요 없다.

## 테스트

| 고치는 것                   | 지켜 주는 테스트    |
| --------------------------- | ------------------- |
| 상태 계산                   | `StateLogic`        |
| 누르기 막기                 | `Press`, `Keyboard` |
| 이름                        | `Name`              |
| 크기                        | `Circle`            |
| 속성 전달                   | `Extend`            |
| 포커스 라인                 | `Ring`              |
| 색과 라인이 Button과 같은지 | `SameAsButton`      |

## 고칠 때 주의할 점

- [ ] Button의 같은 코드도 고쳤다
- [ ] 동작의 원본은 Button의 [spec.md](../button/spec.md#동작)다. 바뀌면 그 문서를 고쳤다
