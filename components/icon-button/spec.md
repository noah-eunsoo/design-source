---
component: icon-button
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=88-351' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# IconButton — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

글자 없이 **아이콘만으로 동작을 실행**하게 한다(닫기, 삭제, 고정 등). 좁은 곳이나 같은 동작이 목록에서 반복되는 곳에 쓴다. 글자를 둘 자리가 있으면 [Button](../button/usage.md)을 쓴다. 이동은 링크(`<a>`)를 쓴다.

## Button과 다른 점

누르기, 비활성, 처리 중, 모션, 색, 라인은 **Button과 같다**. 원본은 [Button 명세](../button/spec.md#동작)이고, 여기에는 다른 점만 적는다. Button을 바꾸면 IconButton도 함께 바꾼다. 두 컴포넌트의 색과 라인이 같은지는 테스트(`SameAsButton`)가 검사한다.

|                         | Button                   | IconButton                                            |
| ----------------------- | ------------------------ | ----------------------------------------------------- |
| 내용                    | 글자와 앞뒤 아이콘(선택) | 아이콘 하나(`icon`, 필수)                             |
| `label`                 | 화면에 보이는 글자       | 화면에 보이지 않는 이름. 필수                         |
| 모양                    | 알약. 너비는 글자에 맞춤 | 원. 너비와 높이가 같다                                |
| `iconStart` · `iconEnd` | 있음                     | 없음                                                  |
| `fullWidth`             | 있음                     | 없음                                                  |
| `loading`               | 글자 자리에 스피너       | 아이콘 자리에 스피너. 이름은 "`label` `loadingLabel`" |

## 종류와 크기

| prop      | 값           | 설명                                                                                                             |
| --------- | ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `variant` | `primary`    | 화면의 주요 동작. 한 영역에 하나만 둔다                                                                          |
|           | `secondary`  | 보조 동작. 흰 배경 + 테두리                                                                                      |
|           | `ghost`      | 낮은 강조(목록, 툴바, 카드 안 동작). 배경 · 테두리 없음                                                          |
|           | `danger`     | 되돌리기 어려운 동작. 확인 단계와 함께 쓴다                                                                      |
| `size`    | `sm`         | 32px. 표 · 목록 · 툴바처럼 촘촘한 곳                                                                             |
|           | `md`         | 40px. 기본                                                                                                       |
|           | `lg`         | 48px. 모바일 주요 동작                                                                                           |
| `state`   | (Figma 전용) | `default` · `hover` · `pressed` · `focus` · `disabled` · `aria-disabled` · `loading`. 코드는 CSS 상태와 prop으로 |

## 동작

### 이름 (`label`)

- `label`은 필수다. 화면에 글자가 없어서, 없으면 스크린리더 사용자가 무슨 버튼인지 알 수 없다. 빠뜨리면 타입 검사가 실패한다.
- 코드는 `label`을 `aria-label`로 넣는다. 서비스가 `aria-label`을 따로 넘겨도 `label`을 쓴다.

### 상태가 바뀌는 동작

- 고정 ↔ 고정 풀기처럼 누를 때마다 바뀌는 동작은 **`icon`과 `label`을 함께 바꾼다.** 아이콘은 지금 상태를, 이름은 누르면 일어날 동작을 나타낸다(고정됨: 채워진 핀, "고정 풀기").
- `aria-pressed`는 함께 쓰지 않는다. "고정 풀기, 눌림"처럼 헷갈리게 읽힌다.

### 처리 중 (`loading`)

- 아이콘 대신 같은 크기의 스피너를 보인다. 버튼 크기는 바뀌지 않는다.
- 이름은 "삭제 처리 중"처럼 `loadingLabel`이 뒤에 붙는다.

### 크기

- 부모가 좁아도 줄어들지 않고 원을 유지한다.

### 확장

- Button과 같다. 루트에 `data-ds="icon-button"`을 붙인다. Button에 맞춘 서비스 스타일(`[data-ds='button']`)은 적용되지 않는다.

### 이번에 넣지 않은 것

- **툴팁:** 이 컴포넌트에 넣지 않는다. 설명을 보여 주려면 [Tooltip](../tooltip/usage.md)으로 감싼다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] 4 variant × 3 size × 7 상태가 Storybook과 Figma에 모두 있다 (Figma Variant 84개)
- [x] 의미 토큰 CSS 변수만 쓰고, 컴포넌트 폴더 밖의 저장소 경로에 의존하지 않는다
- [x] 색 · 테두리 · 라인 · 모션이 모든 variant × size × 상태에서 Button과 같다 (라이트 · 다크, `SameAsButton`)
- [x] 크기가 32 · 40 · 48px 원이고, 좁은 부모에서도 줄지 않으며, `loading`에서도 같다
- [x] `icon`이나 `label`이 없으면 타입 검사가 실패한다
- [x] `disabled` · `aria-disabled` · `loading`에서 `onClick`과 폼 제출, 부모로 가는 클릭을 막고, `onDisabledClick`은 `aria-disabled`에서만 실행된다
- [x] `type` 기본값이 `button`이다
- [x] `className` · `style` · `ref`와 나머지 속성이 루트에 전달되고, `data-ds*`와 `aria-label`은 서비스가 넘겨도 바뀌지 않는다
- [x] 상태 로직(`icon-button.state.ts`)이 화면 코드와 분리되어 있다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
