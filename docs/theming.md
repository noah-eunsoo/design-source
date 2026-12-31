# 테마 (서비스 색 입히기)

design-source는 "테마를 입힐 수 있는 원본"입니다. 서비스는 **CSS 변수를 덮어써서** 자기 브랜드를 입히고, 컴포넌트 코드는 고치지 않습니다.

## 설치와 불러오는 순서

```bash
npm install @noah-eunsoo/react-ui
cp node_modules/@noah-eunsoo/react-ui/dist/theme.example.css src/theme.css   # 처음 한 번
```

```ts
// 앱 진입점 (예: src/main.tsx, Next.js는 app/layout.tsx)
import '@noah-eunsoo/react-ui/fonts.css';
import '@noah-eunsoo/react-ui/tokens.css';
import '@noah-eunsoo/react-ui/focus.css'; // 선택: 링크 · 버튼에도 같은 포커스 라인
import './theme.css'; // 반드시 마지막
```

| 파일                | 어디에 있나                  | 역할                                 | 서비스가 고치나  |
| ------------------- | ---------------------------- | ------------------------------------ | ---------------- |
| `fonts.css`         | 패키지                       | 기본 폰트(Noto Sans KR) 웹폰트       | 아니오 (빼도 됨) |
| `tokens.css`        | 패키지                       | design-source 기본값 (모든 CSS 변수) | **아니오**       |
| `focus.css`         | 패키지                       | 컴포넌트가 아닌 요소의 포커스 라인   | 아니오 (빼도 됨) |
| `theme.example.css` | 패키지                       | 테마 템플릿. 불러오지 않음           | 아니오           |
| `theme.css`         | **서비스** (템플릿을 복사함) | 서비스 테마. 변수를 덮어쓴다         | **예**           |

- `theme.css`와 `tokens.css`는 둘 다 `:root`에 변수를 정의합니다. 같은 우선순위이므로 **나중에 불러온 `theme.css`가 이깁니다.**
- 비공개 패키지라서 처음 한 번 토큰 준비가 필요합니다: [시작하기](getting-started.md)

### `theme.css` 복사를 잊었을 때

진입점에서 `theme.css`를 불러오는데 파일이 없으면 개발 서버와 빌드가 모두 멈춥니다(Vite 8에서 확인).

```
# npm run dev (브라우저 오류 화면과 터미널)
[vite] Pre-transform error: Failed to resolve import "./theme.css" from "src/main.tsx". Does the file exist?

# npm run build
[UNRESOLVED_IMPORT] Could not resolve './theme.css' in src/main.tsx
```

**이 오류가 나면 위의 `cp` 명령으로 템플릿을 복사하세요.**

## 업데이트 (design-source가 토큰을 바꿨을 때)

```bash
npm update @noah-eunsoo/react-ui
```

- `theme.css`는 서비스의 파일이라 바뀌지 않습니다.
- 템플릿에 새 변수가 생겼는지 보려면 비교하고, 필요한 줄만 옮깁니다.

  ```bash
  diff node_modules/@noah-eunsoo/react-ui/dist/theme.example.css src/theme.css
  ```

- 토큰 이름은 약속입니다. 이름을 바꾸거나 지우면 major 버전이 오르고, `npm update`로는 올라가지 않습니다. 패키지의 `CHANGELOG.md`를 보고 직접 올립니다.

## 테마 API (덮어쓸 수 있는 변수)

모든 변수는 `--ds-` 접두사를 씁니다. 이름 규칙은 [naming.md](naming.md)를 따릅니다.

### 의미 토큰 — 컴포넌트가 직접 쓰는 변수

#### 색상

참조는 `var(--ds-color-<이름>)`을 줄여 적었습니다. 예: `sky-400` → `var(--ds-color-sky-400)`

