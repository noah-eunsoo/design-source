---
component: select
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1844' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Select — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분   | 설명                           | 필수 |
| ------ | ------------------------------ | ---- |
| `root` | 전체. 코드 `<select>`를 감싼다 | 예   |
| `text` | 고른 항목의 글자               | 예   |
| `icon` | 아래 화살표(`chevron-down`)    | 예   |

## 크기별 치수

| 항목               | `sm`                   | `md`                   | `lg`                   |
| ------------------ | ---------------------- | ---------------------- | ---------------------- |
| 높이               | `size.control.sm` 32px | `size.control.md` 40px | `size.control.lg` 48px |
| 좌우 여백          | `spacing.inset.sm`     | `spacing.inset.md`     | `spacing.inset.lg`     |
| 글자               | `font.label.sm` 12px   | `font.label.md` 14px   | `font.label.lg` 16px   |
| 아이콘             | `size.icon.sm` 16px    | `size.icon.md` 20px    | `size.icon.lg` 24px    |
| 글자 ↔ 아이콘 간격 | `spacing.gap.sm`       | `spacing.gap.sm`       | `spacing.gap.sm`       |
| 모서리             | `radius.control`       | `radius.control`       | `radius.control`       |

- 너비는 가장 긴 항목에 맞는다(브라우저 기본). 좁으면 글자 끝이 잘린다. 말줄임표를 쓰면 너비가 충분할 때도 소수점 차이로 글자가 줄어들어 쓰지 않는다. Figma의 너비는 160px 예시다.

## 상태 표

| 상태     | 배경                        | 테두리                                           | 글자 · 아이콘         |
| -------- | --------------------------- | ------------------------------------------------ | --------------------- |
| default  | `color.background.default`  | `color.border.strong` · `border-width.default`   | `color.text.default`  |
| hover    | `color.background.hover`    | (같음)                                           | (같음)                |
| focus    | (같음)                      | (같음) + 바깥 4px 포커스 라인                    | (같음)                |
| invalid  | (같음)                      | `color.status.danger` · `border-width.strong`    | (같음)                |
| disabled | `color.background.disabled` | `color.border.disabled` · `border-width.default` | `color.text.disabled` |

- 색과 테두리는 Input과 같다. 폼에서 나란히 두었을 때 한 묶음으로 보인다.
- 포커스 라인은 [공통 규칙](../../docs/guidelines/common.md)과 같다.
- 펼친 목록은 그리지 않는다. 운영체제마다 모양이 달라 Figma에도 만들지 않는다.

## 모션

| 순간  | 바뀌는 것   | 시간  | 동작 줄이기 설정 |
| ----- | ----------- | ----- | ---------------- |
| focus | 포커스 라인 | 0.1초 | 즉시             |

## 사용 토큰

| 용도          | CSS 변수                                                                                             | Figma 변수                           |
| ------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 색            | `--ds-color-background-*` · `--ds-color-border-*` · `--ds-color-text-*` · `--ds-color-status-danger` | `color/*`                            |
| 크기          | `--ds-size-control-*` · `--ds-size-icon-*`                                                           | `size/control/*` · `size/icon/*`     |
| 모서리 · 두께 | `--ds-radius-control` · `--ds-border-width-*`                                                        | `radius/control` · `border-width/*`  |
| 간격          | `--ds-spacing-inset-*` · `--ds-spacing-gap-sm`                                                       | `spacing/inset/*` · `spacing/gap/sm` |
