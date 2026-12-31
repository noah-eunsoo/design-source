---
component: label
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-12' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Label — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Label만의 것을 적는다.

## 특징

- HTML `<label>`에 "(필수)" 글자만 더한 것이다. 상태도 동작도 없다.
- 짝이 되는 컴포넌트는 없다. Input, Textarea, Select와 함께 쓴다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 상태가 없어서 `label.state.ts`도 없다.

## 상태 로직

없다. 입력칸이 비활성이거나 오류여도 Label은 바뀌지 않는다. 이유는 [design.md](design.md#색)에 있다.

## 속성 처리

### `htmlFor`는 필수다

- **규칙:** HTML에서는 생략할 수 있지만 여기서는 반드시 받는다.
- **이유:** 빠지면 입력칸에 이름이 없고, 이름을 눌러도 입력칸으로 가지 않는다.
- **구현 방법:** `Omit`으로 HTML의 `htmlFor`를 빼고 필수로 다시 적는다. 빠뜨리면 타입 검사가 실패한다.

### `children`은 받지 않는다

- **규칙:** 이름은 `label`로만 받는다.
- **이유:** Label로 입력칸을 감싸는 방법을 막는다. `for`와 `id`로 직접 연결하는 편을 보조 기술이 더 잘 지원한다.
- **구현 방법:** `Omit`으로 `children`을 뺀다.

### `showRequired`는 글자만 붙인다

- **규칙:** 입력칸의 `required`를 대신 켜지 않는다.
- **이유:** Label은 입력칸을 알지 못한다. `id`만 안다.
- **구현 방법:** 서비스가 입력칸에도 `required`를 넣는다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### "(필수)" 앞에 빈칸을 글자로 남긴다

- **규칙:** `<span>` 안에서 문구 앞의 빈칸을 지우지 않는다.
- **이유:** 빈칸이 없으면 스크린리더가 이름과 붙여 읽는다.
- **구현 방법:** JSX에 `> {requiredLabel}`로 적는다. 화면의 간격은 CSS가 따로 정한다([publishing.md](publishing.md#레이아웃)).

## 테스트

| 고치는 것     | 지켜 주는 테스트 |
| ------------- | ---------------- |
| 입력칸과 연결 | `NamesField`     |
| 속성 전달     | `Extend`         |

## 고칠 때 주의할 점

- [ ] `showRequired`를 바꿨다면 "(필수)"가 이름에 어떻게 읽히는지 확인했다