| 변수                             | 라이트 (참조)  | 다크 (참조)    | 용도                                                         |
| -------------------------------- | -------------- | -------------- | ------------------------------------------------------------ |
| `--ds-color-primary`             | `sky-400`      | `sky-400`      | 주요 동작 배경 (밝은 색이라 흰 배경 위 글자색으로 쓰지 않음) |
| `--ds-color-primary-hover`       | `sky-500`      | `sky-500`      | primary 위에 마우스 (지금 쓰는 컴포넌트 없음)                |
| `--ds-color-primary-pressed`     | `navy-600`     | `navy-600`     | primary를 누르는 동안                                        |
| `--ds-color-danger`              | `red-600`      | `red-600`      | 위험 동작(삭제 등) 버튼 배경                                 |
| `--ds-color-danger-hover`        | `red-700`      | `red-700`      | danger 위에 마우스 (지금 쓰는 컴포넌트 없음)                 |
| `--ds-color-danger-pressed`      | `red-800`      | `red-800`      | danger를 누르는 동안                                         |
| `--ds-color-text-default`        | `navy-900`     | `gray-50`      | 기본 글자                                                    |
| `--ds-color-text-subtle`         | `gray-600`     | `gray-300`     | 보조 글자                                                    |
| `--ds-color-text-disabled`       | `gray-400`     | `gray-400`     | 비활성(disabled) 글자                                        |
| `--ds-color-text-aria-disabled`  | `gray-600`     | `gray-200`     | 포커스를 받는 비활성(aria-disabled) 글자                     |
| `--ds-color-text-on-primary`     | `navy-900`     | `navy-900`     | primary 위 글자                                              |
| `--ds-color-text-on-pressed`     | `white`        | `white`        | 누르는 동안의 글자                                           |
| `--ds-color-text-on-danger`      | `white`        | `white`        | danger 위 글자                                               |
| `--ds-color-background-default`  | `white`        | `midnight-900` | 기본 배경                                                    |
| `--ds-color-background-subtle`   | `gray-50`      | `midnight-800` | 구분되는 배경                                                |
| `--ds-color-background-hover`    | `sky-100`      | `midnight-700` | 중립 요소 위에 마우스 (지금 쓰는 컴포넌트 없음)              |
| `--ds-color-background-pressed`  | `navy-600`     | `navy-600`     | 중립 버튼을 누르는 동안                                      |
| `--ds-color-background-disabled` | `gray-200`     | `gray-800`     | 비활성 컨트롤 배경                                           |
| `--ds-color-background-backdrop` | `midnight-900` | `midnight-900` | Dialog 뒤를 덮는 막(반투명)                                  |
| `--ds-color-border-default`      | `navy-100`     | `midnight-600` | 장식용 구분선                                                |
| `--ds-color-border-strong`       | `navy-900`     | `gray-50`      | secondary 버튼, 입력창 등 꼭 보여야 하는 테두리              |
| `--ds-color-border-disabled`     | `gray-300`     | `gray-700`     | 비활성 컨트롤 테두리                                         |
| `--ds-color-border-focus`        | `navy-900`     | `white`        | 포커스 표시의 선                                             |
| `--ds-color-border-focus-gap`    | `white`        | `midnight-900` | 포커스 선 안팎의 띠                                          |
| `--ds-color-status-danger`       | `red-600`      | `red-400`      | 오류                                                         |
| `--ds-color-status-success`      | `green-700`    | `green-400`    | 성공                                                         |
| `--ds-color-status-warning`      | `yellow-700`   | `yellow-400`   | 경고                                                         |

#### 테두리 두께

| 변수                             | 기본값 (참조)                  | 용도                          |
| -------------------------------- | ------------------------------ | ----------------------------- |
| `--ds-border-width-default`      | `var(--ds-border-width-1)` 1px | 입력창 · 카드 · 구분선 테두리 |
| `--ds-border-width-strong`       | `var(--ds-border-width-2)` 2px | secondary 버튼 테두리         |
| `--ds-border-width-focus`        | `var(--ds-border-width-1)` 1px | 포커스 선                     |
| `--ds-border-width-focus-offset` | `var(--ds-border-width-2)` 2px | 포커스 선 안쪽 띠             |
| `--ds-border-width-focus-outer`  | `var(--ds-border-width-1)` 1px | 포커스 선 바깥쪽 띠           |

#### 간격

