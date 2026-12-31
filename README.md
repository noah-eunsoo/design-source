# design-source

**테마 적용이 쉬운 디자인 시스템**입니다. 서비스는 npm 패키지로 설치해 브랜드 색만 입혀 쓰고, 모든 서비스가 같은 동작 · 접근성 · 품질을 유지합니다. 기획 · 디자인 · 개발은 이 저장소를 단일 원본으로 씁니다.

자세한 방향은 [docs/vision.md](docs/vision.md)를 참고하세요.

## 서비스 프로젝트에서 설치하기

```bash
npm install @noah-eunsoo/react-ui
```

모든 React 컴포넌트가 들어 있고, 디자인 토큰이 함께 설치됩니다. 비공개 패키지라서 처음 한 번 읽기 토큰이 필요합니다. 준비부터 첫 버튼까지 [docs/getting-started.md](docs/getting-started.md)를 따라 하세요.

- **브랜드 색 입히기:** [docs/theming.md](docs/theming.md)
- **컴포넌트 사용법:** [Button](components/button/usage.md), [IconButton](components/icon-button/usage.md), [Label](components/label/usage.md), [Input](components/input/usage.md), [Textarea](components/textarea/usage.md), [Checkbox](components/checkbox/usage.md), [Radio](components/radio/usage.md), [Select](components/select/usage.md), [Accordion](components/accordion/usage.md), [Dialog](components/dialog/usage.md), [Tooltip](components/tooltip/usage.md). 설치한 뒤에는 `node_modules/@noah-eunsoo/react-ui/docs/`에도 있습니다.
- **가이드 사이트로 보기:** https://noah-eunsoo.github.io/design-source/ (Storybook: https://noah-eunsoo.github.io/design-source/storybook/)
- **컴포넌트를 복사해 서비스에 맞게 바꾸거나 새로 만들 때:** [개별 설치](docs/copy-install.md)
- **서비스에서 만든 변형을 원본에 넣자고 제안할 때:** [기여하기](docs/contributing.md)

## 폴더 구조

```
design-source/
├── CLAUDE.md              # AI 작업 규칙
├── README.md              # 이 문서
├── package.json           # npm workspaces 루트, 실행 명령
├── registry.json          # shadcn 명령으로 복사할 수 있는 컴포넌트
├── tsconfig.base.json     # TypeScript 공통 설정 (strict)
├── eslint.config.js       # ESLint 설정
├── .prettierrc            # Prettier 설정
├── tokens/                # [원본] 디자인 토큰 (DTCG 형식 JSON)
│   ├── primitive/         # 원색: color, spacing, radius, border-width, typography
│   └── semantic/          # 의미: color.light.json · color.dark.json, 간격 · 크기 · 모서리 등 (원색만 참조)
├── components/            # [원본] 컴포넌트별 속성 데이터, 문서, 코드
│   └── button/ · icon-button/ · label/ …   # 폴더마다 구성이 같다
│       ├── button.props.json  # 속성 데이터 (프레임워크 무관)
│       ├── spec.md · design.md · usage.md · a11y.md · development.md · publishing.md
│       └── react/         # React 코드 (src/)와 스토리 · 테스트 (stories/)
│                          # 상태를 기억하는 컴포넌트는 core/ (React를 쓰지 않는 코드)가 더 있다
├── schemas/               # props.json 형식 (JSON Schema)과 속성 이름의 뜻
├── registry/              # 토큰 패키지에 넣는 파일의 원본 (설치형 항목이 아님)
│   ├── tokens/tokens.css  # 생성 파일 (npm run tokens, 커밋함)
│   ├── fonts/fonts.css    # 기본 폰트
│   └── theme/theme.example.css  # 서비스 테마 템플릿 (서비스가 theme.css로 복사)
├── docs/
│   ├── vision.md          # 프로젝트 방향
│   ├── status.md          # 진행 상황, 할 일, 결정한 것
│   ├── guidelines/        # 모든 컴포넌트의 공통 규칙 (common.md · props.md · development.md · publishing.md)
│   ├── getting-started.md # 서비스에서 설치하고 첫 버튼 띄우기
│   ├── copy-install.md    # 개별 설치로 다른 이름의 컴포넌트 만들기
│   ├── contributing.md    # 서비스의 변형을 원본에 넣는 과정 (단계, 담당, 결정 기준)
│   ├── theming.md         # 테마 API (서비스 색 입히기)
│   ├── naming.md          # 토큰 이름 규칙 (토큰 경로 · CSS 변수 · Figma 변수)
│   ├── icons.md           # 아이콘 (Lucide) 출처 · 라이선스 · 사용 규칙
│   ├── research/          # 아직 확인하지 못한 조사 내용
│   ├── moving.md          # 소유자와 저장소 바꾸기 (스크립트, 사람이 할 일)
│   ├── releasing.md       # 버전과 배포
│   └── templates/         # 컴포넌트 문서 6종과 스토리의 템플릿
├── scripts/               # 생성 · 빌드 · 검사 스크립트 (props, packages, registry, figma, release, owner)
├── packages/
│   ├── tokens/            # npm 패키지 @noah-eunsoo/tokens (Style Dictionary로 생성)
│   ├── react-ui/          # npm 패키지 @noah-eunsoo/react-ui: components/ 를 모아 하나로 빌드
│   └── react-button/      # 더 이상 쓰지 않음. react-ui 의 Button을 그대로 내보낸다
└── apps/
    ├── docs/              # 가이드 사이트. md 원본을 그대로 보여준다 (npm에 배포 안 함)
    └── storybook/         # Storybook과 컴포넌트 테스트 (배포 안 함)
```

