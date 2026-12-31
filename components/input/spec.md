---
component: input
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-169' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Input — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

한 줄짜리 글자를 입력받는다. 이름은 [Label](../label/usage.md)로 붙인다. 이름 · 안내 문구 · 오류 문구는 묶지 않고 따로 둔다. 묶은 컴포넌트(TextField)는 없다.

## 종류와 크기

| 항목        | 설명                                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `size`      | `sm` · `md`(기본) · `lg`. Button의 같은 크기와 나란히 놓을 수 있다                                                |
| `type`      | `text` · `email` · `password` · `search` · `tel` · `url` · `number`만 받는다. 체크박스와 라디오는 다른 컴포넌트다 |
| `fullWidth` | 부모 너비를 채운다. 기본은 브라우저가 정한 너비다                                                                 |

## 동작

- HTML `<input>`다. 값(`value` · `defaultValue`), `onChange`, `name`, `required` 등은 HTML 속성 그대로 쓴다.
- **상태의 우선순위:** `disabled` → `readOnly` → `invalid`. 고칠 수 없는 칸에는 오류를 알리지 않는다.
- **`invalid`는 서비스가 정한다.** 컴포넌트는 값을 검사하지 않는다. 오류 문구도 서비스가 적고 `aria-describedby`로 연결한다.
- **`readOnly`와 `disabled`의 차이:** `readOnly`는 포커스와 복사가 되고 폼과 함께 보내진다. `disabled`는 셋 다 안 된다.
- `loading`과 `aria-disabled`는 없다. 저장 중에는 버튼에 `loading`을 쓴다.
- 상태 계산은 `input.state.ts`에 있다. `className` · `style` · `ref`와 나머지 HTML 속성은 루트에 전달된다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds` · `data-size` · `data-ds-state`가 있고, 서비스가 넘긴 `data-state`는 유지된다
- [x] 상태 로직이 화면 코드와 파일로 분리되어 있다
- [x] 오류가 되어도 크기와 글자 위치가 바뀌지 않는다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
