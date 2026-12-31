---
component: checkbox
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-225' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Checkbox — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

| 부분      | 설명                                      | 필수        |
| --------- | ----------------------------------------- | ----------- |
| `root`    | 전체. 코드 `<label>`                      | 예          |
| `control` | 네모. 코드 `<input>`                      | 예          |
| `mark`    | 체크(`check`) 또는 가로선(`minus`) 아이콘 | 선택했을 때 |
| `label`   | 이름                                      | 예          |

## 크기별 치수

| 항목             | `sm`                  | `md`                  | `lg`                  |
| ---------------- | --------------------- | --------------------- | --------------------- |
| 네모 크기        | `size.icon.sm` 16px   | `size.icon.md` 20px   | `size.icon.lg` 24px   |
| 글자             | `font.label.sm` 12px  | `font.label.md` 14px  | `font.label.lg` 16px  |
| 네모 ↔ 글자 간격 | `spacing.gap.sm`      | `spacing.gap.sm`      | `spacing.gap.sm`      |
| 위아래 여백      | `spacing.inset.xs`    | `spacing.inset.xs`    | `spacing.inset.xs`    |
| 네모 모서리      | `radius.mark`         | `radius.mark`         | `radius.mark`         |
| 테두리 두께      | `border-width.strong` | `border-width.strong` | `border-width.strong` |

- 위아래 여백은 누르는 곳을 24px 이상으로 만든다.
- 글자의 줄 높이는 네모 크기와 같게 둔다. 이름이 여러 줄이면 네모는 첫 줄 옆에 있다.
- 모서리는 4px다. 입력칸과 같은 8px로 두면 작은 네모가 원처럼 보여 Radio와 헷갈린다. 그래서 `radius.mark`를 새로 만들었다.
- 아이콘 크기는 네모에서 테두리를 뺀 안쪽(12 · 16 · 20px)이다.

## 상태 표

| 상태             | 배경                        | 테두리                             | 표시                    | 글자                  |
| ---------------- | --------------------------- | ---------------------------------- | ----------------------- | --------------------- |
| 선택 안 함       | `color.background.default`  | `color.border.strong`              | 없음                    | `color.text.default`  |
| 선택 안 함 hover | `color.background.hover`    | (같음)                             | 없음                    | (같음)                |
| 선택             | `color.primary`             | `color.border.strong`              | `color.text.on-primary` | `color.text.default`  |
| 선택 hover       | `color.primary-hover`       | (같음)                             | (같음)                  | (같음)                |
| focus            | (같음)                      | (같음) + 네모 바깥 4px 포커스 라인 | (같음)                  | (같음)                |
| invalid          | (같음)                      | `color.status.danger`              | (같음)                  | (같음)                |
| disabled         | `color.background.disabled` | `color.border.disabled`            | `color.text.disabled`   | `color.text.disabled` |

- 선택했을 때도 테두리를 남긴다. 하늘색 배경만으로는 흰 바탕과 3:1이 되지 않는다.
- 선택은 색과 **표시**로 함께 구분한다.
- 포커스 라인은 [공통 규칙](../../docs/guidelines/common.md)과 같고, 이름이 아니라 네모에 두른다.

## 모션

| 순간  | 바뀌는 것   | 시간  | 동작 줄이기 설정 |
| ----- | ----------- | ----- | ---------------- |
| focus | 포커스 라인 | 0.1초 | 즉시             |

- 선택 표시는 바로 바뀐다. 여러 개를 빠르게 고를 때 늦게 따라오지 않게 한다.

## 사용 토큰

| 용도          | CSS 변수                                                                                                                     | Figma 변수                            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 색            | `--ds-color-primary*` · `--ds-color-background-*` · `--ds-color-border-*` · `--ds-color-text-*` · `--ds-color-status-danger` | `color/*`                             |
| 크기          | `--ds-size-icon-*`                                                                                                           | `size/icon/*`                         |
| 모서리 · 두께 | `--ds-radius-mark` · `--ds-border-width-strong`                                                                              | `radius/mark` · `border-width/strong` |
| 간격          | `--ds-spacing-gap-sm` · `--ds-spacing-inset-xs`                                                                              | `spacing/gap/sm` · `spacing/inset/xs` |
