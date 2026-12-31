---
component: button
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=39-567' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Button — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.
>
> 아래 토큰은 모두 `tokens/`에 있다.

## 구조 (Anatomy)

```
┌─ root ───────────────────────────────────────┐
│  [icon-start]  label  [icon-end]             │   ← content (가로 · 가운데 정렬)
│               (spinner: loading일 때 가운데)  │
└──────────────────────────────────────────────┘
          focus-ring (hover · focus일 때 root 바깥 4px)
```

| 부분         | 설명                                                                                                    | 필수                     |
| ------------ | ------------------------------------------------------------------------------------------------------- | ------------------------ |
| `root`       | 버튼 전체. 배경 · 테두리 · 모서리 · 높이. 코드 `<button>`, Figma 컴포넌트 최상위                        | 예                       |
| `content`    | 아이콘과 글자를 가로로 묶는 영역. `loading`일 때 감춤(자리는 유지)                                      | 예                       |
| `icon-start` | 글자 앞 아이콘 (`iconStart` slot)                                                                       | 아니오                   |
| `label`      | 글자 (`label`)                                                                                          | 예                       |
| `icon-end`   | 글자 뒤 아이콘 (`iconEnd` slot)                                                                         | 아니오                   |
| `spinner`    | 처리 중 표시. `content` 위 가운데. Lucide `loader-circle`                                               | `loading`일 때만         |
| `focus-ring` | 마우스를 올렸거나 키보드 포커스가 있다는 라인. `root` 바깥 4px (선은 코드 `outline`, 띠는 `box-shadow`) | `hover` · `focus`일 때만 |

- 부분 이름은 코드 클래스 · Figma 레이어 이름과 같게 쓴다.

## 크기별 치수

| 항목                      | `sm`                     | `md`                     | `lg`                     |
| ------------------------- | ------------------------ | ------------------------ | ------------------------ |
| 높이                      | `size.control.sm` 32     | `size.control.md` 40     | `size.control.lg` 48     |
| 좌우 여백                 | `spacing.inset.md` 12    | `spacing.inset.lg` 16    | `spacing.inset.xl` 24    |
| 아이콘 ↔ 글자 간격        | `spacing.gap.xs` 4       | `spacing.gap.sm` 8       | `spacing.gap.sm` 8       |
| 아이콘 · 스피너 크기      | `size.icon.sm` 16        | `size.icon.sm` 16        | `size.icon.md` 20        |
| 글자                      | `font.label.sm` (12)     | `font.label.md` (14)     | `font.label.lg` (16)     |
| 모서리                    | `radius.pill` 9999       | `radius.pill` 9999       | `radius.pill` 9999       |
| 테두리 두께               | `border-width.default` 1 | `border-width.default` 1 | `border-width.default` 1 |
| 테두리 두께 (`secondary`) | `border-width.strong` 2  | `border-width.strong` 2  | `border-width.strong` 2  |

- 높이는 고정이고 내용은 세로 가운데 정렬한다. 위아래 여백 토큰은 쓰지 않는다(높이 − 글자 줄 높이로 정해짐).
- 테두리는 **모든 variant에 둔다**(primary · danger · ghost는 배경과 같은 색 또는 투명). `secondary`는 모든 상태에서 2px이고 나머지는 1px이다. `secondary`는 좌우 여백을 1px씩 줄여서 variant를 바꿔도 높이와 너비가 같다. Figma에서는 여백 변수에서 1px을 뺄 수 없어, 테두리가 자리를 차지하지 않게 하고 `content` 양옆에 `border-width.default`만큼 여백을 둔다.
- 모서리는 완전히 둥근 알약 모양이다. 입력창 등이 쓰는 `radius.control`과 따로 움직인다.
- 최소 너비는 두지 않는다. 너비는 내용 + 좌우 여백 + 테두리(1px 기준).

## Figma 속성

