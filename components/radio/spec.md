---
component: radio
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1220' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Radio — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

여럿 중 하나만 고르게 한다. 고를 것을 모두 펼쳐 보여줄 때 쓴다. 여러 개를 골라도 되면 [Checkbox](../checkbox/usage.md)를 쓴다.

## 종류와 크기

| 항목      | 설명                                                 |
| --------- | ---------------------------------------------------- |
| `size`    | `sm` 16px · `md` 20px(기본) · `lg` 24px. 원의 크기다 |
| 선택 여부 | 선택 안 함 · 선택                                    |

## 동작

- HTML `<input type="radio">`다. `checked` · `defaultChecked` · `onChange` · `name` · `value` · `required`는 HTML 속성 그대로 쓴다.
- **`name`이 같은 것끼리 한 묶음이다.** 하나를 고르면 나머지는 브라우저가 해제한다.
- **묶음은 `<fieldset>`과 `<legend>`로 만든다.** 묶음 컴포넌트는 따로 만들지 않았다. HTML만으로 이름과 역할이 전해진다.
- 이름(`label`)이 컴포넌트 안에 있다. 이름을 눌러도 선택된다.
- 한 번 고르면 다시 눌러도 해제되지 않는다. 고르지 않을 수 있어야 하면 "선택 안 함"을 하나 더 둔다.
- `disabled`가 `invalid`보다 우선한다.
- **속성이 들어가는 곳:** `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성은 `<input>`에 들어간다. Checkbox와 같다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds` · `data-size` · `data-ds-state`가 있다
- [x] 상태 로직이 화면 코드와 파일로 분리되어 있다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
