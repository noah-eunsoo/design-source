---
component: dialog
doc: development
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-549' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Dialog — 개발 문서

> 코드를 고치기 전에 읽는다. 화면은 [publishing.md](publishing.md), 동작의 기준은 [spec.md](spec.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [개발 공통 규칙](../../docs/guidelines/development.md)에 있다. 여기에는 Dialog만의 것을 적는다.

## 특징

- HTML `<dialog>`를 `showModal()`로 연다. 뒤를 막고, 포커스를 가두고, 되돌리는 일을 브라우저가 한다.
- **스스로 닫지 않는다.** 닫고 싶다고 알리기만 하고, 서비스가 `open`을 바꿔야 닫힌다.
- 포커스 라인을 정하는 `focusWithRing`이 이 폴더에 있다. 서비스도 쓴다.

## 파일 구조

[공통 구조](../../docs/guidelines/development.md#파일-구조)와 같다. 여기에 `react/src/focus-with-ring.ts`가 더 있고, 상태를 기억하지 않아 `dialog.state.ts`는 없다.

## 상태 로직

### 여닫는 상태는 서비스가 갖는다

- **규칙:** `open`을 컴포넌트 안에 복사하지 않는다.
- **이유:** 저장에 실패하면 닫지 않는 것처럼, 닫을지는 서비스만 안다.
- **구현 방법:** 닫기 버튼과 `Esc`는 `onCloseRequest`만 부른다. `onCancel`에서 `preventDefault()`로 브라우저가 스스로 닫는 것을 막는다.

### 브라우저가 먼저 닫으면 서비스에 맞춘다

- **규칙:** `onClose` 이벤트에서 아직 `open`이면 서비스의 `onCloseRequest`를 부른다.
- **이유:** `<form method="dialog">`처럼 막을 수 없는 경우가 있다. 알리지 않으면 화면은 닫혔는데 `open`은 `true`로 남는다.
- **구현 방법:** `event.currentTarget.open`이 `false`인지 함께 확인한다.

### 안쪽에서 올라온 이벤트는 무시한다

- **규칙:** `event.target`이 `<dialog>` 자신일 때만 처리한다.
- **이유:** 안쪽의 파일 선택 창을 취소해도 같은 `cancel` 이벤트가 올라온다.
- **구현 방법:** `onCancel`과 `onClose`에서 모두 `event.target`과 `event.currentTarget`을 비교한다.

## 속성 처리

### `onCloseRequest`는 필수다

- **규칙:** HTML의 `onClose`와 `onCancel`을 빼고 `onCloseRequest`를 새로 정의한다. HTML의 `onClose`는 닫힌 뒤에, 이것은 닫으려고 할 때 불려서 이름을 나눴다.
- **이유:** 없으면 닫을 방법이 없다.
- **구현 방법:** `Omit`으로 뺀다. 이벤트를 받지 않는 `() => void`다.

### 이름은 서비스가 바꿀 수 있다

- **규칙:** `aria-labelledby`만 `{...rest}` 앞에 적는다.
- **이유:** 기록 없음.
- **구현 방법:** 기본은 제목이다. 서비스가 넘기면 그것을 쓴다.

### 닫혀 있어도 내용을 그린다

- **규칙:** `open`으로 `children`을 숨기지 않는다.
- **이유:** 기록 없음. 동작의 기준은 [spec.md](spec.md#동작)에 있다.
- **구현 방법:** 열 때마다 비우려면 서비스가 열릴 때만 그린다.

## 접근성 처리

기준은 [a11y.md](a11y.md)에 있다. 여기에는 코드가 어떻게 지키는지만 적는다.

### 여는 일과 닫는 일을 한 효과에 둔다

- **규칙:** `showModal()`의 정리 함수에서 `close()`를 부른다.
- **이유:** `open`을 바꿀 때도, 화면에서 바로 없앨 때도 같은 길로 닫혀 포커스가 돌아온다.
- **구현 방법:** 화면에 그려지기 전에 열리도록 `useLayoutEffect`를 쓴다. 서버에서는 경고를 피하려고 `useEffect`로 바꾼다.

### 라인은 키보드로 왔을 때만 보인다

- **규칙:** 여닫을 때마다 `focusWithRing`으로 정한다.
- **이유:** 코드로 옮긴 포커스는 브라우저마다 라인이 다르게 보인다.
- **구현 방법:** 옮기기 **전에** `showsRing(document.activeElement)`로 키보드였는지 확인한다. `Esc`로 닫으면 키보드로 본다. 글자를 입력하는 칸에는 항상 보인다.

### `focusWithRing`은 포커스하기 전에 표시한다

- **규칙:** 속성을 먼저 붙이고 `focus()`를 부른다.
- **이유:** Tooltip처럼 포커스 이벤트를 듣는 쪽이 그 순간에 표시를 볼 수 있어야 한다.
- **구현 방법:** 포커스가 떠나면(`blur`) 붙인 것을 모두 지운다. 포커스를 받지 못했으면 바로 지운다.

## 테스트

| 고치는 것                    | 지켜 주는 테스트 |
| ---------------------------- | ---------------- |
| 여닫기와 포커스              | `OpenAndClose`   |
| `Esc`                        | `Escape`         |
| 바로 없애기, 브라우저가 닫기 | `Unmount`        |
| 긴 내용                      | `Layout`         |
| `focusWithRing`              | `FocusWithRing`  |
| 닫기 버튼의 라인             | `CloseRing`      |
| 속성 전달                    | `Extend`         |

## 고칠 때 주의할 점

- [ ] 연 버튼이 사라지면 포커스는 서비스가 옮긴다. [usage.md](usage.md#연-버튼이-사라질-때)의 안내와 맞는지 확인했다
- [ ] `focusWithRing`을 고쳤다면 Tooltip의 `Keyboard`와 모든 컴포넌트의 `Ring` 테스트를 확인했다
- [ ] 닫기 버튼은 IconButton을 쓰지 않고 따로 그린다. 폴더 밖을 불러오지 않기 때문이다. IconButton의 `ghost` · `sm`과 비교했다