| 변수                     | 기본값 (참조)               | 용도                       |
| ------------------------ | --------------------------- | -------------------------- |
| `--ds-spacing-inset-xs`  | `var(--ds-spacing-1)` 4px   | 안쪽 여백: 작은 배지       |
| `--ds-spacing-inset-sm`  | `var(--ds-spacing-2)` 8px   | 안쪽 여백: 작은 버튼       |
| `--ds-spacing-inset-md`  | `var(--ds-spacing-3)` 12px  | 안쪽 여백: 버튼 · 입력창   |
| `--ds-spacing-inset-lg`  | `var(--ds-spacing-4)` 16px  | 안쪽 여백: 큰 버튼 · 카드  |
| `--ds-spacing-inset-xl`  | `var(--ds-spacing-6)` 24px  | 안쪽 여백: 패널 · 대화상자 |
| `--ds-spacing-gap-xs`    | `var(--ds-spacing-1)` 4px   | 아이콘과 글자 사이         |
| `--ds-spacing-gap-sm`    | `var(--ds-spacing-2)` 8px   | 버튼 묶음                  |
| `--ds-spacing-gap-md`    | `var(--ds-spacing-3)` 12px  | 폼 항목 사이               |
| `--ds-spacing-gap-lg`    | `var(--ds-spacing-4)` 16px  | 카드 사이                  |
| `--ds-spacing-gap-xl`    | `var(--ds-spacing-6)` 24px  | 구역 안의 묶음 사이        |
| `--ds-spacing-layout-sm` | `var(--ds-spacing-8)` 32px  | 레이아웃: 구역 사이        |
| `--ds-spacing-layout-md` | `var(--ds-spacing-10)` 40px | 레이아웃: 큰 구역 사이     |
| `--ds-spacing-layout-lg` | `var(--ds-spacing-12)` 48px | 레이아웃: 페이지 여백      |
| `--ds-spacing-layout-xl` | `var(--ds-spacing-16)` 64px | 레이아웃: 큰 페이지 여백   |

#### 크기

| 변수                    | 기본값 (참조)                 | 용도                     |
| ----------------------- | ----------------------------- | ------------------------ |
| `--ds-size-control-sm`  | `var(--ds-spacing-8)` 32px    | 컨트롤 높이: 작게        |
| `--ds-size-control-md`  | `var(--ds-spacing-10)` 40px   | 컨트롤 높이: 기본        |
| `--ds-size-control-lg`  | `var(--ds-spacing-12)` 48px   | 컨트롤 높이: 크게        |
| `--ds-size-icon-sm`     | `var(--ds-spacing-4)` 16px    | 아이콘 · 스피너          |
| `--ds-size-icon-md`     | `var(--ds-spacing-5)` 20px    | 아이콘 · 스피너          |
| `--ds-size-icon-lg`     | `var(--ds-spacing-6)` 24px    | 아이콘 · 스피너          |
| `--ds-size-dialog-sm`   | `var(--ds-spacing-100)` 400px | Dialog 최대 너비: 확인용 |
| `--ds-size-dialog-md`   | `var(--ds-spacing-140)` 560px | Dialog 최대 너비: 입력용 |
| `--ds-size-tooltip-max` | `var(--ds-spacing-60)` 240px  | Tooltip 최대 너비        |

#### 모서리

| 변수                    | 기본값 (참조)                  | 용도                   |
| ----------------------- | ------------------------------ | ---------------------- |
| `--ds-radius-control`   | `var(--ds-radius-md)` 8px      | 입력창 등 컨트롤       |
| `--ds-radius-mark`      | `var(--ds-radius-sm)` 4px      | 체크박스처럼 작은 표시 |
| `--ds-radius-container` | `var(--ds-radius-lg)` 12px     | 카드, 패널             |
| `--ds-radius-pill`      | `var(--ds-radius-full)` 9999px | 버튼, 배지 (알약 모양) |

#### 타이포 묶음

묶음마다 변수 4개가 있습니다: `--ds-font-<용도>-<크기>-{size,weight,line-height,family}`. 예: `--ds-font-label-md-size`. Figma에서는 같은 이름의 텍스트 스타일(`font/label/md`)입니다.

