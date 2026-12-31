---
component: input
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-169' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Input — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Input만의 것을 적는다.

## 특징

- HTML `<input>` 하나다. 값은 브라우저나 서비스가 기억하고, 컴포넌트는 모양과 `aria-invalid`만 정한다.
- **[Textarea](../textarea/development.md)이 짝이다.** 상태 계산과 스타일이 같다. 비교하는 테스트는 없으니 직접 확인한다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 다른 파일은 없다.

## 상태 로직

### 우선순위는 `disabled` → `readOnly` → `invalid`다

- **규칙:** `getInputState`가 정한다. 화면 코드에서 다시 비교하지 않는다.
- **이유:** 고칠 수 없는 칸에 오류를 알려도 사용자가 할 수 있는 일이 없다.
- **구현 방법:** 결과는 두 가지다. `state`는 `data-ds-state`가 되고, `ariaInvalid`는 `state`가 `invalid`일 때만 `true`다.

### 값을 검사하지 않는다

- **규칙:** `invalid`는 서비스가 넘긴 대로만 쓴다.
- **이유:** 무엇이 틀렸는지는 서비스만 안다.
- **구현 방법:** 오류 문구도 서비스가 그리고 `aria-describedby`로 연결한다.

## 속성 처리

### `type`은 글자를 입력하는 것만 받는다

- **규칙:** `text` · `email` · `password` · `search` · `tel` · `url` · `number`만 받는다.
- **이유:** 이 모양은 글자를 입력하는 칸에만 맞는다. 체크박스와 라디오는 [Checkbox](../checkbox/usage.md)와 [Radio](../radio/usage.md)를 쓴다.
- **구현 방법:** HTML의 `type`을 `Omit`으로 빼고 목록으로 다시 적는다. 기본값은 `text`다.

### 서비스가 넘긴 `aria-invalid`도 살린다

- **규칙:** `invalid`를 쓰지 않으면 서비스의 `aria-invalid`를 그대로 둔다.
- **이유:** 폼 라이브러리가 직접 넣는 경우가 있다.
- **구현 방법:** `ariaInvalid ?? rest["aria-invalid"]`로 합친다. 이때 빨간 테두리는 생기지 않는다. 모양은 `invalid`로만 바뀐다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 이름은 Label로 붙인다

- **규칙:** 컴포넌트가 이름을 받지 않는다.
- **이유:** 이름은 입력칸 위에 따로 놓이는 요소다.
- **구현 방법:** `id`가 `{...rest}`로 전달되어 Label의 `htmlFor`와 이어진다.

### `readOnly`는 포커스를 받는다

- **규칙:** 비활성처럼 막지 않는다.
- **이유:** 읽고 복사할 수 있어야 한다.
- **구현 방법:** HTML `readOnly` 속성을 그대로 쓴다.

## 테스트

| 고치는 것                    | 지켜 주는 테스트 |
| ---------------------------- | ---------------- |
| 상태 계산                    | `StateLogic`     |
| 입력, `readOnly`, `disabled` | `Typing`         |
| 오류와 테두리                | `Invalid`        |
| 크기와 너비                  | `Layout`         |
| 속성 전달                    | `Extend`         |
| 포커스 라인                  | `Ring`           |

## 고칠 때 주의할 점

- [ ] Textarea의 같은 코드와 스타일도 고쳤다
- [ ] Select의 테두리와 라인도 같은 방법으로 그린다. 스타일을 고쳤다면 함께 확인했다
