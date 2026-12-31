---
component: select
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1844' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Select — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Select만의 것을 적는다.

## 특징

- 닫힌 모양만 그린다. 펼친 목록은 브라우저가 그린다.
- 높이, 테두리, 라인이 [Input](../input/publishing.md)과 같다.

## DOM 구조

```html
<span data-ds="select" data-size="md" data-ds-state="default">
  <select class="select" id="sort">
    <!-- option -->
  </select>
  <svg class="icon" aria-hidden="true"><!-- chevron-down --></svg>
</span>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 아이콘 때문에 한 번 감싼다

- **규칙:** `<select>`를 `<span>`으로 감싼다.
- **이유:** `<select>` 안에는 아이콘을 넣을 수 없다.
- **구현 방법:** 아이콘을 위에 겹치고 `pointer-events: none`을 준다. 아이콘을 눌러도 목록이 열린다.

## 레이아웃

### 아이콘 자리를 여백으로 비운다

- **규칙:** 오른쪽 여백은 여백 + 아이콘 + 간격이다.
- **이유:** 긴 항목의 글자가 아이콘과 겹치지 않아야 한다.
- **구현 방법:** `calc(var(--_inset) + var(--_icon) + spacing.gap.sm)`이다. 셋 중 하나를 바꾸면 함께 따라온다.

### 너비는 가장 긴 항목에 맞는다

- **규칙:** 브라우저의 기본값을 쓴다. 말줄임표는 넣지 않는다.
- **이유:** 너비가 충분해도 소수점 차이로 글자가 줄어드는 경우가 있다([design.md](design.md#크기별-치수)).
- **구현 방법:** 바깥은 `inline-block`에 `max-width: 100%`, 안쪽은 `width: 100%`다. `fullWidth`면 바깥을 `display: block; width: 100%`로 바꾼다.

## 스타일 규칙

### 항목의 색을 따로 정한다

- **규칙:** `option`과 `optgroup`에도 배경과 글자색을 준다.
- **이유:** Windows의 Chrome은 펼친 목록에 이 색을 쓴다. 없으면 다크 모드에서 글자가 묻힌다.
- **구현 방법:** 의미 토큰을 써서 다크 모드에서 저절로 바뀐다.

### 비활성은 `:has()`로 고른다

- **규칙:** `.root:has(.select:disabled)`를 쓴다.
- **이유:** `<fieldset disabled>` 안에 있으면 컴포넌트는 비활성인지 모른다.
- **구현 방법:** 아이콘의 색도 바깥의 `color`를 따라 함께 바뀐다.

테두리를 안쪽 그림자로 그리는 방법은 [Input](../input/publishing.md#스타일-규칙)과 같다. `--_border`와 `--_width`는 바깥 요소에서 정하고 안쪽이 물려받는다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Select에는 아래가 있다.

| 바꾸고 싶은 것   | 되나        | 방법 또는 이유                                                            |
| ---------------- | ----------- | ------------------------------------------------------------------------- |
| 너비             | 된다        | `className`이나 `style`의 `width`, 또는 `fullWidth`. 바깥 요소에 들어간다 |
| 펼친 목록의 모양 | **안 된다** | 브라우저와 운영체제가 그린다                                              |
| 화살표 아이콘    | **안 된다** | 바꾸는 속성이 없다                                                        |

## 고칠 때 주의할 점

- [ ] Input과 한 줄에 놓았을 때 높이가 같다
- [ ] 펼친 목록을 다크 모드에서 봤다
