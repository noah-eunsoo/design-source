---
component: label
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-12' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Label — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.

## 구조 (Anatomy)

```
┌─ root ───────────────┐
│ label  required      │
└──────────────────────┘
```

| 부분       | 설명                            | 필수                  |
| ---------- | ------------------------------- | --------------------- |
| `root`     | 전체. 코드 `<label>`            | 예                    |
| `label`    | 입력칸의 이름                   | 예                    |
| `required` | "(필수)" 문구. 이름보다 옅은 색 | `showRequired`일 때만 |

## 크기별 치수

| 항목             | `sm`             | `md`             | `lg`             |
| ---------------- | ---------------- | ---------------- | ---------------- |
| 글자             | `font.label.sm`  | `font.label.md`  | `font.label.lg`  |
| 이름 ↔ 필수 간격 | `spacing.gap.xs` | `spacing.gap.xs` | `spacing.gap.xs` |

- 입력칸과의 간격은 Label이 정하지 않는다. `spacing.gap.sm`(8px)을 권장한다.

## 색

| 부분       | 토큰                 |
| ---------- | -------------------- |
| `label`    | `color.text.default` |
| `required` | `color.text.subtle`  |

- 입력칸이 비활성이거나 오류여도 Label의 색은 바뀌지 않는다. 이름은 언제나 읽을 수 있어야 한다.

## 배치

- 이름은 입력칸 **위**에 둔다. 옆에 두면 화면을 확대했을 때 가로로 움직여야 읽을 수 있다.

## 모션

없음.

## 사용 토큰

| 용도 | 토큰                                       | CSS 변수              | Figma 변수       |
| ---- | ------------------------------------------ | --------------------- | ---------------- |
| 글자 | `font.label.{sm,md,lg}`                    | `--ds-font-label-*`   | `font/label/*`   |
| 색   | `color.text.default` · `color.text.subtle` | `--ds-color-text-*`   | `color/text/*`   |
| 간격 | `spacing.gap.xs`                           | `--ds-spacing-gap-xs` | `spacing/gap/xs` |