| Figma 속성                      | 종류          | props.json            |
| ------------------------------- | ------------- | --------------------- |
| `variant` · `size` · `state`    | Variant       | 같은 이름의 enum      |
| `label`                         | 텍스트        | `label`               |
| `iconStart` · `iconEnd`         | Instance swap | 같은 이름의 slot      |
| `showIconStart` · `showIconEnd` | Boolean       | 없음 (Figma에만 있음) |

- Figma의 instance swap에는 "없음"이 없어서 아이콘을 켜고 끄는 속성(`showIcon*`, 기본 꺼짐)을 따로 둔다. 코드에서는 `iconStart` · `iconEnd`를 넘기지 않으면 꺼진 것이다.

## 상태 표

### `primary`

| 상태          | 배경                        | 글자                       | 테두리                        | 기타                                           |
| ------------- | --------------------------- | -------------------------- | ----------------------------- | ---------------------------------------------- |
| 기본          | `color.primary`             | `color.text.on-primary`    | `color.primary` (배경과 같음) | —                                              |
| hover         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)                 | `focus-ring`                                   |
| pressed       | `color.primary-pressed`     | `color.text.on-pressed`    | `color.primary-pressed`       | `focus-ring`                                   |
| focus         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)                 | `focus-ring`                                   |
| disabled      | `color.background.disabled` | `color.text.disabled`      | `color.background.disabled`   | —                                              |
| aria-disabled | `color.background.disabled` | `color.text.aria-disabled` | `color.background.disabled`   | focus이면 `focus-ring`                         |
| loading       | (기본과 같음)               | —                          | (기본과 같음)                 | `spinner` 색 = 글자 색. focus이면 `focus-ring` |

### `secondary`

| 상태          | 배경                        | 글자                       | 테두리                     | 기타                                           |
| ------------- | --------------------------- | -------------------------- | -------------------------- | ---------------------------------------------- |
| 기본          | `color.background.default`  | `color.text.default`       | `color.border.strong`      | —                                              |
| hover         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)              | `focus-ring`                                   |
| pressed       | `color.background.pressed`  | `color.text.on-pressed`    | `color.background.pressed` | `focus-ring`                                   |
| focus         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)              | `focus-ring`                                   |
| disabled      | `color.background.disabled` | `color.text.disabled`      | `color.border.disabled`    | —                                              |
| aria-disabled | `color.background.disabled` | `color.text.aria-disabled` | `color.border.disabled`    | focus이면 `focus-ring`                         |
| loading       | (기본과 같음)               | —                          | (기본과 같음)              | `spinner` 색 = 글자 색. focus이면 `focus-ring` |

### `ghost`

| 상태          | 배경                       | 글자                       | 테두리                     | 기타                                           |
| ------------- | -------------------------- | -------------------------- | -------------------------- | ---------------------------------------------- |
| 기본          | 없음 (투명)                | `color.text.default`       | 없음 (투명)                | —                                              |
| hover         | (기본과 같음)              | (기본과 같음)              | (기본과 같음)              | `focus-ring`                                   |
| pressed       | `color.background.pressed` | `color.text.on-pressed`    | `color.background.pressed` | `focus-ring`                                   |
| focus         | (기본과 같음)              | (기본과 같음)              | (기본과 같음)              | `focus-ring`                                   |
| disabled      | 없음                       | `color.text.disabled`      | 없음                       | —                                              |
| aria-disabled | 없음                       | `color.text.aria-disabled` | 없음                       | focus이면 `focus-ring`                         |
| loading       | (기본과 같음)              | —                          | 없음                       | `spinner` 색 = 글자 색. focus이면 `focus-ring` |

- "없음"은 값이 아니라 칠하지 않는 것이다. 코드는 `background-color: transparent` · `border-color: transparent`, Figma는 채우기 없음 · 투명 테두리(투명도 0). 테두리를 빼면 너비가 코드보다 2px 좁아진다.

### `danger`

