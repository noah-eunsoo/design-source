---
component: button
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=39-567' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Button — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 항목마다 **규칙 → 이유 → 구현 방법** 순서로 적는다.
>
> 치수와 색의 값은 [design.md](design.md), 코드 동작은 [development.md](development.md), 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다.

## 특징

- 테두리 두께가 달라도, 처리 중이 되어도 **버튼의 크기가 바뀌지 않는다.**
- 종류와 크기는 값만 바꾸고, 그리는 규칙은 `.root` 한 곳에만 있다.
- hover와 포커스 라인은 버튼 **바깥**에 그려서 자리를 차지하지 않는다.

## DOM 구조

```html
<button
  data-ds="button"
  data-variant="primary"
  data-size="md"
  data-ds-state="loading"
  type="button"
>
  <span class="content">
    <span class="icon" aria-hidden="true"><!-- iconStart --></span>
    <span class="label">저장</span>
    <span class="icon" aria-hidden="true"><!-- iconEnd --></span>
  </span>
  <!-- 아래 둘은 loading일 때만 -->
  <span class="spinner" aria-hidden="true"><!-- loader-circle --></span>
  <span class="srOnly"> 처리 중</span>
</button>
```

위의 클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다. 부분의 뜻은 [design.md](design.md#구조-anatomy)에 있다.

### 내용을 `content`로 한 번 더 감싼다

- **규칙:** 아이콘과 글자를 `<button>` 바로 아래에 두지 않는다.
- **이유:** 처리 중일 때 아이콘과 글자를 한꺼번에 감추면서 자리는 남겨야 한다.
- **구현 방법:** `[aria-busy='true'] .content`에 `opacity: 0`을 준다. `display: none`은 너비가 줄고, `visibility: hidden`은 이름에서도 빠지므로 쓰지 않는다.

### 스피너는 내용 위에 겹친다

- **규칙:** 스피너가 글자 옆에 자리를 차지하지 않게 한다.
- **이유:** 처리 중이 되어도 너비가 바뀌지 않아야 한다.
- **구현 방법:** `.root`는 `position: relative`, `.spinner`는 `position: absolute; inset: 0`이고 가운데로 정렬한다.

## 레이아웃

### 높이는 고정하고 위아래 여백은 두지 않는다

- **규칙:** 높이는 `size.control.*`로 정한다. 위아래 `padding`은 0이다.
- **이유:** 아이콘이 있어도 없어도 높이가 같아야 한다.
- **구현 방법:** `height: var(--_height)`에 `align-items: center`로 가운데에 둔다.

### 테두리가 두꺼워진 만큼 좌우 여백을 줄인다

- **규칙:** `variant`를 바꿔도 너비가 같다.
- **이유:** `secondary`만 테두리가 2px이라, 그대로 두면 다른 종류보다 너비가 커진다.
- **구현 방법:** `padding: 0 calc(여백 + 기본 테두리 두께 - 지금 테두리 두께)`. 테두리가 없어 보이는 종류도 투명하거나 배경과 같은 색의 테두리를 둔다.

### 글자는 한 줄로 두고 넘치면 말줄임한다

- **규칙:** 부모보다 넓어지지 않고 줄도 바꾸지 않는다. 글자의 **세로는 자르지 않는다.**
- **이유:** 줄 높이가 글자보다 낮아서, 세로까지 자르면 g · y의 아래쪽이 잘린다.
- **구현 방법:** `.root`에 `max-width: 100%`와 `white-space: nowrap`을 준다. `.content`와 `.label`에는 `min-width: 0`을 주어 줄어들 수 있게 한다. `overflow: clip`을 지원하면 가로만 자르고, 지원하지 않으면 `overflow: hidden`을 쓴다.

### `fullWidth`면 부모 너비를 채운다

- **규칙:** 기본은 내용에 맞는 너비(`inline-flex`)이고, `fullWidth`면 `display: flex; width: 100%`다.
- **이유:** 너비 규칙은 [공통 규칙](../../docs/guidelines/common.md#가로-꽉-채우기-fullwidth)에 있다. `display`도 바꾸는 것은, `inline-flex`로 두면 글자처럼 줄 안에 놓이기 때문이다. 부모의 글자가 크면 줄 높이만큼 버튼 위아래에 빈틈이 생긴다.
- **구현 방법:** `.fullWidth`를 파일에서 `.root`보다 뒤에 둔다. 우선순위가 같아 뒤의 것이 적용된다.

## 스타일 규칙

### 종류와 크기는 내부 변수의 값만 바꾼다

- **규칙:** `.primary`나 `.sm`에는 `--_bg`, `--_height` 같은 내부 변수만 적는다. `background-color`나 `height`를 직접 적지 않는다.
- **이유:** `--_*`는 `variant`와 `size`를 전달하는 통로다. 그리는 규칙이 `.root` 한 곳에 있어 종류나 크기를 더할 때 값만 적으면 된다.
- **구현 방법:** 크기는 높이 · 여백 · 간격 · 아이콘 · 글자를, 종류는 배경 · 글자 · 테두리 색을 정한다. 값은 [크기별 치수](design.md#크기별-치수)와 [상태 표](design.md#상태-표)를 따른다.

### 누르는 모양은 누를 수 있을 때만 바꾼다

- **규칙:** `:active`와 `:hover`에는 항상 `:not(:disabled, [aria-disabled='true'])`를 붙인다.
- **이유:** 누를 수 없는 상태에서는 모양이 바뀌지 않는 것이 [공통 규칙](../../docs/guidelines/common.md#비활성과-처리-중)이다. `aria-disabled`는 브라우저가 막아 주지 않아 CSS에서도 직접 빼야 한다.
- **구현 방법:** 처리 중에도 `aria-disabled`가 붙으므로 이 선택자 하나로 함께 빠진다.

### 비활성과 처리 중은 `aria-busy`로 구분한다

- **규칙:** 회색으로 만드는 선택자에는 `:not([aria-busy='true'])`를 붙인다.
- **이유:** 둘 다 `aria-disabled`를 쓰지만, 처리 중은 원래 색을 유지해야 한다.
- **구현 방법:** `.root:is(:disabled, [aria-disabled='true']:not([aria-busy='true']))`.

### 라인은 색 속성을 직접 바꾼다

- **규칙:** 다른 컴포넌트처럼 `--_line`을 쓰지 않고 `outline-color`와 `box-shadow`를 직접 바꾼다.
- **이유:** 기록 없음. 그려지는 모양은 같다.
- **구현 방법:** 포커스와 hover 선택자에 같은 값을 두 번 적는다. 하나를 고치면 둘 다 고친다. 나머지는 [공통 규칙](../../docs/guidelines/publishing.md#포커스-라인)을 따른다.

### 전환 시간은 누를 때만 길게 한다

- **규칙:** 색은 누를 때 0.2초, 뗄 때 0초다. 라인은 항상 0.1초다.
- **이유:** 떼고 나서도 색이 남으면 느리게 반응하는 것처럼 느껴진다([design.md](design.md#모션)).
- **구현 방법:** `.root`에는 색을 `0s`로 적고, `.root:active`에서 `transition-duration`만 바꾼다. 시간의 순서는 `transition`에 적은 속성 순서와 같아야 한다. 속성을 더하면 두 곳을 함께 고친다.

누르는 요소의 터치 색은 [공통 규칙](../../docs/guidelines/publishing.md#터치할-때-브라우저가-칠하는-색을-끈다)을 따른다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Button에는 아래가 있다.

| 바꾸고 싶은 것     | 되나        | 방법 또는 이유                                                   |
| ------------------ | ----------- | ---------------------------------------------------------------- |
| 브랜드 색          | 된다        | `--ds-color-primary`와 `-pressed`를 함께 바꾼다                  |
| Button만 모서리    | 된다        | `[data-ds='button']` 안에서 `--ds-radius-pill`을 바꾼다          |
| 테두리 모양        | 된다        | data 속성으로 고른다. 예: 보조 버튼의 점선 테두리                |
| 부모 너비 채우기   | 된다        | `fullWidth`                                                      |
| 배경색을 직접 지정 | **안 된다** | 눌러도 색이 바뀌지 않는다                                        |
| 라인 둘레          | **안 된다** | 자르지 않는다. [둘레에 4px 여유](usage.md#라인-여유-공간)를 둔다 |

코드 예시는 [테마 문서의 방법 C](../../docs/theming.md#방법-c-특정-컴포넌트만-바꾸기-data-속성)에 있다.

## 고칠 때 주의할 점

- [ ] IconButton의 같은 스타일도 고쳤다
- [ ] 의미 토큰만 썼다. 값을 직접 쓰는 예외는 CSS 파일 머리에 적힌 것뿐이다
- [ ] 상태가 바뀌어도 너비와 높이가 그대로다
- [ ] 라이트, 다크, 고대비 모드, 동작 줄이기 설정에서 봤다
- [ ] 치수나 색이 바뀌었다면 `design.md`와 Figma도 고쳤다
