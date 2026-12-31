# @noah-eunsoo/tokens

## 1.2.0

### Minor Changes

- b63e05b: Checkbox: 켜고 끄는 선택을 추가했습니다. 일부 선택(`indeterminate`)과 오류 · 비활성 상태가 있습니다. 토큰에 작은 표시의 모서리 `--ds-radius-mark`(4px)를 추가했습니다.
- 022e9a4: Dialog: 화면 위에 띄워 먼저 답하게 하는 창을 추가했습니다. HTML `<dialog>`를 쓰고, 여닫는 상태는 서비스가 `open`과 `onClose`로 정합니다. 토큰에 `--ds-size-dialog-sm`(400px) · `--ds-size-dialog-md`(560px) · `--ds-color-background-backdrop`을 추가했습니다.
- b5fec6a: Tooltip: 마우스를 올리거나 키보드로 포커스하면 나오는 짧은 설명을 추가했습니다. IconButton을 감싸서 씁니다. 토큰에 `--ds-size-tooltip-max`(240px)를 추가했습니다.
- 9336dc3: 공통: 코드로 포커스를 옮길 때 라인을 보일지 정하는 `focusWithRing`과, 컴포넌트가 아닌 요소에도 같은 포커스 라인을 쓰는 `focus.css`(선택)를 추가했습니다.

  Button · IconButton: hover 라인을 마우스를 쓰는 기기에만 보이고, `focusWithRing`이 붙이는 속성을 따릅니다. 모양은 같습니다.

## 1.1.1

### Patch Changes

- 8d7fbef: 테마 템플릿(`theme.example.css`)의 안내를 `@noah-eunsoo/react-ui` 기준으로 바꿨습니다. 변수 이름과 값은 바뀌지 않았습니다.

## 1.1.0

### Minor Changes

- 96fb436: 기본 색과 Button 모양을 바꿨습니다.

  - 새 원색 `sky`, `navy`(50~900)를 추가했습니다. primary 배경은 하늘색, 글자와 포커스는 남색입니다. `--ds-color-text-default`도 남색이 되어 이 토큰을 쓰는 다른 글자도 함께 바뀝니다.
  - `--ds-color-blue-*`는 남아 있지만 의미 토큰이 더는 참조하지 않습니다. `theme.css`에서 `blue`를 바꿔 브랜드를 입혔다면 `sky`와 `navy`를 바꾸세요. `--ds-color-primary`만 어두운 색으로 바꿨다면 `--ds-color-text-on-primary`도 확인하세요.
  - Button이 알약 모양이 됐습니다. 모서리는 `--ds-radius-control`이 아니라 `--ds-radius-pill`을 따릅니다.
  - 마우스를 올리거나 키보드로 포커스하면 Button **바깥 4px**에 라인이 나옵니다. `overflow: hidden` 영역에서는 padding을 4px 이상 두세요. hover에 배경색이 바뀌지 않아 `--ds-color-primary-hover`, `--ds-color-danger-hover`, `--ds-color-background-hover`는 Button이 쓰지 않습니다.
  - 누르는 동안 primary · secondary · ghost는 남색(#304F9F) 배경에 흰 글자입니다(새 토큰 `--ds-color-text-on-pressed`). danger는 진한 빨강 그대로입니다.
  - 누르면 색이 0.2초 동안 바뀌고, 떼면 바로 돌아옵니다. 라인은 0.1초로 바뀝니다. 동작 줄이기 설정에서는 즉시 바뀝니다.
  - 비활성이 회색이 됐습니다. `aria-disabled`는 `disabled`보다 글자가 진하고 포커스를 받습니다.
  - `aria-disabled`와 `loading`일 때 클릭이 **부모 요소로도 전달되지 않습니다.**
  - 선택 prop `onDisabledClick`을 추가했습니다. `aria-disabled` 버튼을 눌렀을 때 이유를 안내할 수 있습니다.
  - Button 글자가 보통 굵기(400)가 됐습니다. `--ds-font-label-*-weight` 값이 500에서 400으로 바뀌어 이 토큰을 쓰는 다른 글자도 함께 바뀝니다.
  - `secondary` 테두리가 글자와 같은 남색 2px이 됐습니다. 버튼 크기는 그대로입니다.
  - 새 토큰: `--ds-color-border-focus-gap`, `--ds-color-border-disabled`, `--ds-color-text-aria-disabled`, `--ds-border-width-strong`, `--ds-border-width-focus-outer`. `--ds-border-width-focus`는 2px에서 1px이 됐습니다.
  - 영문 `g`, `y`의 아래쪽이 잘리던 문제를 고쳤습니다.
  - Figma `state`에 `aria-disabled`를 추가했습니다(Button 84개).

- 96fb436: 다크 모드를 추가했습니다.

  - `<html data-theme="dark">`처럼 속성을 붙였을 때만 켜집니다. 붙이지 않은 서비스는 바뀌는 것이 없습니다. 기기 설정을 따르는 방법은 design-source 저장소의 `docs/theming.md`에 있습니다.
  - 색 토큰 26개에 다크 값이 생겼습니다. 이름은 라이트와 같습니다.
  - 새 원색 `--ds-color-midnight-600`~`900`(다크의 배경과 면)을 추가했습니다.
  - `theme.css`에서 의미 토큰(`--ds-color-primary` 등)을 바꿨다면 그 값이 다크에서도 쓰입니다. 다크를 켜기 전에 `[data-theme='dark']`에 다크 값을 적으세요.
  - `tokens.json`의 색 토큰에 `dark` 값이 추가됐습니다.
  - 다크의 Button은 primary와 danger, 누르는 동안의 색이 라이트와 같습니다.

## 1.0.0

### Major Changes

- 87b291b: 첫 배포. CSS 변수(`tokens.css`), 기본 폰트(`fonts.css`), 테마 템플릿(`theme.example.css`), 토큰 목록(`tokens.json`)을 담았습니다.
