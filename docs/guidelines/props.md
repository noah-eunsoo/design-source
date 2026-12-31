# 속성 규칙

컴포넌트를 새로 만들거나 속성을 더할 때 지키는 규칙이다. **Figma와 코드가 같은 이름을 쓰면** 디자이너와 개발자가 같은 말로 이야기하고, 시안을 코드로 옮길 때 이름을 다시 맞추지 않아도 된다.

## 이름 정하기

### Figma와 코드의 이름을 같게 한다

- **규칙:** 양쪽에 있는 속성은 이름, 값, 기본값을 똑같이 쓴다. 대소문자도 같다.
- **이유:** 이름이 다르면 볼 때마다 무엇이 무엇인지 다시 맞춰야 한다.
- **구현 방법:** `props.json`에 `targets: both`로 한 번만 적는다. 코드 타입과 Figma 속성은 여기서 만든다.

### 있는 이름을 먼저 쓴다

- **규칙:** 새 이름을 짓기 전에 아래 목록에서 같은 뜻의 이름을 찾는다. 한 이름은 한 가지 뜻으로만 쓴다.
- **이유:** 한 컴포넌트에서 배운 이름을 다른 컴포넌트에서도 그대로 쓸 수 있어야 한다.
- **구현 방법:** 새 이름은 `schemas/props-names.json`에 뜻을 적는다. 적지 않거나, 같은 이름을 다른 타입으로 쓰면 `npm run props:check`가 실패한다.

### HTML 속성과 뜻이 다르면 다른 이름을 쓴다

- **규칙:** HTML에 같은 이름이 있으면 뜻도 같아야 한다.
- **이유:** HTML을 아는 사람은 이름을 보고 같은 동작을 기대한다. 예를 들어 `onClose`는 HTML에서 닫힌 뒤에 불린다.
- **구현 방법:** 뜻이 같으면 이름을 그대로 쓰고, 다르면 뜻이 드러나는 이름을 새로 짓는다. **예외는 `size`다.** 크기를 뜻하는 이름으로 널리 쓰여서, 바꾸면 오히려 낯설다.

### 한쪽에만 둘 때는 이유를 적는다

- **규칙:** 아래 경우가 아니면 양쪽에 둔다.
- **이유:** 빠뜨린 것인지 일부러 뺀 것인지 구분할 수 있어야 한다.
- **구현 방법:** `schemas/props-names.json`의 `only`에 이유를 적는다. 목록의 "참고"에 나온다.

| 경우           | Figma                       | 코드                                            |
| -------------- | --------------------------- | ----------------------------------------------- |
| 상태           | `state` 하나에서 고른다     | `disabled` · `loading`처럼 따로 둔다            |
| 안쪽 내용      | `content` 글자              | `children`                                      |
| 켜고 끄는 자리 | `showIconStart` 같은 스위치 | 넘기지 않으면 꺼진 것이다                       |
| 버튼 자리      | 레이어를 직접 바꾼다        | `actions`                                       |
| 보이지 않는 것 | 두지 않는다                 | 동작(`onClick`)과 스크린리더가 읽는 글자를 둔다 |

## 쓰고 있는 속성

이름은 프레임워크와 상관없는 이름이다. React에서 다르게 쓰는 것은 괄호에 적었다. 값과 기본값은 각 컴포넌트의 "사용법"에 있다.

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

### 모양

| 속성        | 뜻                            | 있는 곳 | 컴포넌트                                                                            | 참고                                                                                    |
| ----------- | ----------------------------- | ------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `size`      | 크기. 값은 `sm` · `md` · `lg` | 둘 다   | Button · Checkbox · Dialog · IconButton · Input · Label · Radio · Select · Textarea | HTML의 `size`는 입력칸의 글자 수나 Select의 줄 수다. 여기서는 정해진 크기 이름만 받는다 |
| `variant`   | 같은 기능의 다른 모양         | 둘 다   | Button · IconButton                                                                 | —                                                                                       |
| `placement` | 어느 쪽에 나타나는지          | 둘 다   | Tooltip                                                                             | —                                                                                       |
| `fullWidth` | 부모의 너비를 채울지          | 코드    | Button · Input · Select · Textarea                                                  | Figma에서는 레이어 너비를 Fill container로 정한다                                       |

