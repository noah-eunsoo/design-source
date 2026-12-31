---
component: input
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-169' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Input — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분   | 설명                             | 필수 |
| ------ | -------------------------------- | ---- |
| `root` | 칸 전체. 코드 `<input>`          | 예   |
| `text` | 입력한 값 또는 예시(placeholder) | 예   |

## 크기별 치수

| 항목      | `sm`                   | `md`                   | `lg`                   |
| --------- | ---------------------- | ---------------------- | ---------------------- |
| 높이      | `size.control.sm` 32px | `size.control.md` 40px | `size.control.lg` 48px |
| 좌우 여백 | `spacing.inset.sm`     | `spacing.inset.md`     | `spacing.inset.lg`     |
| 글자      | `font.label.sm` 12px   | `font.label.md` 14px   | `font.label.lg` 16px   |
| 모서리    | `radius.control`       | `radius.control`       | `radius.control`       |

- iPhone의 Safari는 글자가 16px보다 작은 칸을 누르면 화면을 확대한다. 모바일이 중심인 화면에서는 `size="lg"`를 쓴다.

## 상태 표

| 상태     | 배경                        | 글자                                              | 테두리                                      | 두께                   |
| -------- | --------------------------- | ------------------------------------------------- | ------------------------------------------- | ---------------------- |
| 기본     | `color.background.default`  | 값 `color.text.default`, 예시 `color.text.subtle` | `color.border.strong`                       | `border-width.default` |
| hover    | (기본과 같음)               | (기본과 같음)                                     | (기본과 같음) + 바깥 4px 라인. focus와 같다 | (기본과 같음)          |
| focus    | (기본과 같음)               | (기본과 같음)                                     | (기본과 같음) + 바깥 4px 포커스 라인        | (기본과 같음)          |
| invalid  | (기본과 같음)               | (기본과 같음)                                     | `color.status.danger`                       | `border-width.strong`  |
| readOnly | `color.background.subtle`   | (기본과 같음)                                     | `color.border.default`                      | (기본과 같음)          |
| disabled | `color.background.disabled` | `color.text.disabled`                             | `color.border.disabled`                     | (기본과 같음)          |

- 테두리를 `border.strong`으로 둔다. 칸의 경계는 배경과 3:1 이상 차이가 나야 하는데 `border.default`는 모자란다.
- 오류는 색과 **두께**로 함께 구분한다. 이유는 글자로 따로 적는다.
- 포커스 라인은 [공통 규칙](../../docs/guidelines/common.md)과 같다. 입력칸은 마우스로 눌러도 보인다. 글자를 어디에 입력하는지 알아야 해서 브라우저가 그렇게 정한다.
- hover와 focus는 같은 라인을 쓴다. 배경색은 바꾸지 않는다. `readOnly`와 `disabled`에는 hover 표시가 없다.

## 모션

| 순간  | 바뀌는 것   | 시간  | 동작 줄이기 설정 |
| ----- | ----------- | ----- | ---------------- |
| focus | 포커스 라인 | 0.1초 | 즉시             |

## 사용 토큰

| 용도          | CSS 변수                                           | Figma 변수                               |
| ------------- | -------------------------------------------------- | ---------------------------------------- |
| 배경          | `--ds-color-background-*`                          | `color/background/*`                     |
| 글자          | `--ds-color-text-*`                                | `color/text/*`                           |
| 테두리        | `--ds-color-border-*` · `--ds-color-status-danger` | `color/border/*` · `color/status/danger` |
| 두께 · 모서리 | `--ds-border-width-*` · `--ds-radius-control`      | `border-width/*` · `radius/control`      |
| 여백          | `--ds-spacing-inset-*`                             | `spacing/inset/*`                        |
