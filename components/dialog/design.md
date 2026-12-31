---
component: dialog
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-549' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Dialog — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분       | 설명                                               | 필수   |
| ---------- | -------------------------------------------------- | ------ |
| `root`     | 창. 코드 `<dialog>`                                | 예     |
| `title`    | 제목                                               | 예     |
| `close`    | 닫기 버튼. IconButton의 `ghost` · `sm`과 같은 모양 | 예     |
| `body`     | 내용                                               | 예     |
| `actions`  | 아래쪽 버튼. 오른쪽에 모은다                       | 아니오 |
| `backdrop` | 뒤를 덮는 막                                       | 예     |

## 치수

| 항목             | 값                                                                   |
| ---------------- | -------------------------------------------------------------------- |
| 최대 너비        | `sm` `size.dialog.sm` 400px · `md` `size.dialog.md` 560px            |
| 안쪽 여백        | `spacing.inset.xl`                                                   |
| 모서리           | `radius.container`                                                   |
| 테두리           | `border-width.default`                                               |
| 제목 글자        | `font.heading.sm` 20px. 줄 높이는 닫기 버튼과 같은 `size.control.sm` |
| 내용 글자        | `font.body.md` 16px                                                  |
| 제목 ↔ 내용      | `spacing.gap.sm`                                                     |
| 내용 ↔ 버튼      | `spacing.gap.xl`                                                     |
| 버튼 사이        | `spacing.gap.sm`                                                     |
| 화면 끝과의 여백 | 좌우 `spacing.inset.lg` · 위아래 `spacing.layout.sm`                 |

- 그림자는 쓰지 않는다. 막과 테두리로 구분한다.
- 버튼은 왼쪽에 `secondary`(취소), 오른쪽에 주요 동작을 둔다. 보통 `primary`이고, 되돌리기 어려운 동작이면 `danger`다([Button](../button/design.md#상태-표)).

## 색

| 부분    | 토큰                                    |
| ------- | --------------------------------------- |
| 창 배경 | `color.background.default`              |
| 테두리  | `color.border.default`                  |
| 글자    | `color.text.default`                    |
| 막      | `color.background.backdrop`, 투명도 60% |

- 상태는 없다. 닫기 버튼의 hover · 포커스 · 누름은 IconButton의 `ghost`와 같다.
- 막은 Figma 컴포넌트에 넣지 않았다. 화면을 그릴 때 뒤에 직접 깐다.

## 모션

- 바로 열리고 닫힌다. 움직임은 넣지 않았다.

## 사용 토큰

| 용도          | CSS 변수                                                                                                                     | Figma 변수                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 색            | `--ds-color-background-default` · `--ds-color-background-backdrop` · `--ds-color-border-default` · `--ds-color-text-default` | `color/*`                                   |
| 크기          | `--ds-size-dialog-*` · `--ds-size-control-sm` · `--ds-size-icon-sm`                                                          | `size/*`                                    |
| 모서리 · 두께 | `--ds-radius-container` · `--ds-border-width-default`                                                                        | `radius/container` · `border-width/default` |
| 간격          | `--ds-spacing-inset-*` · `--ds-spacing-gap-*` · `--ds-spacing-layout-sm`                                                     | `spacing/*`                                 |
