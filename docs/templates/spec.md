---
component: <component-name>
doc: spec
figma: '' # Figma 컴포넌트 링크
owner: '' # 담당자
status: draft # draft | review | stable | deprecated
---

# <Component Name> — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

<!-- 이 컴포넌트가 해결하는 문제와 쓰는 상황을 한두 문장으로 -->

## 종류와 크기

<!-- props.json의 enum 값과 같은 이름을 쓴다 -->

| prop | 값  | 설명 |
| ---- | --- | ---- |
|      |     |      |

## 동작

<!-- 클릭·키보드·로딩·비활성 등 상태에 따른 동작. 예외 케이스 포함 -->

## 완료 기준 체크리스트

- [ ] props.json이 vision.md의 "props.json 규칙"과 [속성 규칙](../guidelines/props.md)을 따른다
- [ ] design.md의 상태 표에 있는 모든 상태가 코드(Storybook)와 Figma에 있다
- [ ] 색상·간격·폰트에 의미 토큰 CSS 변수만 쓴다 (값 직접 사용 없음)
- [ ] 컴포넌트 폴더 밖의 저장소 경로에 의존하지 않고, 필요한 것은 패키지의 `package.json`에 의존성으로 선언했다
- [ ] `className`, `style`로 확장할 수 있다
- [ ] 루트에 `data-ds` · `data-variant` · `data-size` · `data-ds-state`가 있고, 서비스가 넘긴 `data-state`는 유지된다
- [ ] 상태 로직이 화면 코드와 파일로 분리되어 있다
- [ ] a11y.md의 체크리스트를 통과한다
- [ ] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] usage.md, development.md, publishing.md를 작성했다 (코드 완성 후)
- [ ] Storybook Docs 페이지(`tags: ['autodocs']`, `parameters.dsComponent`)에 md 6종 · Playground · 전체 예시가 보인다
- [ ] Figma 비교(4단계)와 접근성 확인이 끝나면 md 6종의 frontmatter `status`를 `stable`로 바꾼다