| 상태          | 배경                        | 글자                       | 테두리                      | 기타                                           |
| ------------- | --------------------------- | -------------------------- | --------------------------- | ---------------------------------------------- |
| 기본          | `color.danger`              | `color.text.on-danger`     | `color.danger`              | —                                              |
| hover         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)               | `focus-ring`                                   |
| pressed       | `color.danger-pressed`      | `color.text.on-danger`     | `color.danger-pressed`      | `focus-ring`                                   |
| focus         | (기본과 같음)               | (기본과 같음)              | (기본과 같음)               | `focus-ring`                                   |
| disabled      | `color.background.disabled` | `color.text.disabled`      | `color.background.disabled` | —                                              |
| aria-disabled | `color.background.disabled` | `color.text.aria-disabled` | `color.background.disabled` | focus이면 `focus-ring`                         |
| loading       | (기본과 같음)               | —                          | (기본과 같음)               | `spinner` 색 = 글자 색. focus이면 `focus-ring` |

### 공통

| 항목       | 값                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| focus-ring | 아래 "라인 구조"                                                                                                                                                    |
| 모션       | 아래 "모션"                                                                                                                                                         |
| spinner    | Lucide `loader-circle`. 크기는 아이콘과 같음, 색은 글자 색(`currentColor`). 회전은 아래 "모션"                                                                      |
| 아이콘     | Lucide ([docs/icons.md](../../docs/icons.md)). 선 두께는 Lucide 기본(2), 크기만 `size.icon.*`로 바꾼다. Figma: 아이콘 컴포넌트 `icon/<lucide 이름>`을 instance swap |
| 커서       | 기본 `pointer`, disabled · aria-disabled · loading `not-allowed`                                                                                                    |