| 묶음              | size               | weight      | line-height | family | 용도                       |
| ----------------- | ------------------ | ----------- | ----------- | ------ | -------------------------- |
| `font-body-sm`    | font-size-sm 14px  | regular 400 | normal 1.5  | base   | 본문 (작게)                |
| `font-body-md`    | font-size-md 16px  | regular 400 | normal 1.5  | base   | 본문                       |
| `font-body-lg`    | font-size-lg 18px  | regular 400 | normal 1.5  | base   | 본문 (크게)                |
| `font-label-sm`   | font-size-xs 12px  | regular 400 | tight 1.25  | base   | 컨트롤 글자: 작은 버튼     |
| `font-label-md`   | font-size-sm 14px  | regular 400 | tight 1.25  | base   | 컨트롤 글자: 버튼 · 입력창 |
| `font-label-lg`   | font-size-md 16px  | regular 400 | tight 1.25  | base   | 컨트롤 글자: 큰 버튼       |
| `font-heading-sm` | font-size-xl 20px  | bold 700    | tight 1.25  | base   | 제목 (작게)                |
| `font-heading-md` | font-size-2xl 24px | bold 700    | tight 1.25  | base   | 제목                       |
| `font-heading-lg` | font-size-4xl 32px | bold 700    | tight 1.25  | base   | 큰 제목                    |

- 표의 값은 원색 토큰 참조입니다. 예: `--ds-font-label-md-size: var(--ds-font-size-sm)`.
- 폰트를 한 번에 바꾸려면 원색 `--ds-font-family-base`를 덮어씁니다(모든 묶음이 따라 바뀝니다). 특정 용도만 다른 폰트를 쓰려면 그 묶음의 `-family`만 덮어씁니다. 예: 제목만 다른 폰트 → `--ds-font-heading-{sm,md,lg}-family`.

### 원색 토큰 — 의미 토큰이 참조하는 팔레트

| 변수                                                        | 내용                        |
| ----------------------------------------------------------- | --------------------------- |
| `--ds-color-white`                                          | 흰색                        |
| `--ds-color-{gray,sky,navy,blue,red,green,yellow}-{50~900}` | 색 7종 × 10단계             |
| `--ds-color-midnight-{600,700,800,900}`                     | 다크 모드의 배경과 면       |
| `--ds-border-width-{0,1,2}`                                 | 테두리 두께 (px 값)         |
| `--ds-spacing-{0,1,2,3,4,5,6,8,10,12,16}`                   | 간격 (4px × n)              |
| `--ds-radius-{none,sm,md,lg,full}`                          | 모서리                      |
| `--ds-font-family-base`                                     | 기본 폰트                   |
| `--ds-font-size-{xs,sm,md,lg,xl,2xl,3xl,4xl}`               | 글자 크기                   |
| `--ds-font-weight-{regular,medium,bold}`                    | 글자 굵기 (400 · 500 · 700) |
| `--ds-line-height-{tight,normal,relaxed}`                   | 줄 높이                     |

## 방법 A. 의미 토큰만 조정 (일부 조정)

몇 가지 색만 바꿀 때 씁니다. 바꾼 변수만 영향을 받습니다.

```css
/* src/theme.css */
:root {
  --ds-color-primary: #0f766e;
  --ds-color-primary-hover: #115e59;
  --ds-color-primary-pressed: #134e4a;
  --ds-color-text-on-primary: var(--ds-color-white); /* 어두운 배경이면 글자를 밝게 */
}
```

- 값은 직접 넣어도 되고, 원색 변수를 참조해도 됩니다(`var(--ds-color-green-700)`).
- `--ds-color-primary`를 바꿨다면 `--ds-color-primary-hover`, `--ds-color-primary-pressed`, `--ds-color-text-on-primary`, `--ds-color-border-focus`도 함께 확인합니다. `--ds-color-danger`도 마찬가지로 `-hover`, `-pressed`를 함께 봅니다.

## 방법 B. 원색 팔레트 교체 (브랜드 색 전체 교체)

의미 토큰은 원색을 참조하므로, **원색 단계를 바꾸면 그 색을 쓰는 의미 토큰이 모두 함께 바뀝니다.** 지금 브랜드 색은 두 가지입니다. 배경은 `sky`, 글자와 포커스는 `navy`를 참조하므로 두 색의 단계를 함께 교체합니다.

