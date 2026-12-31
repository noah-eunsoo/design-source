# 버전과 배포

패키지는 GitHub Packages에 비공개로 배포합니다. **버전 PR을 머지하는 것이 배포 버튼입니다.**

## 흐름

1. 패키지를 바꾸는 PR에 **변경 기록**을 함께 넣습니다(AI가 작성). 없으면 CI가 실패합니다.
2. main에 머지하면 Actions가 **버전 PR**("chore: 패키지 버전 올리기")을 만들거나 갱신합니다. 이때는 배포하지 않습니다.
   `react-ui`가 요구하는 토큰의 최소 버전과 설치형(`registry.json`)이 요구하는 `react-ui` 버전도 이때 함께 올라갑니다.
3. 버전 PR에서 사람이 **"Approve workflows to run"**을 눌러 CI를 실행합니다. Actions가 만든 PR은 승인을 기다리기 때문입니다.
4. 버전 PR을 머지하면 전체 검사를 다시 돌린 뒤 **바뀐 패키지만 배포**합니다. 태그와 GitHub Release도 만듭니다.
5. 배포한 패키지를 새 앱에 설치해서 빌드해 봅니다.
6. 설치까지 확인되면 가이드 사이트와 Storybook을 GitHub Pages에 올립니다. 아래 "가이드 사이트"를 보세요.

**버전 PR은 사람이 머지합니다.** major가 있으면 AI가 서비스에서 무엇을 고쳐야 하는지 먼저 알려 줍니다.

> 배포한 버전은 되돌릴 수 없다고 생각합니다. 잘못 배포했으면 지우지 말고, 고쳐서 다음 버전을 배포합니다.

## 변경 기록 쓰는 법

`.changeset/` 폴더에 짧은 이름의 md 파일을 만듭니다. 내용은 그대로 `CHANGELOG.md`에 들어가므로, **서비스를 만드는 사람이 읽을 말**로 씁니다.

```md
---
'@noah-eunsoo/react-ui': minor
---

Button: `size="xl"`을 추가했습니다.
```

| 종류    | 언제                                                                                                       |
| ------- | ---------------------------------------------------------------------------------------------------------- |
| `major` | 서비스가 코드를 고쳐야 할 때. prop · data 속성 · 토큰 이름을 바꾸거나 지움, `exports` 입구를 바꾸거나 지움 |
| `minor` | 기능을 더할 때. 새 prop, 새 값, 새 토큰                                                                    |
| `patch` | 버그 수정, 문서 수정, 값만 조정                                                                            |

- **버전은 `react-ui` 전체에 하나입니다.** 어느 컴포넌트가 바뀌었는지 알 수 있게 설명을 컴포넌트 이름으로 시작합니다. 한 컴포넌트에서 이름을 지우면 패키지 전체가 `major`가 되므로, 그런 변경은 모아서 냅니다.
- 패키지에 들어가지만 배포할 필요가 없는 변경(주석 정리 등)이면 `npx changeset --empty`로 빈 기록을 넣습니다.
- **`npm run changeset:check`**가 확인합니다. 패키지 폴더 밖의 원본(`components/<이름>/*.md`, `tokens/`, 테마 템플릿)을 바꾼 것도 찾고, 토큰 이름을 지웠는데 `major`가 아니면 실패합니다.

## 가이드 사이트 (GitHub Pages)

가이드 사이트는 루트에, Storybook은 `/storybook`에 올립니다. 사이트가 아직 배포하지 않은 버전을 설명하지 않도록, main에 머지할 때마다 올리지 않고 **패키지를 배포한 뒤에** 올립니다.

- **처음 한 번:** 저장소 Settings → Pages → Source에서 **GitHub Actions**를 고릅니다. 고르지 않으면 `Pages` 작업이 실패합니다. 패키지 배포에는 영향이 없습니다.
- **문서만 고쳐서 다시 올릴 때:** Actions → Pages → "Run workflow"를 `main`에서 실행합니다. 배포를 기다리는 버전 PR이 있으면, 사이트가 그 변경을 먼저 설명하게 되니 확인하고 실행합니다.
- **사이트의 색과 로고:** 고를 수 있는 브랜드 색은 `apps/docs/src/brands.css`, 로고는 `apps/docs/src/Logo.tsx`와 `apps/docs/public/favicon.svg`에 있습니다. Storybook은 같은 `favicon.svg`를 쓰고, 색은 `apps/storybook/.storybook/brand.ts`에서 토큰 원본을 읽습니다.
- **올리기 전에 내 컴퓨터에서 보기:** `npm run pages:build`를 실행하고 `npx vite preview apps/docs`로 엽니다.

## 서비스에서 설치하기

[getting-started.md](getting-started.md)에 있습니다.

## 알아 둘 것

- **GitHub Packages는 "더 이상 쓰지 않음" 표시(`deprecated`)를 저장하지 않습니다.** `react-button` 1.2.0을 설치해도 경고가 나오지 않습니다(2026-12-31 확인). 패키지 설명과 README에 적은 안내는 보입니다. 앞으로도 경고에 기대지 말고, 옮기는 방법을 문서와 변경 기록으로 알립니다.
- **`react-button`은 1.2.0이 마지막입니다.** `react-ui`의 1.x를 따라가므로 새로 배포하지 않아도 됩니다. 그런데 `react-ui`를 2.0.0으로 올리면 Changesets가 `react-button`도 함께 올립니다. 그 버전 PR을 머지하기 전에 저장소에서 `packages/react-button`을 지웁니다. 이미 배포한 버전은 남습니다.
- `.changeset/config.json`의 `onlyUpdatePeerDependentsWhenOutOfRange`는 Changesets의 **실험 기능**입니다. 지금은 우리 패키지끼리 `peerDependencies`를 쓰지 않아 영향이 없습니다.
- Changesets 2와 `changesets/action` v1을 짝으로 씁니다. 3으로 올릴 때는 액션도 v2로 함께 올립니다.
