---
component: icon-button
doc: design
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=88-351' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# IconButton — 디자인 가이드

> 작업 순서 1단계(명세). 이 문서와 props.json으로 코드와 Figma 컴포넌트를 만든다.
>
> 색과 라인은 [Button 디자인 가이드](../button/design.md#상태-표)의 표를 그대로 쓴다. 표를 여기에 다시 적지 않는다.

## 구조 (Anatomy)

```
┌─ root ─────┐
│    icon    │   ← 가운데 (loading일 때는 spinner)
└────────────┘
 focus-ring (hover · focus일 때 root 바깥 4px)
```

| 부분         | 설명                                                                    | 필수                     |
| ------------ | ----------------------------------------------------------------------- | ------------------------ |
| `root`       | 버튼 전체. 배경 · 테두리 · 크기. 코드 `<button>`, Figma 컴포넌트 최상위 | 예                       |
| `icon`       | 아이콘 하나 (`icon` slot)                                               | 예                       |
| `spinner`    | 처리 중 표시. `icon`과 같은 자리와 크기. Lucide `loader-circle`         | `loading`일 때만         |
| `focus-ring` | [Button의 라인 구조](../button/design.md#라인-구조)와 같다. 바깥 4px    | `hover` · `focus`일 때만 |

## 크기별 치수

| 항목                      | `sm`                     | `md`                     | `lg`                     |
| ------------------------- | ------------------------ | ------------------------ | ------------------------ |
| 너비와 높이               | `size.control.sm` 32     | `size.control.md` 40     | `size.control.lg` 48     |
| 아이콘 · 스피너 크기      | `size.icon.sm` 16        | `size.icon.sm` 16        | `size.icon.md` 20        |
| 모서리                    | `radius.pill` 9999       | `radius.pill` 9999       | `radius.pill` 9999       |
| 테두리 두께               | `border-width.default` 1 | `border-width.default` 1 | `border-width.default` 1 |
| 테두리 두께 (`secondary`) | `border-width.strong` 2  | `border-width.strong` 2  | `border-width.strong` 2  |

- 높이와 아이콘 크기는 같은 `size`의 Button과 같아서, 한 줄에 놓으면 높이가 맞는다.
- 안쪽 여백은 없다. 너비와 높이가 고정이고 아이콘은 가운데에 있다.

## 색과 상태

[Button의 상태 표](../button/design.md#상태-표)에서 "글자" 색이 아이콘과 스피너의 색이다. 배경, 테두리, 라인, 비활성, 다크 모드의 색도 모두 같다.

- 아이콘 색은 `currentColor`로 따라간다. 아이콘에 색을 직접 넣지 않는다.
- 상태를 나타내려고 아이콘을 채울 때는 선과 같은 색(`currentColor`)으로 채운다(예: 고정된 메모의 채워진 핀). 색만 바꿔서 상태를 나타내지 않는다.

## Figma 속성

| Figma 속성                   | 종류          | props.json           |
| ---------------------------- | ------------- | -------------------- |
| `variant` · `size` · `state` | Variant       | 같은 이름의 enum     |
| `icon`                       | Instance swap | `icon` (기본 `plus`) |

- 이름(`label`)은 화면에 보이지 않아 Figma 속성이 없다. 디자이너는 화면 설명에 이름을 적어 개발자에게 알린다.

## 모션

[Button의 모션](../button/design.md#모션)과 같다. 누를 때 0.2초, 뗄 때 즉시, 라인 0.1초이고, 동작 줄이기 설정에서는 즉시 바뀐다.

## 사용 토큰

색과 라인은 [Button의 사용 토큰](../button/design.md#사용-토큰)과 같다. 글자와 여백 토큰은 쓰지 않는다.

| 용도                 | 토큰                      | CSS 변수              | Figma 변수       |
| -------------------- | ------------------------- | --------------------- | ---------------- |
| 너비와 높이          | `size.control.{sm,md,lg}` | `--ds-size-control-*` | `size/control/*` |
| 아이콘 · 스피너 크기 | `size.icon.{sm,md}`       | `--ds-size-icon-*`    | `size/icon/*`    |
| 모서리               | `radius.pill`             | `--ds-radius-pill`    | `radius/pill`    |
