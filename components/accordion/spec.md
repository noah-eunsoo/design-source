---
component: accordion
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-69' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Accordion — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

제목만 보여주고, 누르면 내용을 펼친다. 자주 묻는 질문이나 끝난 일처럼 모두 펼칠 필요가 없는 내용을 묶을 때 쓴다.

## 구성

| 이름            | 하는 일                                     |
| --------------- | ------------------------------------------- |
| `Accordion`     | 항목을 묶고, 무엇이 펼쳐졌는지 기억한다     |
| `AccordionItem` | 제목과 내용 하나. `Accordion` 안에만 넣는다 |

- props.json은 하나다. 설명이 "(항목)"으로 시작하는 속성은 `AccordionItem`의 것이다.

## 동작

- 제목을 누르면 펼치고, 다시 누르면 접는다.
- `openMode`가 `multiple`(기본)이면 여러 개를 함께 펼친다. `single`이면 하나를 펼칠 때 나머지가 접힌다. 모두 접을 수도 있다.
- **상태를 정하는 방법은 두 가지다.**
  - `defaultOpenItems`: 처음에 펼쳐 둘 항목. 그 뒤로는 컴포넌트가 기억한다.
  - `openItems`와 `onOpenChange`: 서비스가 기억한다. `openItems`에 넣은 대로만 보인다.
  - 값은 항목의 `itemId` 목록이다(예: `['shipping']`). props.json에 목록 형식이 없어서 이 두 속성은 코드에서 직접 정의한다.
- 접힌 내용도 화면에 남아 있고 숨기기만 한다. 입력하던 값이 사라지지 않는다.
- `className` · `style` · `ref`와 나머지 속성은 `Accordion`과 `AccordionItem` 각각의 바깥 요소에 들어간다.

## 코어 (core/)

- 펼친 목록을 바꾸는 규칙, 변경 알림, 접근성 속성은 `core/`에 있다. React를 쓰지 않아서 다른 프레임워크에서도 그대로 쓸 수 있다.
- `react/src/`는 코어를 화면에 잇기만 한다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds`가, 항목에 `data-ds` · `data-ds-state`가 있다
- [x] 상태 · 동작 · 접근성 속성이 `core/`에 있고 React를 쓰지 않는다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