```css
:root {
  --ds-color-sky-50: #f0fdfa;
  /* … 100 ~ 300 … */
  --ds-color-sky-400: #2dd4bf; /* primary */
  --ds-color-sky-500: #14b8a6; /* primary-hover */
  --ds-color-navy-600: #34645f; /* 누르는 동안의 배경 */
  /* … 700 ~ 900 … */
  --ds-color-navy-900: #042f2e; /* 글자, primary 위 글자, 포커스 */
}
```

- `blue`는 이제 의미 토큰이 참조하지 않습니다. 이름을 지우면 서비스가 깨지므로 남겨 두었지만, 바꿔도 컴포넌트 색은 그대로입니다.
- 50~900 **10단계를 모두** 바꾸는 것을 권장합니다. 일부만 바꾸면 단계 사이 명암 차이가 어긋날 수 있습니다.
- 현재 의미 토큰이 참조하는 원색: primary · primary-hover · background.hover → sky, primary-pressed · background.pressed · 기본 글자 · primary 위 글자 · 테두리 · border.focus → navy, 보조 글자 · background.subtle · 비활성 → gray (라이트 기준. 다크는 위 표를 봅니다), danger · danger-hover · danger-pressed · status.danger → red, success → green, warning → yellow

## 방법 C. 특정 컴포넌트만 바꾸기 (data 속성)

모든 컴포넌트가 아니라 버튼만, 또는 보조 버튼만 바꿀 때 씁니다. **서비스는 클래스 대신 data 속성으로 스타일을 맞춥니다.** 컴포넌트 안의 클래스 이름은 업데이트하면 바뀔 수 있지만, data 속성은 바꾸지 않기로 한 약속입니다(바꾸면 major 버전).

| 속성            | 뜻            | Button의 값                                  |
| --------------- | ------------- | -------------------------------------------- |
| `data-ds`       | 컴포넌트 이름 | `button`                                     |
| `data-variant`  | 종류          | `primary` · `secondary` · `ghost` · `danger` |
| `data-size`     | 크기          | `sm` · `md` · `lg`                           |
| `data-ds-state` | 상태          | `default` · `disabled` · `loading`           |

```css
/* src/theme.css */

/* 1. 권장: 그 컴포넌트 안에서만 토큰을 바꾼다 (버튼 모서리를 덜 둥글게) */
[data-ds='button'] {
  --ds-radius-pill: var(--ds-radius-md);
}

/* 2. 토큰이 없는 모양은 속성으로 고른다 (보조 버튼만 점선 테두리) */
[data-ds='button'][data-variant='secondary'] {
  border-style: dashed;
}

/* 3. 상태로 고른다 (처리 중일 때 흐리게) */
[data-ds='button'][data-ds-state='loading'] {
  opacity: 0.6;
}
```

- Button 모양은 `--ds-radius-pill`을 따릅니다. `--ds-radius-control`을 바꿔도 Button은 그대로입니다. `:root`에서 `--ds-radius-pill`을 바꾸면 배지처럼 이 토큰을 쓰는 다른 요소도 함께 바뀝니다.

하지 말아야 할 것:

```css
/* 클래스 이름에 기대지 않는다. 빌드할 때마다 바뀔 수 있다 */
[class*='_root_'] {
  border-radius: 9999px;
}

/* 색을 직접 덮지 않는다. 눌러도 색이 바뀌지 않는다 */
[data-ds='button'] {
  background: var(--ds-color-danger);
}
```

- 색을 바꿀 때는 `--ds-color-primary`와 함께 `-pressed`도 같은 범위에서 바꿉니다. hover는 포커스와 같은 표시(`--ds-color-border-focus`, `--ds-color-border-focus-gap`)를 씁니다.
- hover · 누름 · 포커스 · aria-disabled는 `data-ds-state`에 없습니다. CSS의 `:hover` · `:active` · `:focus-visible` · `[aria-disabled='true']`로 고릅니다. `loading`도 `aria-disabled`를 쓰므로 `:not([aria-busy='true'])`를 붙여 구분합니다.
- IconButton은 `data-ds`가 `icon-button`이라 `[data-ds='button']` 규칙이 적용되지 않습니다. 둘을 함께 바꾸려면 `:is([data-ds='button'], [data-ds='icon-button'])`로 고릅니다.
- `className`은 바깥 여백처럼 **놓는 자리**를 정할 때 씁니다.
- 개별 설치로 복사해 만든 컴포넌트는 `data-ds-local`을 쓰므로 위 규칙이 적용되지 않습니다. `[data-ds-local='toggle-button']`처럼 따로 고릅니다.

