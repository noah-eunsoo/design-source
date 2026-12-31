---
'@noah-eunsoo/tokens': minor
'@noah-eunsoo/react-button': minor
---

다크 모드를 추가했습니다.

- `<html data-theme="dark">`처럼 속성을 붙였을 때만 켜집니다. 붙이지 않은 서비스는 바뀌는 것이 없습니다. 기기 설정을 따르는 방법은 design-source 저장소의 `docs/theming.md`에 있습니다.
- 색 토큰 26개에 다크 값이 생겼습니다. 이름은 라이트와 같습니다.
- 새 원색 `--ds-color-midnight-600`~`900`(다크의 배경과 면)을 추가했습니다.
- `theme.css`에서 의미 토큰(`--ds-color-primary` 등)을 바꿨다면 그 값이 다크에서도 쓰입니다. 다크를 켜기 전에 `[data-theme='dark']`에 다크 값을 적으세요.
- `tokens.json`의 색 토큰에 `dark` 값이 추가됐습니다.
- 다크의 Button은 primary와 danger, 누르는 동안의 색이 라이트와 같습니다.