`[원본]` 폴더가 단일 원본입니다. 패키지의 빌드 결과물(`dist/`, `docs/`, `react-ui`의 `src/`)은 git에 올리지 않습니다. 단, `registry/tokens/tokens.css`는 PR에서 값이 어떻게 바뀌는지 볼 수 있게 생성 파일이지만 커밋하고, `npm run tokens:check`로 `tokens/`와 일치하는지 확인합니다.

## 시작하기

Node.js 22.12 이상이 필요합니다(권장: Node 24 LTS).

```bash
npm install
```

### 기본 폰트 (Noto Sans KR)

기본 폰트는 **Noto Sans KR**입니다. 따로 설치할 필요가 없습니다.

- **코드:** `@noah-eunsoo/react-ui`와 함께 설치되는 `@noah-eunsoo/tokens`가 웹폰트(`@fontsource-variable/noto-sans-kr`)를 함께 설치합니다. 이 저장소의 Storybook도 같은 `registry/fonts/fonts.css`를 씁니다.
- **Figma:** Noto Sans KR은 Figma 기본 폰트라 데스크톱 앱과 Figma MCP 모두에서 바로 씁니다.

## 실행 명령

저장소 루트에서 실행합니다.

| 명령                       | 설명                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run tokens`           | `tokens/` → `registry/tokens/tokens.css` (CSS 변수) 생성                                                                                                          |
| `npm run tokens:check`     | `registry/tokens/tokens.css`가 `tokens/`와 일치하는지 검사                                                                                                        |
| `npm run dev`              | 토큰을 생성한 뒤 Storybook 실행 (http://localhost:6006)                                                                                                           |
| `npm run dev:docs`         | 가이드 사이트 실행 (http://localhost:5180). Storybook 링크는 `npm run dev`를 함께 켜야 열림                                                                       |
| `npm run build`            | 토큰 생성 + npm 패키지 빌드 + 가이드 사이트 빌드(문서의 깨진 링크 검사)                                                                                           |
| `npm run pages:build`      | GitHub Pages에 올릴 가이드 사이트와 Storybook 빌드 (결과: `apps/docs/dist/`, [docs/releasing.md](docs/releasing.md))                                              |
| `npm run figma:variables`  | `tokens/` → Figma 변수 동기화 코드 생성 ([scripts/figma/README.md](scripts/figma/README.md))                                                                      |
| `npm run figma:components` | 컴포넌트 문서와 props.json → Figma 컴포넌트 · 화면 · Specs를 만드는 코드 생성 ([scripts/figma/README.md](scripts/figma/README.md))                                |
| `npm run rename-owner`     | 패키지 소유자와 저장소 이름 바꾸기 ([docs/moving.md](docs/moving.md))                                                                                             |
| `npm run lint`             | ESLint 검사                                                                                                                                                       |
| `npm run format`           | Prettier로 전체 포맷 정리 (`format:check`는 검사만)                                                                                                               |
| `npm run registry:check`   | 설치형 항목 검사: 빠진 파일, 설치 위치, 의존성, 형식(`shadcn build`)                                                                                              |
| `npm run props`            | `components/*/*.props.json` → 코드 타입 · usage.md prop 표 생성 (`props:check`는 검사만)                                                                          |
| `npm run test`             | Storybook 스토리를 라이트와 다크로 테스트 (play 함수 + 접근성 검사)                                                                                               |
| `npm run packages:check`   | 배포될 파일 기준 패키지 검사, 코어의 React 금지 검사 (먼저 `npm run build`)                                                                                       |
| `npm run changeset:check`  | 바뀐 패키지에 변경 기록이 있는지 검사 ([docs/releasing.md](docs/releasing.md))                                                                                    |
| `npm run check`            | 검사 9가지(tokens:check · props:check · build · packages:check · changeset:check · lint · format:check · registry:check · test). PR마다 GitHub Actions에서도 실행 |

## 새 컴포넌트 추가하기

작업 순서는 **명세 → 코드 → Figma → 비교**입니다([docs/vision.md](docs/vision.md)).

1. `components/<name>/` 폴더를 만들고 `docs/templates/`의 문서 6종을 복사한다.
2. 명세: `<name>.props.json`, `spec.md`, `design.md`, `a11y.md`를 쓴다. 각 문서의 frontmatter를 채운다.
3. 코드: React 컴포넌트 + Storybook 스토리 + `registry.json`의 설치형 항목을 만든다. `usage.md`, `development.md`, `publishing.md`를 쓴다.
   - `components/<name>/react/src/index.ts`가 있으면 `@noah-eunsoo/react-ui`에 자동으로 들어간다. 패키지를 따로 만들지 않는다. 새 npm 의존성은 `packages/react-ui/package.json`에 적는다.
   - 코드는 `components/<name>/react/src/`, 스토리와 테스트는 `components/<name>/react/stories/`에 둔다.
   - 스토리는 [docs/templates/component.stories.tsx](docs/templates/component.stories.tsx)로 시작한다. `tags: ['autodocs']`와 `parameters.dsComponent`만 있으면 **Docs 페이지**(머리말 · Playground와 실시간 코드 · md 문서 6종 · 전체 예시)가 자동으로 만들어진다.
   - 보여 주는 예시는 `<Name>.examples.stories.tsx`에 둔다. 복사할 코드는 화면에 그린 컴포넌트에서 만든다.
   - 동작 테스트는 `<Name>.test.stories.tsx`(`Components/<Name>/Tests`, 메뉴에서는 숨김)에 play 함수로 쓴다.
4. Figma: 같은 `props.json`과 `design.md`로 Figma 컴포넌트를 만든다.
5. 비교: Storybook과 Figma를 나란히 놓고 차이를 고친다. 접근성 확인(a11y.md 체크리스트)까지 마치면 md 6종의 frontmatter `status`를 `stable`로 바꾼다. NVDA처럼 지금 환경에서 할 수 없는 항목은 "확인 전"으로 적어 두고 넘어갈 수 있다(Docs 머리말 배지).

## 문서 frontmatter

| 필드        | 설명                                            |
| ----------- | ----------------------------------------------- |
| `component` | 컴포넌트 이름                                   |
| `doc`       | 문서 종류: `spec` · `design` · `usage` · `a11y` |
| `figma`     | Figma 컴포넌트 링크                             |
| `owner`     | 담당자                                          |
| `status`    | `draft` · `review` · `stable` · `deprecated`    |

## 변경 절차

변경은 브랜치를 만들어 PR로 올립니다. PR마다 GitHub Actions(`CI`)가 `npm run check`와 같은 검사를 실행하고, CI가 통과한 뒤 사람이 머지합니다. 자세한 규칙은 [CLAUDE.md](CLAUDE.md)를 참고하세요.

`main`은 GitHub 브랜치 보호가 켜져 있어서, PR로만 바꿀 수 있고 CI `check`가 통과해야 머지됩니다.