- 코드의 상태: hover `:hover`, pressed `:active`, focus `:focus-visible`(키보드로 들어왔을 때)과 `focusWithRing`으로 옮겼을 때, disabled `:disabled`, aria-disabled `[aria-disabled="true"]`, loading `[aria-busy="true"]`.
- pressed는 남색(#304F9F) 배경에 흰 글자다. danger는 위험 동작임을 계속 알 수 있게 진한 빨강을 쓴다. 라이트와 다크가 같은 색이다. 라인은 누르는 동안에도 남는다.
- disabled · aria-disabled · loading에는 hover · pressed 효과가 없다.
- loading도 코드에서 `aria-disabled`를 쓰지만 회색이 되지 않고 variant 색을 유지한다.
- aria-disabled 글자는 disabled보다 진하다(다크에서는 더 밝다). 포커스를 받아 읽는 버튼이라 대비 4.5:1을 지킨다.
- 색은 모두 단색이다. 그라데이션 · 광택 · 그림자 효과를 넣지 않는다. 라인의 `box-shadow`는 번짐 없이 띠를 칠하는 용도다.

### 라인 구조

hover와 focus는 같은 라인을 쓴다. 배경과 글자는 기본 그대로다. hover는 마우스를 쓰는 기기에만 적용한다. 터치 기기는 누른 뒤에도 hover가 남기 때문이다.

| 순서 (바깥 → 안쪽) | 두께 | 색                         | 토큰                                                   |
| ------------------ | ---- | -------------------------- | ------------------------------------------------------ |
| 바깥 띠            | 1px  | 흰색 (다크: 페이지 배경색) | `border-width.focus-outer` · `color.border.focus-gap`  |
| 선                 | 1px  | 남색 (다크: 흰색)          | `border-width.focus` · `color.border.focus`            |
| 안쪽 띠            | 2px  | 흰색 (다크: 페이지 배경색) | `border-width.focus-offset` · `color.border.focus-gap` |
| 버튼               | —    | —                          | —                                                      |

- 모두 4px이고 자리를 차지하지 않아 주변 요소가 밀리지 않는다.
- **라인이 잘리지 않으려면 버튼 둘레에 4px 여유가 필요하다.** `overflow: hidden` 영역의 padding과 버튼 사이 간격을 모두 최소 4px로 둔다([usage.md](usage.md#라인-여유-공간)).
- 띠는 페이지 배경과 같은 색이라 보통은 선만 보인다. 배경색이 달라 선이 묻히는 곳에서는 띠가 라인을 드러낸다.

## 다크 모드

상태 표의 토큰 이름은 그대로이고 값만 바뀐다. Button 코드에는 다크 전용 스타일이 없다. `data-theme="dark"`일 때만 켜진다([theming.md](../../docs/theming.md#다크-모드)).

| 용도                                                  | 라이트                        | 다크                 |
| ----------------------------------------------------- | ----------------------------- | -------------------- |
| 페이지 배경 · secondary 배경                          | 흰색                          | 짙은 남색 #0B1020    |
| primary 배경 / 글자                                   | 하늘색 #57BBEB / 남색 #051766 | 같음                 |
| danger 배경 / 글자                                    | 빨강 / 흰색                   | 같음                 |
| secondary · ghost 글자, secondary 테두리              | 남색                          | 밝은 회색 #F9FAFB    |
| 누르는 동안 배경 / 글자 (primary · secondary · ghost) | 남색 #304F9F / 흰색           | 같음                 |
| 누르는 동안 배경 / 글자 (danger)                      | 진한 빨강 #991B1B / 흰색      | 같음                 |
| 비활성 배경 (disabled · aria-disabled 같음)           | 회색 #E5E7EB                  | 짙은 회색 #1F2937    |
| disabled 글자                                         | #9CA3AF                       | 옅은 회색 #9CA3AF    |
| aria-disabled 글자                                    | #4B5563                       | 더 밝은 회색 #E5E7EB |
| 라인의 선 / 띠                                        | 남색 / 흰색                   | 흰색 / 페이지 배경색 |

- primary 글자는 흰색으로 쓰지 않는다. #57BBEB에 흰 글자는 2.16:1이다.
- 누르는 동안의 색은 두 모드가 같다. 라이트의 글자색 #051766을 배경으로 쓰면 다크 페이지에 묻혀서, 두 모드에서 모두 보이는 #304F9F를 쓴다.
- 라인은 라이트를 뒤집은 것이다. 카드 같은 면 위에서는 띠가 면보다 조금 어둡게 보인다.

## 모션

모든 컴포넌트의 원칙은 [common.md](../../docs/guidelines/common.md#모션)에 있다. 아래는 Button의 값이다.

| 순간                                           | 바뀌는 것               | 시간                | 속도 변화           | 동작 줄이기 설정 |
| ---------------------------------------------- | ----------------------- | ------------------- | ------------------- | ---------------- |
| 누를 때 (pressed 시작)                         | 배경 · 글자 · 테두리 색 | 0.2초               | `ease`              | 즉시             |
| 뗄 때 (pressed 끝)                             | 배경 · 글자 · 테두리 색 | 즉시                | —                   | 즉시             |
| 라인이 나타나고 사라질 때 (hover · focus)      | 선과 띠의 색            | 0.1초               | `ease`              | 즉시             |
| disabled · aria-disabled · loading으로 바뀔 때 | 배경 · 글자 · 테두리 색 | 즉시                | —                   | 즉시             |
| loading 동안                                   | `spinner` 회전          | 한 바퀴 0.8초, 반복 | `linear` (일정하게) | 한 바퀴 2.4초    |

- **누를 때:** 색이 부드럽게 채워진다. 0.2초보다 짧게 클릭하면 색이 다 채워지기 전에 돌아온다.
- **뗄 때:** 바로 돌아온다. 남색이 남아 있으면 버튼이 느리게 반응하는 것처럼 느껴진다.
- **라인:** 마우스와 키보드 위치를 알려 주므로 누르는 색보다 빠르게 나타난다.
- 색만 바뀐다. 크기 · 위치 · 두께는 움직이지 않아 주변 요소가 밀리지 않는다.
- 시간은 토큰이 아니다. Figma에 시간 변수가 없어 이 표와 코드(`Button.module.css`)에만 적는다. 값을 바꾸면 둘을 함께 고친다.

## 사용 토큰

| 용도                                       | 토큰                        | CSS 변수                                             | Figma 변수                   |
| ------------------------------------------ | --------------------------- | ---------------------------------------------------- | ---------------------------- |
| primary 배경 · 테두리                      | `color.primary`             | `--ds-color-primary`                                 | `color/primary`              |
| primary pressed                            | `color.primary-pressed`     | `--ds-color-primary-pressed`                         | `color/primary-pressed`      |
| primary 글자                               | `color.text.on-primary`     | `--ds-color-text-on-primary`                         | `color/text/on-primary`      |
| danger 배경 · 테두리                       | `color.danger`              | `--ds-color-danger`                                  | `color/danger`               |
| danger pressed                             | `color.danger-pressed`      | `--ds-color-danger-pressed`                          | `color/danger-pressed`       |
| danger 글자                                | `color.text.on-danger`      | `--ds-color-text-on-danger`                          | `color/text/on-danger`       |
| secondary 배경                             | `color.background.default`  | `--ds-color-background-default`                      | `color/background/default`   |
| secondary · ghost pressed 배경 · 테두리    | `color.background.pressed`  | `--ds-color-background-pressed`                      | `color/background/pressed`   |
| pressed 글자 (primary · secondary · ghost) | `color.text.on-pressed`     | `--ds-color-text-on-pressed`                         | `color/text/on-pressed`      |
| 비활성 배경 (primary · secondary · danger) | `color.background.disabled` | `--ds-color-background-disabled`                     | `color/background/disabled`  |
| secondary · ghost 글자                     | `color.text.default`        | `--ds-color-text-default`                            | `color/text/default`         |
| secondary 테두리                           | `color.border.strong`       | `--ds-color-border-strong`                           | `color/border/strong`        |
| 비활성 글자 (disabled)                     | `color.text.disabled`       | `--ds-color-text-disabled`                           | `color/text/disabled`        |
| 비활성 글자 (aria-disabled)                | `color.text.aria-disabled`  | `--ds-color-text-aria-disabled`                      | `color/text/aria-disabled`   |
| secondary 비활성 테두리                    | `color.border.disabled`     | `--ds-color-border-disabled`                         | `color/border/disabled`      |
| focus-ring 선 색                           | `color.border.focus`        | `--ds-color-border-focus`                            | `color/border/focus`         |
| focus-ring 선 두께                         | `border-width.focus`        | `--ds-border-width-focus`                            | `border-width/focus`         |
| focus-ring 띠 색                           | `color.border.focus-gap`    | `--ds-color-border-focus-gap`                        | `color/border/focus-gap`     |
| focus-ring 안쪽 띠 두께                    | `border-width.focus-offset` | `--ds-border-width-focus-offset`                     | `border-width/focus-offset`  |
| focus-ring 바깥 띠 두께                    | `border-width.focus-outer`  | `--ds-border-width-focus-outer`                      | `border-width/focus-outer`   |
| 테두리 두께                                | `border-width.default`      | `--ds-border-width-default`                          | `border-width/default`       |
| secondary 테두리 두께                      | `border-width.strong`       | `--ds-border-width-strong`                           | `border-width/strong`        |
| 모서리                                     | `radius.pill`               | `--ds-radius-pill`                                   | `radius/pill`                |
| 높이                                       | `size.control.{sm,md,lg}`   | `--ds-size-control-*`                                | `size/control/*`             |
| 아이콘 · 스피너 크기                       | `size.icon.{sm,md}`         | `--ds-size-icon-*`                                   | `size/icon/*`                |
| 좌우 여백                                  | `spacing.inset.{md,lg,xl}`  | `--ds-spacing-inset-*`                               | `spacing/inset/*`            |
| 아이콘 ↔ 글자 간격                         | `spacing.gap.{xs,sm}`       | `--ds-spacing-gap-*`                                 | `spacing/gap/*`              |
| 글자                                       | `font.label.{sm,md,lg}.*`   | `--ds-font-label-*-{size,weight,line-height,family}` | 텍스트 스타일 `font/label/*` |

- 명도 대비는 [a11y.md](a11y.md#색상-대비)에 있다.
