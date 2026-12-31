# 이름 규칙

토큰 이름은 원본(JSON), 코드(CSS), Figma에서 **같은 이름을 구분자만 바꿔** 씁니다.

## 토큰 이름

| 위치             | 형식                         | 예                             |
| ---------------- | ---------------------------- | ------------------------------ |
| 토큰 경로 (JSON) | 점(`.`)으로 구분             | `color.text.default`           |
| CSS 변수         | `--ds-` + 하이픈(`-`)        | `--ds-color-text-default`      |
| Figma 변수       | 슬래시(`/`)로 구분           | `color/text/default`           |
| Figma 코드 이름  | CSS 변수를 `var()`로 감싼 값 | `var(--ds-color-text-default)` |

- 접두사 `ds`(design-source)는 CSS 변수에만 붙입니다. 다른 CSS 변수와 겹치지 않게 하기 위해서입니다.
- 이름은 소문자와 하이픈만 씁니다. 여러 단어는 하이픈으로 잇습니다. 예: `primary-hover`, `on-primary`, `font-size`
- 숫자 단계도 이름의 일부입니다. 예: `color.sky.400` → `--ds-color-sky-400` → `color/sky/400`

## 토큰 층

| 층               | 위치                | 이름 예                              | 쓰는 곳                 |
| ---------------- | ------------------- | ------------------------------------ | ----------------------- |
| 원색 (primitive) | `tokens/primitive/` | `color.sky.400`, `spacing.4`         | 의미 토큰의 참조 대상만 |
| 의미 (semantic)  | `tokens/semantic/`  | `color.primary`, `color.text.subtle` | 컴포넌트, Figma 디자인  |

- 의미 토큰은 원색을 참조만 합니다. 예: `"color.primary": { "$value": "{color.sky.400}" }`
- 생성된 CSS에서도 참조가 유지됩니다. 예: `--ds-color-primary: var(--ds-color-sky-400);`

## 분류별 이름

| 분류        | 경로 형식                                         | 예                                         |
| ----------- | ------------------------------------------------- | ------------------------------------------ |
| 원색 색상   | `color.<색>.<단계 50~900>` (`midnight`은 600~900) | `color.gray.900`, `color.white`            |
| 의미 색상   | `color.<역할>[.<변형>]`                           | `color.text.default`, `color.border.focus` |
| 간격        | `spacing.<4px의 배수>`                            | `spacing.4` = 16px                         |
| 모서리      | `radius.<크기>`                                   | `radius.md`, `radius.full`                 |
| 폰트        | `font-family.<이름>`                              | `font-family.base`                         |
| 글자 크기   | `font-size.<크기>`                                | `font-size.md` = 16px                      |
| 글자 굵기   | `font-weight.<이름>`                              | `font-weight.medium` = 500                 |
| 줄 높이     | `line-height.<이름>`                              | `line-height.normal` = 1.5                 |
| 테두리 두께 | `border-width.<px 값>`                            | `border-width.1` = 1px                     |

의미 토큰 (원색을 참조):

| 분류        | 경로 형식                     | 예                                                                 |
| ----------- | ----------------------------- | ------------------------------------------------------------------ |
| 테두리 두께 | `border-width.<역할>`         | `border-width.default`, `border-width.focus`                       |
| 안쪽 여백   | `spacing.inset.<크기 xs~xl>`  | `spacing.inset.md` → `--ds-spacing-inset-md`                       |
| 요소 사이   | `spacing.gap.<크기 xs~xl>`    | `spacing.gap.sm`                                                   |
| 레이아웃    | `spacing.layout.<크기 sm~xl>` | `spacing.layout.lg` = 48px                                         |
| 크기        | `size.<대상>.<크기>`          | `size.control.md` = 40px, `size.icon.sm` = 16px                    |
| 모서리      | `radius.<역할>`               | `radius.control`, `radius.mark`, `radius.container`, `radius.pill` |
| 타이포 묶음 | `font.<용도>.<크기>.<속성>`   | `font.label.md.size` → `--ds-font-label-md-size`                   |

- 타이포 묶음의 용도는 `body` · `label` · `heading`, 크기는 `sm` · `md` · `lg`, 속성은 `size` · `weight` · `line-height` · `family`입니다.
- 타이포 묶음은 Figma에서 변수(`font/label/md/size`)와 텍스트 스타일(`font/label/md`)로 나옵니다.

## 테마 (라이트 · 다크)

- 테마마다 파일을 나누고 **토큰 이름은 같게** 둡니다: `semantic/color.light.json`, `semantic/color.dark.json`
- 테마와 상관없는 의미 토큰(간격 · 모서리 · 테두리 두께 · 타이포)은 모드 없는 파일에 둡니다: `semantic/spacing.json` 등
- 이름이 하나라도 다르면 `npm run tokens:check`가 실패합니다.
- CSS에서는 라이트가 `:root`, 다크가 `[data-theme='dark']`에 같은 변수 이름으로 들어갑니다. 다크는 이 속성을 붙였을 때만 켜지고, 기기 설정을 저절로 따르지 않습니다.
- Figma에서는 하나의 변수에 `Light` · `Dark` 모드 값으로 들어갑니다.
