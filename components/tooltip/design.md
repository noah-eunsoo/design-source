---
component: tooltip
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-820' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Tooltip — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분      | 설명                    | 필수 |
| --------- | ----------------------- | ---- |
| `space`   | 버튼과의 사이. 투명하다 | 예   |
| `bubble`  | 설명 상자               | 예   |
| `content` | 설명 글자               | 예   |

- 화살표는 없다. 가까이 붙어 있어 무엇의 설명인지 알 수 있다.

## 치수

| 항목          | 값                                                    |
| ------------- | ----------------------------------------------------- |
| 버튼과의 간격 | `spacing.inset.sm` 8px. 화면 끝과도 이만큼 떨어진다   |
| 안쪽 여백     | 위아래 `spacing.inset.xs` · 좌우 `spacing.inset.sm`   |
| 글자          | `font.body.sm` 14px                                   |
| 모서리        | `radius.control`                                      |
| 테두리        | `border-width.default`                                |
| 최대 너비     | `size.tooltip.max` 240px(간격 포함). 길면 줄을 바꾼다 |

## 색

| 부분   | 토큰                       |
| ------ | -------------------------- |
| 배경   | `color.background.default` |
| 테두리 | `color.border.strong`      |
| 글자   | `color.text.default`       |

- 그림자를 쓰지 않는다. 진한 테두리로 뒤의 내용과 구분한다.

## 모션

- 바로 나타나고 사라진다. 나타나기까지의 시간은 [spec.md](spec.md)에 있다.

## 사용 토큰

| 용도          | CSS 변수                                                                                 | Figma 변수                                |
| ------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------- |
| 색            | `--ds-color-background-default` · `--ds-color-border-strong` · `--ds-color-text-default` | `color/*`                                 |
| 크기          | `--ds-size-tooltip-max`                                                                  | `size/tooltip/max`                        |
| 모서리 · 두께 | `--ds-radius-control` · `--ds-border-width-default`                                      | `radius/control` · `border-width/default` |
| 간격          | `--ds-spacing-inset-*`                                                                   | `spacing/inset/*`                         |
