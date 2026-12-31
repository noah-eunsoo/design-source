# design-source 진행 상황

> 2026-12-31 기준. 2026-11-19에 멈췄던 작업을 다시 시작했다.

**첫 한 바퀴를 마쳤다.** 패키지 배포부터 pilot에서 써 보기, 역기여, 새 버전 배포, 복사본 삭제까지 이어졌다. **지금:** 컴포넌트 9개를 더해 1.2.0을 배포하고 pilot에서 써 봤다. 개발 · 퍼블리싱 문서와 새 사이트(1.2.1), 복사 명령(1.3.0), 속성 이름 정리(2.0.0)까지 배포했고, pilot도 2.0.0을 쓴다. 다음은 발표 준비다. 발표는 2027-01-04다.

## 전체 일정 (2026-12-30 결정)

위에서부터 차례로 한다. 개발은 12-31 22:00까지 하고, 발표는 2027-01-04다.

- [x] Figma 반영 (디자인 수정 3단계)
- [x] 문서 정리 (디자인 수정 4단계)
- [x] 가이드 사이트 (`apps/docs`)
- [x] 새 공개 저장소로 이전. `main` 브랜치 보호를 켰다 ([moving.md](moving.md))
- [x] 1.1.0 배포와 GitHub Pages 배포: 가이드 사이트는 루트, Storybook은 `/storybook`
- [x] pilot 저장소에서 패키지 설치
- [x] 설치형 전환과 IconButton 제작
- [x] 역기여: 이슈 → 검토 → 원본에 IconButton 반영 → 버전 올려 배포
- [x] pilot을 새 버전으로 바꾸고 복사본 삭제
- [x] 컴포넌트 추가: Label → Input → Textarea → Checkbox → Radio → Select → Accordion → Dialog → Tooltip
- [x] 1.2.0 배포, pilot에서 패키지와 개별 설치로 써 보기
- [x] 개발 · 퍼블리싱 문서를 더해 1.2.1 배포
- [x] 가이드 사이트와 Storybook 디자인 정리 (1.2.1을 배포할 때 함께 공개)
- [x] 파운데이션(색 · 글자 · 간격 · 모서리 · 아이콘)를 Storybook · 가이드 사이트 · Figma에 같은 순서로 넣기
- [x] Storybook 정리: 라이트 · 다크 테마, 조절하는 화면(Playground)과 보여 주는 화면(예시) 나누기, 복사할 코드가 나오는 Code 탭
- [x] 복사 명령을 더해 1.3.0 배포
- [x] Figma와 코드의 값과 이름을 맞추고 2.0.0 배포, pilot 전환
- [ ] 발표 (Figma)

**지킬 것:** 컴포넌트 md는 Figma, Storybook, 가이드 사이트가 함께 쓰는 원본이다. 한 곳만을 위한 사본을 만들지 않는다. 저장소 이름, 계정명, Figma 파일 주소는 스크립트에 새로 고정해 넣지 않는다. 꼭 필요하면 설정 한 곳에 모으고 [moving.md](moving.md)에 적는다.

## 어떤 프로젝트인가

design-source는 여러 서비스가 설치해서 브랜드 색만 입혀 쓰는 디자인 시스템이다. 토큰 JSON, 컴포넌트 속성 파일(props.json), md 문서를 원본으로 두고, 타입 · 속성 표 · CSS 변수는 여기서 생성하고, React 코드는 AI가 명세를 읽고 작성한다. Figma도 이 원본으로 만든다. 사람이 결정하고 AI가 실행 · 검증하는 방식을 시험하는 실험이기도 하다.

자세한 방향은 [vision.md](vision.md)에 있다.

## 어디까지 했나

컴포넌트 11개를 넣은 `react-ui` 2.0.0까지 배포했다. 2026-12-31에 커밋 하나로 새로 시작한 저장소다. 그 전의 커밋과 PR 기록은 비공개 보관 저장소(`design-source-archive`)에 있다.

