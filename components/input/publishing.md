---
component: input
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-169' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Input — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Input만의 것을 적는다.

## 특징

- 요소 하나로 그린다. 감싸는 요소가 없다.
- **[Textarea](../textarea/publishing.md)가 짝이다.** 색, 테두리, 라인이 같다.

## DOM 구조

```html
<input
  data-ds="input"
  data-size="md"
  data-ds-state="invalid"
  id="email"
  type="email"
  aria-invalid="true"
/>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 감싸는 요소를 두지 않는다

- **규칙:** 아이콘이나 단위를 안에 넣지 않는다.
- **이유:** 요소 하나면 `className`과 `id`가 모두 같은 곳에 들어가 쓰기 쉽다.
- **구현 방법:** 필요하면 서비스가 바깥에서 감싼다.

## 레이아웃

### 높이를 고정한다

- **규칙:** 높이는 `size.control.*`, 좌우 여백은 `spacing.inset.*`이고 위아래 여백은 0이다.
- **이유:** 같은 `size`의 Button, Select와 한 줄에 놓았을 때 높이가 맞아야 한다.
- **구현 방법:** `box-sizing: border-box`라서 너비를 정해도 여백이 밖으로 나가지 않는다.

### 너비는 브라우저의 기본값이다

- **규칙:** `fullWidth`일 때만 `width: 100%`다.
- **이유:** [공통 규칙](../../docs/guidelines/common.md#가로-꽉-채우기-fullwidth)을 따른다.
- **구현 방법:** `max-width: 100%`가 있어 좁은 부모에서는 줄어든다.

## 스타일 규칙

### 테두리는 안쪽 그림자다

- **규칙:** `border`를 쓰지 않는다.
- **이유:** 오류일 때 두께가 1px에서 2px로 바뀌어도 글자가 밀리지 않아야 한다.
- **구현 방법:** `box-shadow`에 안쪽 테두리와 바깥 띠를 함께 적는다. 상태는 `--_border`(색)와 `--_width`(두께)만 바꾼다. 고대비 모드에서만 진짜 `border`를 켠다.

### 읽기 전용에는 hover 라인을 그리지 않는다

- **규칙:** hover 선택자에 `:enabled:read-write`를 붙인다.
- **이유:** 입력할 수 없는 칸이 반응하면 입력할 수 있는 것으로 보인다.
- **구현 방법:** 키보드 포커스에는 라인이 나온다. 포커스는 받기 때문이다.

### 예시 글자(placeholder)의 색을 직접 정한다

- **규칙:** `opacity: 1`을 함께 둔다.
- **이유:** Firefox는 기본으로 흐리게 그린다. 흐려지면 대비가 부족해진다.
- **구현 방법:** `color.text.subtle`을 쓰고, 비활성이면 `color.text.disabled`를 쓴다.

### 비활성 색을 Safari에서도 맞춘다

- **규칙:** 비활성 글자에는 `-webkit-text-fill-color`와 `opacity: 1`을 함께 둔다.
- **이유:** Safari가 비활성 글자를 따로 흐리게 그린다.
- **구현 방법:** 토큰은 `color`와 같은 `color.text.disabled`다. 고대비 모드에서는 둘 다 `GrayText`로 바꾼다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Input에는 아래가 있다.

| 바꾸고 싶은 것           | 되나        | 방법 또는 이유                                                                        |
| ------------------------ | ----------- | ------------------------------------------------------------------------------------- |
| 너비                     | 된다        | `className`이나 `style`의 `width`, 또는 `fullWidth`                                   |
| 높이                     | **안 된다** | `size`로 고른다. 직접 바꾸면 옆의 버튼과 어긋난다                                     |
| `border`로 테두리 바꾸기 | **안 된다** | 그림자로 그린 테두리와 겹쳐 두 줄이 된다. `[data-ds='input']` 안에서 색 토큰을 바꾼다 |

## 고칠 때 주의할 점

- [ ] Textarea의 같은 스타일도 고쳤다
- [ ] iPhone은 글자가 16px보다 작은 칸을 누르면 화면을 확대한다. 글자 크기를 바꿨다면 [design.md](design.md#크기별-치수)를 고쳤다