### 글자와 내용

| 속성          | 뜻                          | 있는 곳 | 컴포넌트                                               | 참고                                                                                                             |
| ------------- | --------------------------- | ------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `label`       | 누르거나 입력하는 것의 이름 | 둘 다   | Button · Checkbox · IconButton(코드만) · Label · Radio | —                                                                                                                |
| `heading`     | 묶음이나 창의 보이는 제목   | 둘 다   | Accordion · Dialog                                     | —                                                                                                                |
| `content`     | 안쪽 내용                   | 둘 다   | Accordion(Figma만) · Dialog(Figma만) · Tooltip         | Figma에는 자식을 넣을 수 없어 글자 속성으로 둔다. 코드에서는 `children`이다. Tooltip은 글자만 받아서 양쪽이 같다 |
| `placeholder` | 입력하기 전의 예시 글자     | Figma   | Input · Textarea                                       | 코드에서는 같은 이름의 HTML 속성을 그대로 쓴다                                                                   |
| `value`       | 입력하거나 고른 값          | Figma   | Input · Select · Textarea                              | 코드에서는 같은 이름의 HTML 속성을 그대로 쓴다                                                                   |
| `icon`        | 하나뿐인 아이콘             | 둘 다   | IconButton                                             | —                                                                                                                |
| `iconStart`   | 글자 앞의 아이콘            | 둘 다   | Button                                                 | —                                                                                                                |
| `iconEnd`     | 글자 뒤의 아이콘            | 둘 다   | Button                                                 | —                                                                                                                |
| `actions`     | 아래쪽 버튼 자리            | 둘 다   | Dialog                                                 | —                                                                                                                |

### 상태

| 속성                                   | 뜻                            | 있는 곳 | 컴포넌트                                                                       | 참고                                                                                                                                    |
| -------------------------------------- | ----------------------------- | ------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `state`                                | 보이는 상태                   | Figma   | Accordion · Button · Checkbox · IconButton · Input · Radio · Select · Textarea | Figma는 hover와 focus를 스스로 알 수 없어 하나로 고른다. 코드에서는 브라우저와 `disabled` · `loading` · `invalid` · `readOnly`가 정한다 |
| `checked`                              | 선택했는지                    | Figma   | Checkbox · Radio                                                               | 코드에서는 같은 이름의 HTML 속성을 그대로 쓴다. Figma에서는 "일부만 선택"도 여기서 고른다                                               |
| `expanded`                             | 펼쳤는지                      | Figma   | Accordion                                                                      | 코드에서는 Accordion의 `openItems` · `defaultOpenItems`가 정한다                                                                        |
| `open`                                 | 창이 열려 있는지              | 코드    | Dialog                                                                         | Figma에는 열린 모습만 둔다                                                                                                              |
| `disabled`                             | 쓸 수 없고 포커스도 받지 않음 | 코드    | Accordion · Button · Checkbox · IconButton · Input · Radio · Select · Textarea | Figma의 `state`에서 고른다                                                                                                              |
| `ariaDisabled`(React: `aria-disabled`) | 쓸 수 없지만 포커스는 받음    | 코드    | Button · IconButton                                                            | Figma의 `state`에서 고른다                                                                                                              |
| `loading`                              | 처리 중                       | 코드    | Button · IconButton                                                            | Figma의 `state`에서 고른다                                                                                                              |
| `invalid`                              | 잘못 입력함                   | 코드    | Checkbox · Input · Radio · Select · Textarea                                   | Figma의 `state`에서 고른다                                                                                                              |
| `readOnly`                             | 읽기만 할 수 있음             | 코드    | Input · Textarea                                                               | Figma의 `state`에서 고른다                                                                                                              |
| `indeterminate`                        | 일부만 선택함                 | 코드    | Checkbox                                                                       | Figma의 `checked`에서 고른다                                                                                                            |
| `showRequired`                         | "(필수)" 글자를 보일지        | 둘 다   | Label                                                                          | 입력칸의 `required`와 다르다. 글자만 붙이므로 입력칸에도 `required`를 넣는다                                                            |

