---
component: dialog
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-549' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Dialog — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

화면 위에 창을 띄워 먼저 답하게 한다. 되돌릴 수 없는 일을 확인하거나, 지금 화면을 떠나지 않고 짧게 입력받을 때 쓴다.

## 종류와 크기

| 항목   | 설명                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| `size` | `sm` 최대 400px(기본, 확인용) · `md` 최대 560px(입력할 것이 있을 때). 좁은 화면에서는 화면에 맞춰 줄어든다 |

## 동작

- HTML `<dialog>`를 `showModal()`로 연다. 뒤의 화면은 누를 수도, 포커스할 수도 없다.
- **여닫는 상태는 서비스가 정한다.** `open`에 넣은 대로만 보인다. 닫기 버튼이나 `Esc`를 누르면 `onCloseRequest`로 알리고, 서비스가 `open`을 `false`로 바꾸면 닫힌다.
- **바깥을 눌러도 닫히지 않는다.** 입력하던 내용을 실수로 잃지 않게 한다.
- 닫으면 포커스가 열기 전의 요소로 돌아간다. `open`을 바꾸지 않고 화면에서 바로 없애도 같다.
- 열릴 때는 닫기 버튼에 포커스한다. 다른 곳이 나으면 `initialFocusRef`로 정한다.
- 키보드로 열거나 닫으면(`Esc` 포함) 옮겨 간 요소에 포커스 라인을 보인다. 마우스면 숨긴다. 입력칸에는 항상 보인다. `focusWithRing`으로 정하고, 이 함수는 서비스도 쓸 수 있다.
- 내용이 길면 창 안에서 스크롤한다. 뒤의 화면은 스크롤되지 않는다.
- 닫혀 있을 때도 내용은 화면 구조에 남아 있다. 열 때마다 비우려면 서비스가 열릴 때만 그린다.
- `className` · `style` · `ref`와 나머지 속성은 `<dialog>`에 들어간다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 크기가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds` · `data-size`가 있다
- [x] `Esc`와 닫기 버튼으로 닫히고 포커스가 돌아온다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
