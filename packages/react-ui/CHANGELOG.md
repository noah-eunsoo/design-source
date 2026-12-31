# @noah-eunsoo/react-ui

## 1.1.0

### Minor Changes

- ac97663: IconButton: 아이콘만 있는 버튼을 추가했습니다. 닫기, 삭제, 고정처럼 아이콘만으로 뜻이 통하는 동작에 씁니다.

  - `icon`과 `label`은 필수입니다. `label`은 화면에 보이지 않고 스크린리더가 읽는 이름입니다.
  - `variant`, `size`, 비활성, 처리 중의 모양과 동작은 Button과 같습니다. Button은 바뀌지 않았습니다.
  - 설치형으로 복사해 만든 IconButton이 있으면, import를 바꾸고 복사본을 지우세요. 루트의 속성은 `data-ds-local`에서 `data-ds="icon-button"`으로 바뀝니다.

## 1.0.0

### Major Changes

- b1e7092: 첫 배포. 모든 React 컴포넌트를 이 패키지 하나로 씁니다. 지금은 Button이 들어 있고, `@noah-eunsoo/react-button` 1.1.0과 모양 · 동작 · 속성이 같습니다.

  - 디자인 토큰(`@noah-eunsoo/tokens`)이 함께 설치됩니다. 토큰, 폰트, 테마 템플릿은 `@noah-eunsoo/react-ui/tokens.css`, `/fonts.css`, `/theme.example.css`로 씁니다.
  - `react-button`에서 옮길 때는 패키지와 import 이름만 바꿉니다. `theme.css`와 `data-ds` 선택자는 그대로 둡니다.

### Patch Changes

- Updated dependencies [8d7fbef]
  - @noah-eunsoo/tokens@1.1.1
