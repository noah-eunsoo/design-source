---
component: accordion
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-69' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Accordion — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Accordion만의 것을 적는다.

## 특징

- 크기와 종류가 하나다. 너비는 부모를 채운다.
- 제목 단계(h2~h6)가 달라도 모양은 같다.

## DOM 구조

```html
<div data-ds="accordion">
  <div data-ds="accordion-item" data-ds-state="default">
    <h3 class="heading">
      <button class="button" type="button" aria-expanded="true" aria-controls="…-panel">
        <span class="title">제목</span>
        <svg class="icon" aria-hidden="true"><!-- chevron-down --></svg>
      </button>
    </h3>
    <div class="panel" id="…-panel">내용</div>
  </div>
</div>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 제목 줄 전체를 누를 수 있다

- **규칙:** 버튼의 너비는 `100%`다.
- **이유:** 글자나 화살표만 눌리면 누르기 어렵다.
- **구현 방법:** `.title`이 `flex: 1`로 남은 자리를 채우고 화살표는 오른쪽 끝에 있다.

## 레이아웃

### 구분선은 항목이 그린다

- **규칙:** 버튼이 아니라 `.item`의 `border-bottom`이다.
- **이유:** 펼쳤을 때 선이 내용 아래에 있어야 한다.
- **구현 방법:** 첫 항목 위에는 선이 없다.

### 여백은 버튼과 내용이 따로 갖는다

- **규칙:** 제목과 내용 사이에 `margin`을 두지 않는다.
- **이유:** 제목 줄 전체가 눌리고, 내용의 간격은 접으면 함께 사라져야 한다.
- **구현 방법:** 내용의 위아래는 `spacing.inset.lg`, 좌우는 제목과 같은 `spacing.inset.md`다.

### 긴 제목은 줄을 바꾼다

- **규칙:** 말줄임하지 않는다.
- **이유:** 제목이 잘리면 무슨 내용인지 알 수 없다.
- **구현 방법:** `overflow-wrap: anywhere`와 `min-width: 0`을 준다.

## 스타일 규칙

### 서비스의 제목 스타일보다 앞서게 한다

- **규칙:** `.item .heading`처럼 두 클래스로 고른다.
- **이유:** 서비스가 `.글 h3 { margin }`처럼 적어 두면 클래스 하나로는 진다.
- **구현 방법:** `margin: 0; font: inherit`로 제목의 기본 모양을 지우고 글자는 버튼이 정한다.

### 라인이 옆 항목에 가리지 않게 한다

- **규칙:** 포커스와 hover에서 `z-index: 1`을 준다.
- **이유:** 항목이 간격 없이 붙어 있어 바깥 4px의 라인을 다음 항목이 덮는다.
- **구현 방법:** `.button`에 `position: relative`가 있어야 동작한다.

### 화살표만 돌아간다

- **규칙:** 내용이 펼쳐지는 움직임은 없다.
- **이유:** 내용의 높이가 바뀌면 아래 요소가 밀린다. 크기를 움직이지 않는 것이 [공통 규칙](../../docs/guidelines/common.md#모션)이다.
- **구현 방법:** `[aria-expanded='true'] .icon`을 0.2초 동안 180도 돌린다. 동작 줄이기 설정에서는 바로 바뀐다.

### 펼침은 `aria-expanded`로 고른다

- **규칙:** `data-ds-state`에 넣지 않는다.
- **이유:** CSS로 고를 수 있는 상태는 넣지 않는 것이 규칙이다.
- **구현 방법:** `data-ds-state`에는 `default`와 `disabled`만 있다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Accordion에는 아래가 있다.

| 바꾸고 싶은 것     | 되나 | 방법 또는 이유                                                                                  |
| ------------------ | ---- | ----------------------------------------------------------------------------------------------- |
| 제목과 내용의 여백 | 된다 | `[data-ds='accordion']` 안에서 간격 토큰을 바꾼다. 내용 안에 넣은 컴포넌트의 간격도 함께 바뀐다 |
| 내용 안의 모양     | 된다 | `children`은 서비스의 것이다                                                                    |
| 항목 사이 띄우기   | 된다 | `AccordionItem`의 `className`                                                                   |
| 제목 단계          | 된다 | `headingLevel`. 모양은 바뀌지 않는다                                                            |

## 고칠 때 주의할 점

- [ ] 펼친 상태와 접힌 상태에서 선과 간격을 봤다
- [ ] 서비스의 제목 스타일이 있는 화면에서 봤다(`ServiceHeadings`)
