# 소유자와 저장소 바꾸기

패키지 소유자(`@noah-eunsoo`)나 저장소 주소를 바꿔 새로 배포할 때 보는 문서입니다. 저장소 안은 스크립트 하나로 바뀌고, 저장소 밖은 사람이 바꿉니다.

> **서비스가 쓰기 전에 바꾸는 것이 가장 쉽습니다.** 소유자가 바뀌면 패키지 이름이 바뀌어서, 서비스마다 설치한 이름과 import를 모두 고쳐야 합니다.

## 1. 저장소 안: 스크립트

커밋하지 않은 변경이 없는 상태에서, 새 브랜치에서 실행합니다.

```bash
# 바뀔 곳만 보기
npm run rename-owner -- --owner <소유자> --repo <소유자>/<저장소>

# 실제로 바꾸기 (설치, 포맷, 검사까지 자동)
npm run rename-owner -- --owner <소유자> --repo <소유자>/<저장소> --write
```

- 소유자와 저장소 소유자는 같아야 합니다. GitHub Packages의 규칙입니다. 다르면 스크립트가 멈춥니다.
- 지금 이름의 기준은 루트 `package.json`의 `repository`입니다.
- 파일 목록을 정해 두지 않고 저장소 전체에서 찾습니다. 어떤 파일이 바뀌는지는 첫 번째 명령이 보여줍니다.

### 스크립트가 바꾸는 곳

| 무엇                        | 어디                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 패키지 이름과 서로의 의존성 | `packages/*/package.json`(`react-button`의 `deprecated` 안내 포함), `apps/*/package.json`, 루트 `package.json`의 명령 |
| 저장소 주소                 | 위 `package.json`의 `repository`, 루트 `package.json`                                                                 |
| import와 설치 예시          | `components/*/usage.md`, 패키지의 `README.md`, `docs/`, 테마 템플릿의 주석                                            |
| Storybook Docs              | 설치 명령, 코드 예시, GitHub 링크 (`apps/storybook/.storybook/docs/`)                                                 |
| 설치형(shadcn) 주소         | `registry.json`                                                                                                       |
| 배포                        | `.github/workflows/release.yml`, `.changeset/`의 변경 기록                                                            |
| 검사와 빌드                 | `scripts/packages/`의 소유자 이름, `packages/react-ui/`와 `packages/react-button/`의 빌드 스크립트                    |
| 잠금 파일                   | `package-lock.json` (npm이 다시 만듦)                                                                                 |

### 바꾸지 않는 것

- **패키지의 뒷부분 이름** (`react-ui`, `tokens`, `react-button`)
- **CSS 변수(`--ds-*`)와 data 속성(`data-ds`)**: 소유자와 상관없는 약속입니다. 서비스의 `theme.css`는 고치지 않아도 됩니다.
- **프로젝트 이름** `design-source`: 문서 제목 등은 필요하면 직접 고칩니다.
- **변경 이력(`CHANGELOG.md`)의 옛 저장소 링크**: 그때의 기록이라 남깁니다. 패키지 이름은 바꿉니다.
- **Figma**: 스크립트가 직접 바꾸지 못합니다. 설치 명령과 import 예시에 소유자 이름이 있으므로, 스크립트를 실행한 뒤 아래 "Figma"를 따릅니다.

## 2. 저장소 밖: 사람이 바꿔야 하는 곳

토큰은 AI가 입력하지 않습니다.

**새 저장소**

- [ ] 저장소를 만들고 코드를 push (비공개)
- [ ] Settings → Actions → General에서 "Allow GitHub Actions to create and approve pull requests" 켜기
- [ ] 내 컴퓨터의 git 원격 주소 바꾸기: `git remote set-url origin <새 주소>`
- [ ] 이슈와 PR은 코드와 함께 옮겨지지 않습니다. 필요하면 따로 옮깁니다
- [ ] 옛 저장소는 읽기 전용(Archive)으로 바꾸기. 옛 저장소의 버전 PR을 머지해 실수로 배포하는 것을 막습니다
- [ ] 공개할 저장소라면 새로 시작한 기록의 작성자 이름과 이메일 확인

**패키지**

- [ ] **소유자는 그대로이고 저장소만 새로 만든 경우:** 이미 배포한 패키지마다 Package settings → "Manage Actions access"에 새 저장소를 추가하고 역할을 **Write**로 바꾸기. 하지 않으면 새 저장소의 배포가 권한 오류로 실패합니다
- [ ] 소유자가 바뀐 경우: 새 이름으로 다시 배포. 이미 배포한 옛 패키지는 자동으로 옮겨지지 않습니다
- [ ] 패키지마다 "Manage Actions access"에 서비스 저장소 추가
- [ ] 서비스가 모두 옮긴 뒤 옛 패키지를 남길지 지울지 결정

**내 컴퓨터**

- [ ] 새 소유자의 패키지를 읽을 수 있는 classic 토큰(`read:packages`)인지 확인
- [ ] `~/.npmrc`에 소유자 이름을 적어 두었다면 바꾸기

**Figma**

- [ ] AI에게 "scripts/figma/README.md대로 컴포넌트 화면과 Specs를 다시 만들어줘"라고 요청 (Button `usage.md` Specs와 "사용 예시" 화면에 소유자 이름이 있음)

**가이드 사이트**

- 저장소 주소는 루트 `package.json`에서 읽으므로 따로 바꾸지 않습니다.
- 배포한 사이트의 Storybook 주소는 사이트 루트 기준의 상대 경로라서 바꾸지 않습니다. 다른 곳에 올린다면 환경 변수 `VITE_STORYBOOK_URL`로 넘깁니다(루트 `package.json`의 `pages:build`)
- [ ] 사이트 주소는 `<소유자>.github.io/<저장소>`라서 함께 바뀝니다. README와 `docs/status.md`에 적힌 주소 고치기
- [ ] 새 저장소의 Settings → Pages → Source에서 GitHub Actions 고르기

**패키지를 쓰는 서비스**

- [ ] `.npmrc`의 `@<옛 소유자>:registry=…`를 새 소유자로
- [ ] `package.json`에서 옛 패키지를 지우고 새 이름으로 설치
- [ ] 코드의 import 이름 바꾸기 (`@<옛 소유자>/…` → `@<새 소유자>/…`)
- [ ] 설치형 복사본의 파일 머리에 적힌 원본 패키지 이름과 이슈 주소 확인
