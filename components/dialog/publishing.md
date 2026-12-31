---
component: dialog
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-549' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Dialog — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Dialog만의 것을 적는다.

## 특징

- 브라우저의 맨 위 층에 그려진다. `z-index`가 필요 없다.
- 닫기 버튼은 [IconButton](../icon-button/publishing.md)의 `ghost` · `sm`과 같은 모양을 따로 그린 것이다. 둘을 함께 고친다.

## DOM 구조

```html
<dialog data-ds="dialog" data-size="sm" aria-labelledby="…" open>
  <div class="header">
    <h2 class="title" id="…">제목</h2>
    <button class="close" type="button" aria-label="닫기"><!-- x --></button>
  </div>
  <div class="body">내용</div>
  <div class="actions"><!-- actions를 넘겼을 때만 --></div>
</dialog>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

## 레이아웃

### 화면 끝과 여백을 남긴다

- **규칙:** 너비는 `100%`에서 양옆 여백을 뺀 값이고, `size`는 최대 너비만 정한다.
- **이유:** 휴대폰에서 화면에 꽉 차면 위에 뜬 창으로 보이지 않는다.
- **구현 방법:** `width: calc(100% - 2 * spacing.inset.lg)`에 `max-width: var(--_width)`를 함께 둔다. 높이도 같은 방법이다.

### 길면 창 안에서 스크롤한다

- **규칙:** 창 전체가 스크롤된다. 버튼을 아래에 고정하지 않는다.
- **이유:** 고정하지 않은 이유는 기록 없음.
- **구현 방법:** `max-height`와 `overflow: auto`를 둔다. `overscroll-behavior: contain`으로 끝까지 내려도 뒤가 움직이지 않는다.

### 제목의 첫 줄을 닫기 버튼과 맞춘다

- **규칙:** 제목의 줄 높이는 글자 묶음이 아니라 `size.control.sm`이다.
- **이유:** 제목이 여러 줄이어도 닫기 버튼이 첫 줄 옆에 있어야 한다.
- **구현 방법:** `.header`는 `align-items: flex-start`다.

### 버튼은 오른쪽에 모으고 좁으면 줄을 바꾼다

- **규칙:** `justify-content: flex-end`와 `flex-wrap: wrap`이다.
- **이유:** 좁은 화면에서 버튼이 잘리지 않아야 한다.
- **구현 방법:** 순서는 서비스가 넘긴 대로다.

## 스타일 규칙

### 뒤의 화면이 스크롤되지 않게 한다

- **규칙:** 열려 있는 동안 `<html>`에 `overflow: hidden`을 준다.
- **이유:** `<dialog>`는 뒤를 누르지 못하게 할 뿐 스크롤은 막지 않는다.
- **구현 방법:** `:global(html):has(.root:modal)`로 고른다. 코드로 넣고 빼지 않아 되돌리는 것을 잊을 일이 없다.

### 막의 투명도는 토큰이 아니다

- **규칙:** `::backdrop`에 색 토큰과 `opacity: 0.6`을 준다.
- **이유:** 뒤의 화면이 비쳐야 어디서 열렸는지 알 수 있다. 단위 없는 값이라 예외로 둔다.
- **구현 방법:** 값은 CSS의 주석과 [design.md](design.md#색)에 있다.

### 서비스의 제목 스타일보다 앞서게 한다

- **규칙:** `.root .title`처럼 두 클래스로 고른다.
- **이유:** 서비스가 `h2`에 정해 둔 여백과 크기가 섞이지 않게 한다.
- **구현 방법:** `margin`과 글자 네 값을 모두 적는다.

### 그림자를 쓰지 않는다

- **규칙:** 막과 테두리로 구분한다.
- **이유:** 색은 단색으로 두고 그림자 효과를 넣지 않는 것이 이 디자인 시스템의 모양이다.
- **구현 방법:** `border`는 두께가 바뀌지 않아 안쪽 그림자가 아니라 진짜 테두리다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Dialog에는 아래가 있다.

| 바꾸고 싶은 것          | 되나        | 방법 또는 이유                                                 |
| ----------------------- | ----------- | -------------------------------------------------------------- |
| 최대 너비               | 된다        | `size`로 고른다. 다른 너비는 `style`의 `maxWidth`              |
| 열렸을 때만 적용할 모양 | 된다        | `[data-ds='dialog'][open]`으로 고른다                          |
| `display` 바꾸기        | **안 된다** | 닫혀 있어도 보이게 된다. 브라우저는 `display: none`으로 숨긴다 |
| 뒤를 덮는 막의 색       | 된다        | `theme.css`의 `--ds-color-background-backdrop`                 |
| 닫기 버튼 숨기기        | **안 된다** | 닫기 버튼은 항상 보여야 한다([a11y.md](a11y.md#역할과-시맨틱)) |

## 고칠 때 주의할 점

- [ ] 긴 제목과 긴 내용, 좁은 화면에서 봤다
- [ ] IconButton의 `ghost` · `sm`과 닫기 버튼의 모양이 같다
