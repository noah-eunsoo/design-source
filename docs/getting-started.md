# 시작하기

서비스에 디자인 시스템을 설치하고 첫 버튼을 띄우는 방법입니다. React 18 이상과, `node_modules`의 CSS를 불러올 수 있는 빌드 도구(Vite, Next.js 등)가 필요합니다.

## 어떤 방법으로 설치할까

|              | 패키지 설치 (기본)                  | 개별 설치                                      |
| ------------ | ----------------------------------- | ---------------------------------------------- |
| 받는 것      | 모든 컴포넌트와 토큰                | 고른 컴포넌트의 소스 코드                      |
| 고칠 수 있나 | 아니오. 색을 입히거나 감싸서 씁니다 | 예. 다른 이름을 붙여 서비스가 소유합니다       |
| 업데이트     | `npm update`로 받습니다             | 자동으로 받지 않습니다                         |
| 언제 쓰나    | 대부분의 화면                       | 서비스에 맞춘 커스텀, 새 컴포넌트, 기여할 변형 |

패키지로 시작하고, 그대로 쓰거나 감싸서 해결되지 않는 컴포넌트만 개별로 설치합니다.

## 패키지 설치

### 1. 읽기 토큰 준비 (처음 한 번)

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

### 2. 설치

```bash
npm install @noah-eunsoo/react-ui
```

이 패키지 하나에 모든 React 컴포넌트가 들어 있습니다. 디자인 토큰(`@noah-eunsoo/tokens`: CSS 변수, 기본 폰트, 테마 템플릿)은 함께 설치되므로 따로 설치하지 않습니다.

### 3. 테마 파일 만들기 (처음 한 번)

테마 템플릿 `theme.example.css`는 `@noah-eunsoo/react-ui` 패키지에 들어 있습니다. 따로 내려받지 않고, 설치한 패키지에서 `src/theme.css`로 복사합니다.

```bash
cp node_modules/@noah-eunsoo/react-ui/dist/theme.example.css src/theme.css
```

- `src/theme.css`는 서비스의 파일이라 패키지를 업데이트해도 바뀌지 않습니다. 브랜드 색은 이 파일에서 바꿉니다.
- 업데이트한 뒤 템플릿에 새 변수가 생겼는지는 두 파일을 비교해서 봅니다.

  ```bash
  diff node_modules/@noah-eunsoo/react-ui/dist/theme.example.css src/theme.css
  ```

### 4. 앱에서 불러오기

앱 진입점(예: `src/main.tsx`, Next.js는 `app/layout.tsx`)에서 아래 순서로 불러옵니다.

```ts
import '@noah-eunsoo/react-ui/fonts.css'; // 기본 폰트 (다른 폰트를 쓰면 빼도 됨)
import '@noah-eunsoo/react-ui/tokens.css';
import '@noah-eunsoo/react-ui/focus.css'; // 선택: 컴포넌트가 아닌 링크 · 버튼에도 같은 포커스 라인
import './theme.css'; // 서비스 테마. 반드시 마지막
```

- `theme.css`를 찾을 수 없다는 오류가 나면 3번의 복사를 먼저 하세요.
- `@noah-eunsoo/tokens/tokens.css`로 직접 불러오지 마세요. pnpm에서는 직접 설치하지 않은 패키지를 불러올 수 없어 빌드가 실패합니다.

### 5. 첫 버튼

```tsx
import { Button } from '@noah-eunsoo/react-ui';

<Button label="저장" onClick={save} />;
```

컴포넌트의 CSS는 import할 때 함께 불러와집니다. 쓰지 않는 컴포넌트의 CSS는 빌드 결과에 들어가지 않습니다.

### 업데이트

```bash
npm update @noah-eunsoo/react-ui
```

버전은 패키지 전체에 하나입니다. 쓰지 않는 컴포넌트만 바뀌어도 번호가 올라가니, 무엇이 바뀌었는지는 `CHANGELOG.md`에서 봅니다.

이름이 바뀌거나 없어지는 변경은 major 버전에만 있고, `npm update`로는 올라가지 않습니다. 패키지의 `CHANGELOG.md`를 보고 직접 올립니다.

