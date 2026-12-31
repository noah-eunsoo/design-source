---
component: radio
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1220' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Radio — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Radio만의 것을 적는다.

## 특징

- 브라우저가 그리는 원을 지우고 직접 그린다. 요소는 진짜 `<input>` 그대로다.
- **[Checkbox](../checkbox/publishing.md)가 짝이다.** 원의 모양과 표시만 다르다.

## DOM 구조

```html
<label data-ds="radio" data-size="md" data-ds-state="default">
  <span class="control">
    <input class="input" type="radio" />
    <span class="dot" aria-hidden="true"></span>
  </span>
  <span class="label">이름</span>
</label>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

### 표시는 `<input>`의 뒤에 둔다

- **규칙:** 점은 `<input>` 다음 형제로 둔다. 순서를 바꾸지 않는다.
- **이유:** CSS가 `:checked` 다음에 오는 형제만 고를 수 있다.
- **구현 방법:** `.input:checked ~ …`로 고른다. `pointer-events: none`이라 누르기를 막지 않는다.

## 레이아웃

### 줄 높이를 표시의 크기와 같게 둔다

- **규칙:** `.label`의 `line-height`는 글자 묶음이 아니라 `--_box`다.
- **이유:** 이름이 여러 줄이어도 원이 첫 줄과 나란해야 한다.
- **구현 방법:** `.root`는 `align-items: flex-start`로 위에 맞춘다.

### 누르는 곳을 24px 이상으로 만든다

- **규칙:** `.root`의 위아래에 `spacing.inset.xs`를 둔다.
- **이유:** `sm`은 원이 16px이라 그대로 두면 누르기 어렵다.
- **구현 방법:** 여백도 `<label>` 안이라 눌린다.

## 스타일 규칙

### 모양만 지우고 요소는 남긴다

- **규칙:** `appearance: none`을 쓴다. `<input>`을 숨기고 다른 요소를 그리지 않는다.
- **이유:** 역할, 키보드, 폼 제출을 브라우저가 계속 맡는다.
- **구현 방법:** 테두리와 배경을 `.input`에 직접 준다. 모서리는 `radius.pill`이다. 고대비 모드에서는 `appearance: auto`로 원래 모양을 되돌린다. 배경색이 사라져 표시가 보이지 않기 때문이다.

### 점은 아이콘이 아니라 배경색으로 그린다

- **규칙:** `<span>`에 `background-color`를 준다.
- **이유:** 기록 없음. 지름이 원의 절반이라 `50%`로 적으면 크기마다 따로 정하지 않아도 된다.
- **구현 방법:** `inset: 0; margin: auto`로 한가운데에 둔다. `:checked`일 때만 보인다.

### 비활성은 `:has()`로 고른다

- **규칙:** `data-ds-state='disabled'`가 아니라 `.root:has(.input:disabled)`를 쓴다.
- **이유:** `<fieldset disabled>` 안에 있으면 컴포넌트는 비활성인지 모른다. 브라우저만 안다.
- **구현 방법:** `:disabled`는 두 경우를 모두 고른다.

### hover는 전체에서, 라인은 표시에만 그린다

- **규칙:** 이름 위에 마우스를 올려도 원에 라인이 나온다.
- **이유:** 이름을 눌러도 바뀌기 때문이다.
- **구현 방법:** `.root:hover .input:enabled`로 고른다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Radio에는 아래가 있다.

| 바꾸고 싶은 것               | 되나        | 방법 또는 이유                                                    |
| ---------------------------- | ----------- | ----------------------------------------------------------------- |
| 원의 색                      | 된다        | `[data-ds='radio']` 안에서 `--ds-color-border-strong` 등을 바꾼다 |
| Radio 사이의 간격과 방향     | 된다        | 서비스가 만든 묶음에서 `gap`과 `flex-direction`으로 정한다        |
| 바깥 요소에 `name` 등을 넣기 | **안 된다** | 나머지 속성은 `<input>`에 들어간다                                |

## 고칠 때 주의할 점

- [ ] Checkbox의 같은 스타일도 고쳤다
- [ ] 표시가 원 한가운데에 있다(`Mark` 테스트)