| 영역                                                                                | 상태                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 토큰                                                                                | 원색 112개, 의미 95개(색 27개는 라이트 · 다크 값). Figma 변수와 같음                                                                                                                                                                       |
| Figma                                                                               | 변수(Light · Dark), 텍스트 스타일 9개, Button 84개, IconButton 84개, 새 컴포넌트 9종 147개, 같은 틀로 정리한 화면(목록 · 비교 · 사용 예시 · 공통), 문서(Specs) 70개                                                                        |
| Button                                                                              | 4단계(명세 → 코드 → Figma → 비교)와 디자인 수정을 마침. 문서는 `review`. 스크린리더 확인은 "다음 과제"로 미룸                                                                                                                              |
| IconButton                                                                          | 4단계를 마침. Button과 색 · 라인이 같은지 테스트로 비교. 문서는 `review`(스크린리더 확인 전)                                                                                                                                               |
| Label · Input · Textarea · Checkbox · Radio · Select · Accordion · Dialog · Tooltip | 4단계를 마침. 문서는 `review`(스크린리더 확인 전)                                                                                                                                                                                          |
| Storybook                                                                           | md 문서, 실시간 코드, 전체 예시를 보여주는 공용 Docs 페이지 완료. 화면마다 복사할 코드(Code 탭)와 그 코드의 타입 검사. 설치 안내는 패키지가 기본                                                                                           |
| 가이드 사이트                                                                       | 첫 화면(소개 · 설치 · 색 바꿔 보기 · 컴포넌트 목록)과 시작하기 · 개별 설치 · 파운데이션 5개 · 테마 · 규칙 · 컴포넌트 11개 · 기여하기. md 원본을 그대로 보여주고 실제 컴포넌트를 넣음. https://noah-eunsoo.github.io/design-source/ 에 공개 |
| pilot                                                                               | `react-ui` 2.0.0의 컴포넌트 11개를 모두 사용. 복사본 없음                                                                                                                                                                                  |
| 자동 검사                                                                           | PR마다 9가지 검사 실행                                                                                                                                                                                                                     |
| 배포                                                                                | `@noah-eunsoo/react-ui` 2.0.0, `tokens` 1.2.0, `react-button` 1.2.0(마지막)을 GitHub Packages에 비공개로 배포                                                                                                                              |

### 1.0.0 배포 결과 (2026-12-31)

- **배포한 것:** `react-ui` 1.0.0, `tokens` 1.1.1, `react-button` 1.2.0
- **확인한 것:** npm과 pnpm으로 설치, 설치형 복사(파일 5개)와 빌드, 공개된 가이드 사이트와 Storybook
- **예상과 다른 것:** `react-button`을 설치해도 "더 이상 쓰지 않음" 경고가 나오지 않는다. GitHub Packages가 이 표시(`deprecated`)를 저장하지 않기 때문이다. 패키지 설명과 README의 안내는 보인다. 옮기는 방법은 문서로 알린다([releasing.md](releasing.md))

### 1.1.0 배포와 pilot 전환 결과 (2026-12-31)

