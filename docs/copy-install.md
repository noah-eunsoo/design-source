# 설치형 복사

패키지로 해결되지 않는 UI를 만들 때, 컴포넌트 소스를 서비스로 복사해 **다른 이름의 새 컴포넌트**를 만드는 방법입니다. Button을 고쳐 쓰는 방법이 아닙니다.

## 먼저 확인하기

위에서부터 시도하고, 해결되면 멈춥니다.

1. **패키지 그대로 쓰기.** 색은 `theme.css`로 입힙니다.
2. **감싸기.** 패키지 컴포넌트를 감싸서 필요한 기능을 더합니다.
3. **설치형 복사.** 1, 2로 안 될 때만 합니다. **[이슈](https://github.com/noah-eunsoo/design-source/issues)를 먼저 만듭니다.** 무엇이 필요한지, 왜 1, 2로 안 되는지 적습니다.
4. **역기여.** 다른 서비스에도 필요하면 같은 이슈에서 원본에 넣을지 검토합니다([기여하기](contributing.md)).

모든 컴포넌트를 복사할 수 있습니다. 명령의 이름은 `components/`의 폴더 이름과 같습니다(`button`, `icon-button`, `label` 등). 만들려는 것과 가장 가까운 것을 고릅니다. 새 이름은 패키지의 컴포넌트와 겹치지 않게 짓습니다.

복사본은 서비스가 소유합니다. 원본이 업데이트돼도 자동으로 바뀌지 않습니다.

## 1. 복사

[시작하기](getting-started.md)의 토큰 준비와 설치를 마친 프로젝트에서 실행합니다. TypeScript와 CSS Modules를 쓸 수 있어야 합니다.

```bash
npx shadcn@4.23.0 add noah-eunsoo/design-source/button
```

`src/design-system/local/button/`에 파일 5개가 생깁니다. 화면 코드, CSS, 상태 로직, 타입이 모두 있어야 동작하므로 하나만 골라 복사하지 않습니다. Accordion처럼 상태를 기억하는 컴포넌트는 `react/src/`와 `core/` 두 폴더로 나뉘어 들어옵니다. 색과 간격은 복사하지 않고 `@noah-eunsoo/react-ui`와 함께 설치된 토큰을 그대로 써서, 브랜드 색과 토큰 업데이트가 복사본에도 적용됩니다.

## 2. 새 컴포넌트로 바꾸기

자동으로 바꿔 주는 명령은 아직 없습니다. 직접 하거나 AI에게 이 문서를 주고 맡깁니다. 눌린 상태를 유지하는 `ToggleButton`을 만든다면:

| 무엇                       | 바꾸기 전                | 바꾼 뒤                                  |
| -------------------------- | ------------------------ | ---------------------------------------- |
| 폴더                       | `local/button/`          | `local/toggle-button/`                   |
| 파일과 컴포넌트, 타입 이름 | `Button.tsx`, `Button` … | `ToggleButton.tsx`, `ToggleButton` …     |
| 루트 요소의 속성           | `data-ds="button"`       | `data-ds-local="toggle-button"`          |
| 파일 머리                  | 원본의 설명              | 아래 내용. 폴더의 코드 파일마다 적습니다 |

```ts
/**
 * 원본: @noah-eunsoo/react-ui@<버전>
 * 복사한 이유: <패키지와 감싸기로 해결되지 않은 이유>
 * 이슈: <design-source 이슈 주소>
 */
```

- 버전은 설치된 패키지의 버전을 적습니다. `npm ls @noah-eunsoo/react-ui`으로 확인합니다.
- `data-ds`를 그대로 두면 서비스가 Button에 맞춘 스타일이 복사본에도 적용됩니다.
- 필요 없는 prop과 코드는 지웁니다. 비활성, 처리 중, 포커스 라인의 동작은 남깁니다([공통 규칙](guidelines/common.md)).
- 색과 크기는 의미 토큰(`--ds-*`)만 씁니다.

## 3. 원본에 들어가면

원본에 반영된 버전이 나오면 `npm update @noah-eunsoo/react-ui`로 받고, import를 바꾼 뒤 `local/`의 복사본을 지웁니다.
