# 시작하기

서비스에 디자인 시스템을 설치하고 첫 버튼을 띄우는 방법입니다. React 18 이상과, `node_modules`의 CSS를 불러올 수 있는 빌드 도구(Vite, Next.js 등)가 필요합니다.

## 1. 읽기 토큰 준비 (처음 한 번)

저장소는 공개지만 패키지는 GitHub Packages에 비공개로 있습니다. 그래서 **지금은 읽기 권한을 받은 사람만 설치할 수 있고**, 읽기 토큰이 필요합니다.

1. 프로젝트의 `.npmrc`에 아래 줄을 적고 커밋합니다. 토큰은 적지 않습니다.

   ```ini
   @noah-eunsoo:registry=https://npm.pkg.github.com
   ```

2. GitHub에서 classic 토큰을 `read:packages` 권한만으로 만들어, **내 컴퓨터의** `~/.npmrc`에 넣습니다. 프로젝트 폴더에는 넣지 않습니다.

   ```ini
   //npm.pkg.github.com/:_authToken=<토큰>
   ```

3. **서비스의 CI**에서는 패키지 설정의 "Manage Actions access"에 서비스 저장소를 읽기로 추가합니다. 그러면 따로 만든 토큰 없이 `GITHUB_TOKEN`으로 설치합니다. 패키지마다 한 번씩 추가합니다.

## 2. 설치

```bash
npm install @noah-eunsoo/tokens @noah-eunsoo/react-button
```

| 패키지                      | 내용                                        |
| --------------------------- | ------------------------------------------- |
| `@noah-eunsoo/tokens`       | CSS 변수(`--ds-*`), 기본 폰트, 테마 템플릿  |
| `@noah-eunsoo/react-button` | Button. CSS는 import할 때 함께 불러와집니다 |

## 3. 테마 파일 만들기 (처음 한 번)

테마 템플릿 `theme.example.css`는 `@noah-eunsoo/tokens` 패키지에 들어 있습니다. 따로 내려받지 않고, 설치한 패키지에서 `src/theme.css`로 복사합니다.

```bash
cp node_modules/@noah-eunsoo/tokens/dist/theme.example.css src/theme.css
```

- `src/theme.css`는 서비스의 파일이라 패키지를 업데이트해도 바뀌지 않습니다. 브랜드 색은 이 파일에서 바꿉니다.
- 업데이트한 뒤 템플릿에 새 변수가 생겼는지는 두 파일을 비교해서 봅니다.

  ```bash
  diff node_modules/@noah-eunsoo/tokens/dist/theme.example.css src/theme.css
  ```

## 4. 앱에서 불러오기

앱 진입점(예: `src/main.tsx`, Next.js는 `app/layout.tsx`)에서 아래 순서로 불러옵니다.

```ts
import '@noah-eunsoo/tokens/fonts.css'; // 기본 폰트 (다른 폰트를 쓰면 빼도 됨)
import '@noah-eunsoo/tokens/tokens.css';
import './theme.css'; // 서비스 테마. 반드시 마지막
```

`theme.css`를 찾을 수 없다는 오류가 나면 3번의 복사를 먼저 하세요.

## 5. 첫 버튼

```tsx
import { Button } from '@noah-eunsoo/react-button';

<Button label="저장" onClick={save} />;
```

## 다음에 볼 것

- **브랜드 색 입히기, 다크 모드:** [테마](theming.md)
- **버튼 고르기와 사용 예시:** [Button 사용법](../components/button/usage.md)
- **모든 컴포넌트가 지키는 규칙:** [공통 규칙](guidelines/common.md)
- **패키지로 해결되지 않는 UI가 있을 때:** [설치형 복사](copy-install.md)

## 업데이트

```bash
npm update @noah-eunsoo/tokens @noah-eunsoo/react-button
```

이름이 바뀌거나 없어지는 변경은 major 버전에만 있고, `npm update`로는 올라가지 않습니다. 패키지의 `CHANGELOG.md`를 보고 직접 올립니다.

## 확인한 환경

| 항목      | 조건                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| React     | **18 이상** (18 · 19). 확인한 버전: 18.3.1, 19.3.1. 17 이하는 지원하지 않음                 |
| 빌드 도구 | `node_modules`의 CSS를 불러올 수 있으면 됩니다. Vite 8과 Next.js 16(서버 컴포넌트)에서 확인 |
