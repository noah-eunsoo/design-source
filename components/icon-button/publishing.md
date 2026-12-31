---
component: icon-button
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=88-351' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# IconButton — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 IconButton만의 것을 적는다.

## 특징

- 너비와 높이가 같은 원이다. 부모가 좁아도 찌그러지지 않는다.
- 색, 테두리, 라인, 전환은 [Button](../button/publishing.md)과 같다. **Button이 짝이다.**

## DOM 구조

```html
<button
  data-ds="icon-button"
  data-variant="ghost"
  data-size="sm"
  data-ds-state="default"
  type="button"
  aria-label="삭제"
>
  <span class="icon" aria-hidden="true"><!-- icon. loading이면 class="spinner" --></span>
</button>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 스피너는 아이콘과 자리를 바꾼다

- **규칙:** `loading`이면 아이콘 대신 스피너를 그린다. 겹치지 않는다.
- **이유:** 크기가 고정이라 자리를 남겨 둘 필요가 없다. Button은 너비가 글자에 따라 달라져서 겹치는 방법을 쓴다.
- **구현 방법:** 같은 `<span>`의 클래스와 내용만 바꾼다. 두 클래스의 크기는 같다.

## 레이아웃

### 원을 유지한다

- **규칙:** 너비와 높이를 `size.control.*` 하나로 정하고, 안쪽 여백은 두지 않는다.
- **이유:** 좁은 부모 안에서도 누르는 곳의 크기가 줄지 않아야 한다.
- **구현 방법:** `width`와 `height`에 `--_size`를 쓰고, `flex: none`으로 부모가 줄이지 못하게 한다.

## 스타일 규칙

종류, 상태, 라인, 전환은 [Button의 스타일 규칙](../button/publishing.md#스타일-규칙)과 같다.

### 아이콘의 색은 글자색을 따른다

- **규칙:** 아이콘에 색을 직접 넣지 않는다.
- **이유:** 비활성과 누름에서 색이 함께 바뀌어야 한다.
- **구현 방법:** `color: var(--_fg)`를 버튼에 두고, Lucide 아이콘이 `currentColor`로 따라온다. 크기는 `.icon svg`가 정한다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, IconButton에는 아래가 있다.

| 바꾸고 싶은 것                   | 되나        | 방법 또는 이유                                                          |
| -------------------------------- | ----------- | ----------------------------------------------------------------------- |
| 아이콘을 채우기                  | 된다        | `currentColor`로 채운다. 예: `<Pin fill="currentColor" />`              |
| 아이콘의 크기                    | **안 된다** | `size`가 정한다. 아이콘에 넣은 크기는 덮인다                            |
| Button에 맞춘 스타일을 함께 쓰기 | 된다        | `:is([data-ds='button'], [data-ds='icon-button'])`처럼 둘을 함께 고른다 |

## 고칠 때 주의할 점

- [ ] Button의 같은 스타일도 고쳤다
- [ ] 같은 `size`의 Button과 한 줄에 놓았을 때 높이가 같다