- **배포한 것:** `react-ui` 1.1.0(IconButton 추가). `tokens`와 `react-button`은 그대로다
- **확인한 것:** React 18과 19에 설치, 공개된 가이드 사이트의 IconButton · 기여하기 페이지와 Storybook
- **pilot 전환:** 버전을 올리고 import만 바꾼 뒤 복사본(파일 5개)을 지웠다([pilot PR #3](https://github.com/noah-eunsoo/design-source-pilot/pull/3)). 라이트 · 다크 · 좁은 화면에서 모양과 키보드 동작이 전과 같다
- **쉽게 바꿀 수 있었던 이유:** 복사본의 속성 이름이 패키지와 같았다. 달라진 것은 루트의 `data-ds-local`이 `data-ds`로 바뀐 것뿐이다
- **확인하지 못한 것:** 스크린리더

## 1.2.0 배포와 pilot 결과 (2026-12-31)

- **배포:** `react-ui` 1.2.0, `tokens` 1.2.0. 새 앱에 설치하는 검사와 가이드 사이트 · Storybook 공개까지 확인했다
- **pilot:** 컴포넌트 11개를 메모 화면에 모두 썼다([pilot PR #4](https://github.com/noah-eunsoo/design-source-pilot/pull/4))
- **개별 설치:** 11개를 각각 새 폴더에 복사해 타입 검사와 빌드를 했다. 크기와 스타일이 라이트와 다크에서 패키지와 같다
- **고친 것(1.2.1):** 삭제 확인 버튼의 안내가 Button과 Dialog 문서에서 달랐다. 되돌리기 어려운 동작은 `danger`로 맞췄다. Dialog를 연 버튼이 사라질 때의 예시를 사용법에 더했다
- **확인하지 못한 것:** 스크린리더, 실제 터치 기기

## 1.2.1과 1.3.0 배포 결과 (2026-12-31)

- **1.2.1:** 개발 · 퍼블리싱 문서, 새 가이드 사이트. 설치 검사와 사이트 공개까지 확인했다
- **1.3.0:** 복사 명령. 레지스트리에서 설치해 11개를 모두 복사하고 타입 검사와 빌드를 했다. 이유를 적지 않거나 이미 있는 이름이면 멈춘다

## 2.0.0 배포와 pilot 전환 결과: 속성 이름 정리 (2026-12-31)

- **이유:** `value` · `type` · `title` · `open` · `required` · `onClose`가 HTML이나 다른 컴포넌트와 다른 뜻으로 쓰였다. 바뀐 이름은 [속성 규칙](guidelines/props.md)에 있다
- **방법:** 옛 이름을 남기지 않고 한 번에 바꾼다(사람이 결정)
- **Figma와 코드의 비교:** 토큰 207개가 라이트와 다크에서 같다. 컴포넌트 모양 315개의 크기와 색을 재서 28개의 차이를 고치고, 다시 재서 차이가 없는 것을 확인했다. 글자 너비는 그리는 방식이 달라 1~2px 다를 수 있다. 이 비교는 자동 검사에 들어 있지 않다
- **배포:** `react-ui` 2.0.0. `packages/react-button`은 함께 배포되지 않게 저장소에서 지웠다([releasing.md](releasing.md)의 "알아 둘 것"). 설치 검사와 사이트 공개까지 확인했다
- **pilot 전환:** 1.2.0에서 2.0.0으로 올렸다([pilot PR #5](https://github.com/noah-eunsoo/design-source-pilot/pull/5)). 고친 코드는 4줄이다. 버전만 올리고 타입 검사를 하면 고칠 컴포넌트 3개가 모두 오류로 나온다
- **전과 후의 비교:** 라이트 · 다크, 너비 375 · 1280px의 화면 16장이 픽셀까지 같고, 키보드 동작과 포커스 위치도 같다
- **확인하지 못한 것:** 스크린리더, 실제 휴대폰

## 배포 방향 (2026-12-29 결정)

자세한 내용은 [vision.md](vision.md) 5장에 있다.

- **기본:** 모든 React 컴포넌트를 `@noah-eunsoo/react-ui` 하나로 쓴다(2026-12-31 변경). 토큰은 함께 설치된다. 그대로 쓰거나 감싸서 쓴다.
- **개별 설치(설치형):** 패키지로 해결되지 않으면 shadcn 방식으로 복사해 다른 이름의 컴포넌트를 만든다. 서비스에 맞춘 커스텀에도 쓴다(2026-12-31 변경).
- **역기여:** 좋은 변형은 이슈로 받아 검토하고, 받기로 하면 원본에서 다시 만든다.

## 첫 목표: Button으로 한 바퀴

아코디언은 한 바퀴를 완성한 다음에 만든다. 역기여 시연은 한 사람이 서비스 팀과 디자인 시스템 팀 역할을 번갈아 맡는다.

1. 패키지 배포
2. Button Figma 컴포넌트 제작과 코드 비교
3. pilot 저장소(`design-source-pilot`)에서 패키지 설치 · 사용
4. pilot에서 IconButton을 설치형으로 복사해서 제작
5. design-source에 역기여 이슈 작성
6. 검토 후 명세 → 코드 → Figma → 비교로 반영하고 버전 올림
7. pilot에서 업데이트하고 복사본 삭제

## 디자인 수정 (pilot 전에)

한 바퀴의 3단계(pilot)로 가기 전에 Button 디자인을 바꾼다. 단계마다 PR을 따로 만든다.

- [x] 1단계. Button 색 · 모양 · 포커스: 하늘색(#57BBEB) 배경과 남색(#051766) 글자, 알약 모양, 바깥 4px 라인(hover · focus), 누르는 동안 남색(#304F9F) 배경에 흰 글자(두 모드 같음), 전환(누를 때 0.2초 · 뗄 때 즉시 · 라인 0.1초), 회색 비활성, `aria-disabled`와 `onDisabledClick`, secondary 테두리 2px
- [x] 2단계. 다크 모드 토큰(`color.dark.json`): 짙은 남색(#0B1020) 배경, 라이트를 뒤집은 라인, primary는 라이트와 같음. `data-theme="dark"`일 때만 켜짐
- [x] 3단계. Figma 반영: 변수에 Light · Dark 모드, Button 84개(aria-disabled 추가), 라이트와 다크를 나란히 둔 비교 화면, md 원문 문서. 버튼은 하나이고 변수 모드로 라이트와 다크를 바꾼다
- [x] 4단계. 문서 정리. 1.1.0은 저장소를 옮긴 뒤 2026-12-31에 배포했다. `react-button`이 새 토큰(`color.border.focus-gap`, `color.text.on-pressed`, `border-width.strong` 등)을 쓰므로 `peerDependencies`의 `@noah-eunsoo/tokens`가 `^1.1.0`이어야 한다. 미리 올리면 아직 없는 버전을 찾다가 설치가 실패하므로, 버전 PR을 만들 때 스크립트가 함께 올린다. 버전 PR은 저장소를 옮기면 새로 만들어진다

## 앞으로 할 일

괄호 안은 한 바퀴의 단계다.

- [x] 1. 방향 문서(`vision.md`, `CLAUDE.md`, `status.md`) PR 확인 후 머지
- [x] 2. props.json 검증 규칙(JSON Schema)과 Button의 `data-*` 속성 추가
- [x] 3. npm 패키지 구조와 빌드: `tokens`, `react-button`, 코어의 React 금지 검사 (1 준비)
- [x] 4. 버전 관리(Changesets)와 배포 CI, 첫 배포 1.0.0 (1)
  - [x] 소유자와 저장소 이름을 스크립트 하나로 바꾸기 ([moving.md](moving.md))
  - [x] Actions가 만든 버전 PR에서 승인 버튼을 누르면 CI(`check`)가 실행되는 것 확인
  - [x] README와 docs/theming.md의 설치 안내를 npm 패키지 기준으로 변경
- [x] 5. Button Figma 제작과 비교 (2)
  - [x] 문서에서 만드는 화면: 공통 "사용 방법", Button "사용 예시"
  - [x] md 원문을 Figma Specs로 넣기 (Button 4종, 공통 규칙)
- [x] 7. pilot 저장소(`design-source-pilot`, 공개)를 만들고 패키지 설치 · 사용. 보라색 브랜드를 입힌 메모 화면 (3)
- [x] 8. 설치형 전환과 IconButton (4)
  - [x] 레지스트리를 비공통용 설치형으로 전환: 항목은 Button 하나, 위치는 `src/design-system/local/`, 빠진 파일 검사. `tokens` · `fonts` · `theme` · `update` 항목은 삭제(npm 패키지가 대신함)
  - [x] pilot에서 Button을 복사해 IconButton 제작. 써 본 뒤 고정된 상태의 아이콘을 빗금 친 핀에서 채워진 핀으로 바꿈
- [x] 8-1. React 컴포넌트를 `@noah-eunsoo/react-ui` 하나로 합치기 (IconButton보다 먼저)
  - [x] `react-ui`가 `components/`를 모아 빌드, `react-button`은 `react-ui`의 Button을 내보내고 안내, 검사와 설치형 맞추기
  - [x] 배포(2026-12-31): `react-ui` 1.0.0, `tokens` 1.1.1, `react-button` 1.2.0. 결과는 위의 "1.0.0 배포 결과"
  - [x] pilot을 `react-ui`로 바꾸기
- [x] 9. 역기여 절차를 만들고([contributing.md](contributing.md)) IconButton 이슈 작성 (5): [이슈 #7](https://github.com/noah-eunsoo/design-source/issues/7)
- [x] 10. 검토하고 명세 → 코드 → Figma → 비교로 다시 만들어 버전 올림 (6)
  - [x] 새 컴포넌트로 추가하기로 결정하고, 명세 → 코드 → Figma → 비교까지 마침
  - [x] Figma의 설치 명령 문구를 `react-ui`로 맞춤 (Button Specs와 "사용 예시" 화면)
  - [x] 배포(2026-12-31): `react-ui` 1.1.0. 결과는 위의 "1.1.0 배포와 pilot 전환 결과"
- [x] 11. pilot에서 업데이트하고 복사본 삭제 (7). 이슈 #7을 닫음
- [x] 12. 아코디언: 순수 TypeScript 코어 + React 코드 (한 바퀴 이후). 설치형으로 복사하면 코어는 `src/design-system/local/<이름>/core/`에 들어간다

## 다음 과제

첫 한 바퀴에는 넣지 않기로 한 일이다(2026-12-31 결정). 아직 만들지 않았다.

- [ ] Select의 펼친 목록 직접 보기: 운영체제가 그려서 자동으로 확인할 수 없다. macOS · Windows · 휴대폰
- [ ] `showsRing`을 서비스에 공개: 지금 포커스 라인이 보이는지 알려 주는 함수. 새 기능이라 다음 minor에 넣는다. 지금은 `click` 이벤트의 `detail`이 0인지로 키보드인지 구분한다([Dialog 사용법](../components/dialog/usage.md#연-버튼이-사라질-때))
- [ ] 초기화 명령: 테마 템플릿 복사, 린트와 AI 규칙 연결을 한 번에
- [ ] 서비스용 린트 패키지: HTML `<button>` 직접 사용, 값 하드코딩 막기
- [x] 복사 명령: 새 이름 · 이유 · 이슈를 받아 이름과 파일 머리, `data-ds-local`을 자동으로 바꾸기. `react-ui` 1.3.0에 넣었다
- [ ] 버전 태그 자동화: 설치형의 메이저별 태그(`react-ui-v1`)를 배포할 때 옮기기
- [x] IconButton 툴팁: 뜻을 알기 어려운 아이콘에 설명을 보여 주기. Tooltip 컴포넌트로 감싼다
- [ ] 가이드 사이트의 체크리스트: md의 네모 칸에 이름이 없어 접근성 검사(axe)에 걸린다
- [ ] 스크린리더로 컴포넌트 11개 확인: VoiceOver(macOS)와 NVDA(Windows). 아직 하나도 하지 않았다. VoiceOver까지 확인하면 그 컴포넌트의 문서를 `review`에서 `stable`로 바꾼다

## 결정한 것

| 결정                       | 내용                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 컴포넌트 구분 속성         | `data-ds="button"` 사용. 상태는 `data-ds-state`, 설치형 복사본은 `data-ds-local`                                                                                                                                    |
| 패키지 소유와 이름         | 개인 계정. `@noah-eunsoo/react-ui`처럼 프레임워크를 표시. 토큰처럼 무관한 것은 표시하지 않음                                                                                                                        |
| React 패키지는 하나        | 모든 컴포넌트를 `react-ui`에 넣는다. 설치와 업데이트가 쉽지만 버전이 함께 오른다([vision.md](vision.md#왜-패키지-하나인가))                                                                                         |
| 코어 배포                  | 지금은 `react-ui`에 포함. Angular를 시작할 때 `@noah-eunsoo/core` 하나로 배포([vision.md](vision.md#코어-규칙))                                                                                                     |
| 폴더 구조                  | `components/<이름>/` 아래에 `core/`, `react/`를 두고 `packages/react-ui`가 모아서 빌드한다                                                                                                                          |
| 상태가 있는 첫 컴포넌트    | 아코디언. 순수 TypeScript 코어 + React 연결부. Angular는 나중에                                                                                                                                                     |
| 코어와 연결부의 버전       | 같은 컴포넌트끼리 같은 번호                                                                                                                                                                                         |
| `button.state.ts` 위치     | Button의 React 코드 안. 상태를 기억하지 않는 계산 함수 하나라서 패키지로 빼지 않는다                                                                                                                                |
| 시작 버전                  | 1.0.0. 0.x는 `npm update`가 0.1.0에서 0.2.0으로 올려 주지 않는다                                                                                                                                                    |
| 버전 PR                    | GitHub Actions가 만든다. 머지는 사람이 한다                                                                                                                                                                         |
| 머지                       | AI는 PR까지 만들고 머지는 사람이 한다. 버전 PR도 같다                                                                                                                                                               |
| 문서 `stable` 기준         | Figma 비교와 접근성 확인까지 마친 뒤. 지금 환경에서 할 수 없는 항목(NVDA)은 "확인 전"으로 남긴다                                                                                                                    |
| 버전 PR의 CI               | Actions가 만든 PR의 CI는 승인을 기다린다(첫 배포에서 확인). 사람이 "Approve workflows to run"을 누른다. 별도 토큰은 만들지 않는다                                                                                   |
| 복사본의 HTML `<button>`   | `local/`에 있고 머리 정보를 갖춘 파일만 허용. 나머지 린트 규칙은 똑같이 적용                                                                                                                                        |
| 메이저별 고정 시점         | 태그(`react-ui-v1`)가 그 메이저의 마지막 배포를 가리킨다                                                                                                                                                            |
| 복사본 머리 정보           | 원본 버전 · 이유 · 이슈를 적는다. 복사 명령이 채우고, 이유나 이슈가 없으면 멈춘다. shadcn으로 가져왔으면 직접 채운다                                                                                                |
| Button 색                  | 배경 sky, 글자 · 포커스 navy. 단색만 쓴다. 서비스가 쓰던 `blue` 원색은 이름을 지키려고 남긴다                                                                                                                       |
| Button 모양                | 알약 모양. `radius.pill`을 쓰고 `radius.control`(8px)은 바꾸지 않는다                                                                                                                                               |
| 포커스 표시                | 모든 컴포넌트가 바깥 4px에 띠 → 선 → 띠로 그린다. 둘레에 4px 여유가 필요하다([common.md](guidelines/common.md))                                                                                                     |
| Button hover · pressed     | hover는 포커스와 같은 라인. pressed는 남색(#304F9F) 배경에 흰 글자이고 danger만 진한 빨강 유지. 두 모드 같음                                                                                                        |
| hover와 포커스             | 모든 컴포넌트가 hover에 포커스와 같은 라인을 쓰고 배경을 바꾸지 않는다. 라인은 `:focus-visible`, hover는 마우스를 쓰는 기기에만. 코드로 옮긴 포커스는 `focusWithRing`으로 정한다([common.md](guidelines/common.md)) |
| Checkbox · Radio의 선택    | 배경을 칠하지 않고 아이콘만 보인다                                                                                                                                                                                  |
| Dialog 버튼                | 왼쪽 `secondary`, 오른쪽 `primary`. 되돌리기 어려운 동작이면 오른쪽은 `danger`                                                                                                                                      |
| 비활성 두 가지             | `disabled`는 포커스를 받지 않는다. `aria-disabled`는 포커스를 받고, 클릭을 막고, `onDisabledClick`으로 이유를 안내한다                                                                                              |
| 다크 모드                  | `data-theme="dark"`를 붙였을 때만 켠다. 기기 설정은 서비스가 원할 때 따르게 한다([theming.md](theming.md#다크-모드)). 배경은 회색 대신 짙은 남색                                                                    |
| Figma의 다크 모드          | 버튼은 하나만 두고 프레임의 변수 모드(Light · Dark)로 바꾼다. 다크용 컴포넌트를 따로 만들지 않는다                                                                                                                  |
| 새 컴포넌트의 바탕         | 폼과 Dialog는 HTML 요소, Accordion과 Tooltip은 `core/`에 상태 로직을 두고 직접 만든다. W3C 패턴과 다른 점은 a11y.md에 이유와 함께 적는다                                                                            |
| Label과 입력칸             | 따로 만든다. 묶은 TextField는 만들지 않는다                                                                                                                                                                         |
| IconButton                 | Button에 넣지 않고 새 컴포넌트로 추가. 이름 속성은 `label`(필수). 상태가 바뀌면 아이콘과 이름을 함께 바꾼다([이슈 #7](https://github.com/noah-eunsoo/design-source/issues/7))                                       |
| Button과 IconButton의 코드 | 두 벌로 둔다. 폴더 하나만 복사해도 동작해야 하기 때문이다. 색과 라인이 어긋나면 테스트(`SameAsButton`)가 실패한다                                                                                                   |
| 전환                       | 색은 누를 때 0.2초, 뗄 때 즉시. 라인은 0.1초. 동작 줄이기 설정에서는 끈다. 모든 컴포넌트가 따른다([common.md](guidelines/common.md#모션))                                                                           |
| 개별 설치의 방법           | `react-ui`의 복사 명령을 먼저 안내하고 shadcn도 남긴다. shadcn은 이름을 바꿔 주지 못하고, 이미 쓰는 명령을 없애지 않기 위해서다                                                                                     |
| 개별 설치의 조건           | 서비스에서만 쓰더라도 이슈를 먼저 만들고 다른 이름을 붙인다. 왜 복사했는지 디자인 시스템 팀이 알아야 한다                                                                                                           |
| 쌓임 순서                  | `z-index` 토큰을 만들지 않는다. Dialog와 Tooltip은 브라우저의 맨 위 층에 그린다([common.md](guidelines/common.md#쌓임-순서))                                                                                        |

## 정해야 할 것

| 결정                                | 언제까지         | 추천                                                                                                                                        |
| ----------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 브랜드 팔레트(`color.brand.*`) 추가 | 서비스가 늘기 전 | 의미 토큰이 `sky` · `navy` 대신 `brand`를 참조하게 한다. 서비스는 이름과 값이 어긋나지 않게 색을 바꿀 수 있다. 토큰 구조 변경이라 따로 결정 |

## 사람이 직접 해야 하는 일

토큰은 AI가 입력하지 않는다.

- [x] **4번 전:** design-source 설정 → Actions → General에서 "Allow GitHub Actions to create and approve pull requests" 켜기
- [x] **5번 전:** Claude에서 Figma 다시 로그인
- [x] **7번 전:** GitHub **classic** 토큰을 `read:packages` 권한만으로 만들어 Mac의 `~/.npmrc`에 넣기
- [ ] **pilot의 CI를 만들 때:** 패키지마다 설정의 "Manage Actions access"에 pilot 저장소를 읽기로 추가. 그러면 pilot의 CI는 별도 토큰 없이 설치한다

## 다시 시작할 때

- **Storybook:** 저장소 루트에서 `npm run dev`를 실행하면 http://localhost:6006 에서 볼 수 있다.
