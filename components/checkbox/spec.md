---
component: checkbox
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-225' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Checkbox — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

켜고 끄는 선택을 받는다. 하나만 두거나(약관 동의) 여러 개를 고르게 할 때 쓴다. 하나만 골라야 하면 Radio를 쓴다.

## 종류와 크기

| 항목      | 설명                                                   |
| --------- | ------------------------------------------------------ |
| `size`    | `sm` 16px · `md` 20px(기본) · `lg` 24px. 네모의 크기다 |
| 선택 여부 | 선택 안 함 · 선택 · 일부 선택(`indeterminate`)         |

## 동작

- HTML `<input type="checkbox">`다. `checked` · `defaultChecked` · `onChange` · `name` · `value` · `required`는 HTML 속성 그대로 쓴다. 선택 여부는 브라우저가 기억한다.
- 이름(`label`)이 컴포넌트 안에 있다. 이름을 눌러도 바뀐다.
- **`indeterminate`는 모양과 스크린리더 안내만 바꾼다.** 폼에 보내는 값은 `checked`가 정한다. "전체 선택"과 아래 항목의 관계는 서비스가 계산한다.
- `disabled`가 `invalid`보다 우선한다.
- **속성이 들어가는 곳:** `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성은 `<input>`에 들어간다. 폼에 필요한 속성이 모두 `<input>`의 것이라서다.
- `readOnly`는 없다. HTML 체크박스가 지원하지 않는다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] 루트에 `data-ds` · `data-size` · `data-ds-state`가 있다
- [x] 상태 로직이 화면 코드와 파일로 분리되어 있다
- [x] 다시 그려도 일부 선택 모양이 유지된다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
