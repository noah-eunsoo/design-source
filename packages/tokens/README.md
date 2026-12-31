# @noah-eunsoo/tokens

design-source의 디자인 토큰입니다. 프레임워크와 상관없이 씁니다.

**React 서비스는 이 패키지를 직접 설치하지 않습니다.** `@noah-eunsoo/react-ui`를 설치하면 함께 들어오고, `@noah-eunsoo/react-ui/tokens.css`로 불러옵니다. 아래는 React를 쓰지 않을 때의 방법입니다.

```bash
npm install @noah-eunsoo/tokens
cp node_modules/@noah-eunsoo/tokens/dist/theme.example.css src/theme.css   # 처음 한 번
```

```ts
import '@noah-eunsoo/tokens/fonts.css'; // 기본 폰트 (Noto Sans KR)
import '@noah-eunsoo/tokens/tokens.css'; // CSS 변수 --ds-*
import '@noah-eunsoo/tokens/focus.css'; // 선택: 링크 · 버튼의 공통 포커스 라인
import './theme.css'; // 서비스 테마. 반드시 마지막
```

- **`tokens.css`는 고치지 마세요.** 브랜드 색은 `theme.css`에서 변수를 덮어써서 입힙니다.
- 화면을 만들 때는 의미 토큰(`--ds-color-primary`, `--ds-spacing-gap-md` 등)을 쓰고, 원색(`--ds-color-sky-400`)은 쓰지 마세요.
- 다크 모드는 `<html data-theme="dark">`일 때만 켜집니다. 기기 설정을 저절로 따르지 않습니다. 페이지 배경과 글자색은 `--ds-color-background-default`, `--ds-color-text-default`로 지정하세요.
- `tokens.json`은 토큰 이름, 값, 참조 목록입니다. 다크에서 값이 정해진 토큰에는 `dark`가 있습니다.