## 개별 설치

필요한 컴포넌트의 소스를 복사해, 서비스가 소유하는 **다른 이름의 컴포넌트**를 만드는 방법입니다. 패키지를 쓰면서 함께 쓸 수 있습니다.

| 언제                                                                 | 어떻게                                                                                       |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **커스텀:** 패키지를 쓰는데 한 컴포넌트만 서비스에 맞게 바꿔야 할 때 | 그 컴포넌트를 복사하고, 그 컴포넌트의 명세와 접근성 문서에 맞춰 고칩니다                     |
| **새로 만들기:** 패키지에 없는 컴포넌트가 서비스에 필요할 때         | 가장 가까운 컴포넌트를 복사해서 시작합니다. 포커스와 비활성 처리를 새로 만들지 않아도 됩니다 |
| **기여하기:** 서비스에서 만든 것이 다른 서비스에도 필요할 때         | 써 본 결과를 이슈에 적고 원본에 넣자고 제안합니다([기여하기](contributing.md))               |

세 경우 모두 순서가 같습니다.

1. **패키지를 먼저 설치합니다.** 복사한 컴포넌트도 색과 간격은 패키지의 토큰을 씁니다. 위의 "패키지 설치"를 마친 프로젝트에서 시작합니다.
2. **[이슈](https://github.com/noah-eunsoo/design-source/issues)를 만듭니다.** 왜 필요한지, 그대로 쓰기와 감싸기로는 왜 안 되는지 적습니다. 디자인 시스템 팀이 이유를 알아야 원본을 고칠지 판단할 수 있습니다.
3. **새 이름으로 복사합니다.** 복사할 컴포넌트와 새 이름, 이유, 이슈 주소를 적습니다. 파일과 컴포넌트, 타입의 이름이 함께 바뀝니다. `react-ui` 1.3.0부터 쓸 수 있습니다.

   ```bash
   npx @noah-eunsoo/react-ui copy button ServiceButton --reason "눌린 상태를 유지해야 함" --issue "https://github.com/noah-eunsoo/design-source/issues/<번호>"
   ```

4. **서비스에 맞게 고칩니다.** 지킬 것은 [개별 설치 자세히](copy-install.md)에 있습니다.

shadcn 명령으로도 복사할 수 있습니다. 이름은 직접 바꿔야 합니다. 두 방법의 차이는 [개별 설치 자세히](copy-install.md#복사하는-두-가지-방법)에 있습니다.

복사한 코드는 `npm update`로 바뀌지 않습니다. 원본의 수정이 필요하면 서비스가 직접 옮깁니다.

## 다음에 볼 것

- **브랜드 색 입히기, 다크 모드:** [테마](theming.md)
- **버튼 고르기와 사용 예시:** [Button](../components/button/usage.md), 아이콘만 있으면 [IconButton](../components/icon-button/usage.md)
- **폼 만들기:** 입력칸의 이름은 [Label](../components/label/usage.md)로 붙입니다. 입력칸은 [Input](../components/input/usage.md)과 [Textarea](../components/textarea/usage.md)를 씁니다. 고르게 할 때는 [Checkbox](../components/checkbox/usage.md)와 [Radio](../components/radio/usage.md), [Select](../components/select/usage.md)를 씁니다
- **모든 컴포넌트가 지키는 규칙:** [공통 규칙](guidelines/common.md)
- **속성의 이름과 뜻:** [속성 규칙](guidelines/props.md)
- **컴포넌트를 복사해 바꾸는 자세한 방법:** [개별 설치](copy-install.md)
- **서비스에서 만든 변형을 원본에 넣고 싶을 때:** [기여하기](contributing.md)

## 확인한 환경

| 항목      | 조건                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| React     | **18 이상** (18 · 19). 확인한 버전: 18.3.1, 19.3.1. 17 이하는 지원하지 않음                 |
| 빌드 도구 | `node_modules`의 CSS를 불러올 수 있으면 됩니다. Vite 8과 Next.js 16(서버 컴포넌트)에서 확인 |
