---
component: select
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1844' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Select — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

펼치는 목록에서 하나를 고르게 한다. 고를 것이 많거나 자리가 좁을 때 쓴다. 적으면 펼쳐 보여주는 [Radio](../radio/usage.md)가 낫다.

## 종류와 크기

| 항목        | 설명                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| `size`      | `sm` 32px · `md` 40px(기본) · `lg` 48px. [Input](../input/usage.md)과 같은 높이다 |
| `fullWidth` | 부모의 너비를 채운다                                                              |

## 동작

- HTML `<select>`다. 항목은 `<option>`과 `<optgroup>`을 그대로 넣는다. `value` · `defaultValue` · `onChange` · `name` · `required`도 HTML 속성 그대로 쓴다.
- **닫힌 모양만 우리가 그린다.** 펼친 목록은 브라우저와 운영체제가 그린다. 휴대폰에서는 익숙한 선택 화면이 열린다.
- 이름은 [Label](../label/usage.md)로 붙인다. Input과 같은 방법이다.
- 여러 개 고르기(`multiple`)는 받지 않는다. [Checkbox](../checkbox/usage.md)를 쓴다.
- 읽기 전용은 없다. HTML `<select>`가 지원하지 않는다.
- `disabled`가 `invalid`보다 우선한다.
- **속성이 들어가는 곳:** `className`과 `style`은 바깥 `<span>`에, `ref`와 나머지 속성은 `<select>`에 들어간다.

## 하지 않는 것

- 항목에 아이콘이나 설명을 넣는 것, 목록 안에서 검색하는 것. 필요해지면 다른 컴포넌트로 만든다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds` · `data-size` · `data-ds-state`가 있다
- [x] 상태 로직이 화면 코드와 파일로 분리되어 있다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
