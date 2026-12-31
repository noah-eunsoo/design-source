---
component: tooltip
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-820' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Tooltip — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Tooltip만의 것을 적는다.

## 특징

- 브라우저의 맨 위 층(`popover`)에 그려진다. 부모가 잘라도 보이고 `z-index`가 필요 없다.
- 포커스를 받지 않아 라인이 없다. 움직임도 없다.

## DOM 구조

```html
<span data-ds="tooltip">
  <button aria-label="저장 안내" aria-describedby="…"><!-- 감싼 요소 --></button>
  <span class="tip" popover="manual" id="…" role="tooltip">
    <span class="bubble">설명</span>
  </span>
</span>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 설명 상자를 두 겹으로 둔다

- **규칙:** `.tip`은 투명한 자리, `.bubble`은 보이는 상자다.
- **이유:** 버튼과 상자 사이를 `margin`으로 띄우면, 마우스를 옮기는 동안 벗어난 것이 되어 사라진다.
- **구현 방법:** `.tip`의 `padding`으로 띄운다. 마우스가 끊기지 않고 넘어간다.

### 감싼 요소를 첫 번째 자식으로 둔다

- **규칙:** 순서를 바꾸지 않는다.
- **이유:** 코드가 `firstElementChild`로 위치를 잰다.
- **구현 방법:** `.tip`은 항상 두 번째다.

## 레이아웃

### 바깥은 감싼 요소의 크기를 따른다

- **규칙:** `.root`는 `inline-flex`에 `max-width: 100%`다.
- **이유:** 툴팁을 더해도 버튼의 자리와 크기가 바뀌지 않아야 한다.
- **구현 방법:** 설명 상자는 `position: fixed`라 자리를 차지하지 않는다. `left`와 `top`은 코드가 넣는다.

### 최대 너비를 두고 줄을 바꾼다

- **규칙:** `size.tooltip.max`와 화면 너비 중 작은 쪽이다.
- **이유:** 한 줄로 길어지면 읽기 어렵고 화면을 넘는다.
- **구현 방법:** `width: max-content`에 `max-width`를 함께 둔다. `white-space: normal`은 버튼 안의 줄바꿈 금지를 물려받지 않게 한다.

## 스타일 규칙

### 브라우저의 `popover` 모양을 지운다

- **규칙:** `inset: auto` · `margin: 0` · `border: 0` · `background: transparent`를 적는다.
- **이유:** 브라우저가 가운데에 테두리와 배경이 있는 상자를 그린다.
- **구현 방법:** `display: none`으로 두고 보일 때 `.open`이 `block`으로 바꾼다. `popover`를 모르는 브라우저에서도 숨겨져 있다.

### 진한 테두리로 구분한다

- **규칙:** 그림자를 쓰지 않는다.
- **이유:** 색은 단색으로 두고 그림자 효과를 넣지 않는 것이 이 디자인 시스템의 모양이다.
- **구현 방법:** `color.border.strong`을 쓴다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Tooltip에는 아래가 있다.

| 바꾸고 싶은 것        | 되나        | 방법 또는 이유                             |
| --------------------- | ----------- | ------------------------------------------ |
| 나타나는 쪽           | 된다        | `placement`. 자리가 없으면 반대쪽에 나온다 |
| 감싼 요소의 자리      | 된다        | `className`. 바깥 `<span>`에 들어간다      |
| 나타나는 시간         | **안 된다** | `core/`에 정해져 있다. 바꾸는 속성이 없다  |
| 안에 링크나 버튼 넣기 | **안 된다** | 글자만 받는다. 포커스가 갈 수 없는 자리다  |

## 고칠 때 주의할 점

- [ ] 화면의 네 끝과 `overflow: hidden`인 상자 안에서 봤다
- [ ] 버튼에서 툴팁으로 마우스를 천천히 옮겨도 사라지지 않는다
