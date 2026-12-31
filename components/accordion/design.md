---
component: accordion
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-69' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Accordion — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분     | 설명                                            | 필수      |
| -------- | ----------------------------------------------- | --------- |
| `button` | 제목 줄 전체. 누르는 곳                         | 예        |
| `title`  | 제목. 길면 줄을 바꾼다                          | 예        |
| `icon`   | 아래 화살표(`chevron-down`). 펼치면 위를 향한다 | 예        |
| `panel`  | 내용                                            | 펼쳤을 때 |
| `line`   | 항목 아래의 구분선                              | 예        |

- Figma에는 항목 하나(`AccordionItem`)를 컴포넌트로 둔다. 여러 개를 간격 없이 쌓아 쓴다.

## 치수

| 항목               | 값                                                                        |
| ------------------ | ------------------------------------------------------------------------- |
| 제목 여백          | `spacing.inset.md` (위 · 아래 · 좌 · 우)                                  |
| 제목 글자          | `font.label.lg` 16px                                                      |
| 제목 ↔ 아이콘 간격 | `spacing.gap.sm`                                                          |
| 아이콘             | `size.icon.md` 20px                                                       |
| 제목 모서리        | `radius.control` (hover 배경과 포커스 라인에 보인다)                      |
| 내용 여백          | 위 `spacing.inset.xs` · 좌우 `spacing.inset.md` · 아래 `spacing.inset.lg` |
| 내용 글자          | `font.body.md` 16px                                                       |
| 구분선             | `border-width.default`                                                    |

- 크기는 하나다. 너비는 부모를 채운다. Figma의 너비는 320px 예시다.

## 상태 표

| 상태     | 배경                                  | 글자 · 아이콘                       | 구분선                 |
| -------- | ------------------------------------- | ----------------------------------- | ---------------------- |
| default  | 없음                                  | `color.text.default`                | `color.border.default` |
| hover    | `color.background.hover`              | (같음)                              | (같음)                 |
| focus    | (같음) + 제목 줄 바깥 4px 포커스 라인 | (같음)                              | (같음)                 |
| disabled | 없음                                  | 제목 · 아이콘 `color.text.disabled` | (같음)                 |

- 구분선은 꾸밈이라 3:1을 맞추지 않는다. 누를 수 있다는 것은 아이콘으로 알린다.
- 포커스 라인은 [공통 규칙](../../docs/guidelines/common.md)과 같다.

## 모션

| 순간        | 바뀌는 것         | 시간  | 동작 줄이기 설정 |
| ----------- | ----------------- | ----- | ---------------- |
| 펼침 · 접음 | 아이콘이 뒤집힌다 | 0.2초 | 즉시             |
| focus       | 포커스 라인       | 0.1초 | 즉시             |

- 내용은 바로 나타난다. 높이가 늘어나는 움직임은 넣지 않았다.

## 사용 토큰

| 용도          | CSS 변수                                                                          | Figma 변수                                |
| ------------- | --------------------------------------------------------------------------------- | ----------------------------------------- |
| 색            | `--ds-color-background-hover` · `--ds-color-border-default` · `--ds-color-text-*` | `color/*`                                 |
| 크기          | `--ds-size-icon-md`                                                               | `size/icon/md`                            |
| 모서리 · 두께 | `--ds-radius-control` · `--ds-border-width-default`                               | `radius/control` · `border-width/default` |
| 간격          | `--ds-spacing-inset-*` · `--ds-spacing-gap-sm`                                    | `spacing/inset/*` · `spacing/gap/sm`      |