## 다크 모드

`data-theme="dark"`를 붙인 요소와 그 안이 어두워집니다. **붙이지 않으면 항상 라이트입니다.** 사용자의 기기가 다크여도 저절로 바뀌지 않으므로, 다크를 준비한 서비스만 켭니다.

### 켜기

```html
<html data-theme="dark"></html>
```

```css
/* 페이지 배경과 글자색은 서비스가 지정합니다 */
body {
  background: var(--ds-color-background-default);
  color: var(--ds-color-text-default);
}
```

- 끌 때는 속성을 지우거나 `light`로 바꿉니다.
- 화면 일부만 어둡게 하려면 그 요소에 `data-theme="dark"`를 붙이고 배경과 글자색도 그 요소에 지정합니다. 다크 안에서 일부만 다시 라이트로 되돌리는 것은 지원하지 않습니다.
- 카드처럼 페이지 위에 올라가는 면은 `--ds-color-background-subtle`을 씁니다.
- 스크롤바와 브라우저 기본 입력창도 함께 어두워집니다(`color-scheme: dark`).

### 기기 설정을 따르기 (선택)

기기 설정을 따르려면 서비스가 아래 코드를 넣습니다. 화면이 밝게 깜빡이지 않도록 `<head>`에서 CSS보다 먼저 실행합니다.

```html
<script>
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    document.documentElement.dataset.theme = dark.matches ? 'dark' : 'light';
  };
  apply();
  dark.addEventListener('change', apply); // 쓰는 중에 기기 설정이 바뀔 때
</script>
```

사용자가 직접 고르는 버튼도 있다면, 고른 값을 저장해 두고 그 값이 있을 때는 기기 설정보다 먼저 씁니다.

### 서비스 색을 입혔다면

- **방법 A(의미 토큰)로 바꾼 색은 다크에서도 그대로 쓰입니다.** `theme.css`가 나중에 불러와져 이기기 때문입니다. 다크 값을 `:root` 아래에 따로 적습니다.

  ```css
  /* src/theme.css */
  :root {
    --ds-color-primary: #0f766e;
    --ds-color-text-on-primary: var(--ds-color-white);
  }
  [data-theme='dark'] {
    --ds-color-primary: #2dd4bf;
    --ds-color-text-on-primary: #042f2e;
  }
  ```

- **누르는 동안의 색은 두 모드에서 모두 보이는지 확인합니다.** 기본값은 두 모드가 같습니다(#304F9F에 흰 글자). `--ds-color-primary-pressed`를 아주 어두운 색으로 바꾸면 다크 페이지에 묻힐 수 있습니다. 이때는 `[data-theme='dark']`에 조금 더 밝은 색을 적으세요.

- **방법 B(원색 교체)로 바꾼 색은 두 모드에 함께 적용됩니다.** 다크의 배경과 면은 `midnight` 600~900을 참조합니다. 브랜드에 맞추려면 이 단계도 바꿉니다.

## 바꾼 뒤 확인할 것

- **명도 대비 (WCAG AA):** 글자 4.5:1, UI 요소(테두리 · 포커스 표시) 3:1. 특히 `text-on-primary` ↔ `primary`, `text-on-pressed` ↔ `primary-pressed` · `background-pressed`, `border-focus` ↔ `border-focus-gap` 조합을 확인합니다.
- **상태 색 구분:** primary를 바꿀 때 danger · success · warning과 너무 비슷해지지 않는지 확인합니다.
- **다크 모드:** 라이트에서 색을 바꿨다면 다크에서도 확인합니다. 위 "다크 모드"를 참고하세요.