### 동작

| 속성                                      | 뜻                          | 있는 곳 | 컴포넌트            | 참고                                                                                                            |
| ----------------------------------------- | --------------------------- | ------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `click`(React: `onClick`)                 | 눌렀을 때                   | 코드    | Button · IconButton | 그림으로 나타낼 수 없다                                                                                         |
| `disabledClick`(React: `onDisabledClick`) | 쓸 수 없는 버튼을 눌렀을 때 | 코드    | Button · IconButton | 그림으로 나타낼 수 없다                                                                                         |
| `openChange`(React: `onOpenChange`)       | 펼친 항목이 바뀔 때         | 코드    | Accordion           | 그림으로 나타낼 수 없다                                                                                         |
| `closeRequest`(React: `onCloseRequest`)   | 닫으려고 할 때              | 코드    | Dialog              | 그림으로 나타낼 수 없다. HTML의 `onClose`는 닫힌 뒤에 불린다. 이것은 닫기 전에 불리고, 닫을지는 서비스가 정한다 |

### 그 밖

| 속성                    | 뜻                              | 있는 곳 | 컴포넌트            | 참고                       |
| ----------------------- | ------------------------------- | ------- | ------------------- | -------------------------- |
| `type`                  | 버튼의 종류                     | 코드    | Button · IconButton | 모양이 바뀌지 않는다       |
| `openMode`              | 여러 항목을 함께 펼칠 수 있는지 | 코드    | Accordion           | Figma에는 항목 하나만 둔다 |
| `itemId`                | 항목을 구분하는 이름            | 코드    | Accordion           | 화면에 보이지 않는다       |
| `for`(React: `htmlFor`) | 이름을 붙일 입력칸의 id         | 코드    | Label               | 화면에 보이지 않는다       |
| `headingLevel`          | 제목의 단계(h2~h6)              | 코드    | Accordion           | 모양이 바뀌지 않는다       |
| `loadingLabel`          | 처리 중일 때 읽어 주는 글자     | 코드    | Button · IconButton | 화면에 보이지 않는다       |
| `closeLabel`            | 닫기 버튼의 이름                | 코드    | Dialog              | 화면에 보이지 않는다       |
| `requiredLabel`         | "(필수)" 대신 쓸 글자           | 코드    | Label               | 언어를 바꿀 때만 쓴다      |

<!-- props:end -->

`props.json`에는 목록 형식이 없어서 Accordion의 `openItems` · `defaultOpenItems`(펼친 항목의 `itemId` 목록)는 코드에서 정의한다. Dialog의 `initialFocusRef`(열릴 때 포커스할 요소)도 같다. 그 밖의 HTML 속성은 그대로 쓸 수 있다.

## 2.0.0에서 바뀐 이름

`react-ui` 2.0.0으로 올릴 때 아래처럼 바꾼다. 옛 이름은 동작하지 않고, TypeScript를 쓰면 고칠 곳이 오류로 나온다.

| 컴포넌트      | 옛 이름                | 새 이름                          | 이유                                       |
| ------------- | ---------------------- | -------------------------------- | ------------------------------------------ |
| Accordion     | `type`                 | `openMode`                       | HTML에서는 버튼이나 입력칸의 종류다        |
| Accordion     | `open` · `defaultOpen` | `openItems` · `defaultOpenItems` | HTML과 Dialog에서는 열림과 닫힘이다        |
| AccordionItem | `value`                | `itemId`                         | HTML에서는 입력하거나 고른 값이다          |
| AccordionItem | `title`                | `heading`                        | HTML에서는 마우스를 올리면 나오는 설명이다 |
| Dialog        | `title`                | `heading`                        | 위와 같다                                  |
| Dialog        | `onClose`              | `onCloseRequest`                 | HTML에서는 닫힌 뒤에 불린다                |
| Label         | `required`             | `showRequired`                   | HTML에서는 입력하지 않으면 제출을 막는다   |

타입과 값 목록의 이름도 함께 바뀐다: `AccordionType` → `AccordionOpenMode`, `accordionTypes` → `accordionOpenModes`.
