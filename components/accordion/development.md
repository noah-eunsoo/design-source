---
component: accordion
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-69' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Accordion — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Accordion만의 것을 적는다.

## 특징

- 무엇이 펼쳐졌는지 **스스로 기억한다.** 그래서 상태와 동작이 `core/`에 있다.
- 컴포넌트가 두 개다. `Accordion`이 상태를 갖고, `AccordionItem`은 그것을 받아 그린다.
- 서비스가 상태를 직접 정할 수도 있다(`openItems`).

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 여기에 `core/index.ts`가 더 있고, 계산만 하는 `accordion.state.ts`는 없다.

## 상태 로직

### 펼친 목록은 코어가 바꾼다

- **규칙:** 화면 코드에서 목록을 직접 바꾸지 않는다. `core.toggle(itemId)`만 부른다.
- **이유:** React를 쓰지 않는 곳에 두면 다른 프레임워크에서도 쓰고, 화면 없이 테스트할 수 있다.
- **구현 방법:** `toggleOpen()`이 다음 목록을 계산한다. `single`이면 하나만 남기고, 펼친 것을 다시 누르면 접는다.

### `openItems`를 넘기면 코어는 기억하지 않는다

- **규칙:** 서비스가 상태를 정하면 코어는 `onOpenChange`로 알리기만 한다.
- **이유:** 두 곳에서 기억하면 서로 달라진다.
- **구현 방법:** `toggle`이 `options.openItems`가 있으면 자기 목록을 바꾸지 않는다. 화면은 `openItems ?? own`을 써서 서비스의 값을 먼저 본다.

### 코어는 한 번만 만들고 설정은 그릴 때마다 넘긴다

- **규칙:** `createAccordion`을 다시 부르지 않는다.
- **이유:** 다시 만들면 펼친 목록을 잃는다. 설정을 넘기지 않으면 예전 `onOpenChange`를 부른다.
- **구현 방법:** `useState(() => createAccordion(options))`로 한 번 만들고, 의존성 목록이 없는 `useEffect`에서 `core.setOptions(options)`를 부른다.

### 화면은 `useSyncExternalStore`로 따라간다

- **규칙:** 코어의 목록을 `useState`로 복사하지 않는다.
- **이유:** 복사하면 두 값이 어긋날 수 있다.
- **구현 방법:** `subscribe`와 `getOpen`을 넘긴다. 세 번째 값은 서버에서 그릴 때 쓴다.

## 속성 처리

### `openItems` · `defaultOpenItems` · `onOpenChange`는 코드에서 정의한다

- **규칙:** `props.json`에서 생성하지 않는다.
- **이유:** `props.json`에 목록 형식이 없다.
- **구현 방법:** `AccordionProps`에 직접 적는다. 코어의 타입을 그대로 쓰지 않는다. 코어는 따로 배포하지 않아 패키지의 타입 파일이 가리킬 수 없다.

### `itemId`가 없으면 `useId`로 만든다

- **규칙:** 항목마다 구분할 값이 항상 있어야 한다.
- **이유:** 펼친 목록이 이 값의 목록이다.
- **구현 방법:** `itemId ?? id`를 쓴다. `openItems`나 `defaultOpenItems`를 쓰려면 서비스가 `itemId`를 넣어야 한다.

### `AccordionItem`은 `Accordion` 안에만 넣는다

- **규칙:** 밖에 두면 바로 오류를 낸다.
- **이유:** 상태를 받을 곳이 없어 눌러도 아무 일이 없다. 조용히 두면 원인을 찾기 어렵다.
- **구현 방법:** `Context`가 비어 있으면 `throw`한다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 버튼을 제목 안에 넣는다

- **규칙:** `<h3><button>` 순서다. 제목 전체를 버튼으로 바꾸지 않는다.
- **이유:** 스크린리더의 제목 목록으로 항목을 찾을 수 있다.
- **구현 방법:** 제목 단계는 `headingLevel`로 받아 `h${level}`로 그린다.

### 접힌 내용은 지우지 않고 숨긴다

- **규칙:** 조건으로 그리지 않고 `hidden`을 붙인다.
- **이유:** 입력하던 값이 사라지지 않고, `aria-controls`가 가리키는 요소가 항상 있다.
- **구현 방법:** `itemAttributes()`가 버튼과 내용의 속성을 함께 만든다. 두 `id`가 어긋나지 않는다.

## 테스트

| 고치는 것            | 지켜 주는 테스트  |
| -------------------- | ----------------- |
| 펼치고 접는 규칙     | `Core`, `Single`  |
| 서비스가 정하는 상태 | `Controlled`      |
| 키보드               | `Keyboard`        |
| 제목과 연결          | `Semantics`       |
| 서비스의 제목 스타일 | `ServiceHeadings` |
| 제목과 내용의 간격   | `Gap`             |
| 속성 전달            | `Extend`          |

## 고칠 때 주의할 점

- [ ] 코어를 고쳤다면 `defaultOpenItems`와 `openItems` 두 방법을 모두 확인했다
- [ ] 포커스 라인을 켜고 끄는 `Ring` 테스트가 없다. 라인을 고쳤다면 직접 확인했다
