---
component: textarea
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-518' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Textarea — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Textarea만의 것을 적는다.

## 특징

- 요소 하나로 그린다. 높이는 고정하지 않고 `rows`와 손잡이로 정한다.
- **[Input](../input/publishing.md)이 짝이다.** 색, 테두리, 라인이 같다. 글자와 여백은 다르다.

## DOM 구조

```html
<textarea data-ds="textarea" data-size="md" data-ds-state="default" id="memo" rows="3"></textarea>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

## 레이아웃

### 세로로만 늘릴 수 있다

- **규칙:** `resize: vertical`이다.
- **이유:** 가로로 늘리면 화면 밖으로 나갈 수 있다.
- **구현 방법:** 선택자를 `textarea.root`로 적는다. 요소 이름을 함께 적은 이유는 기록 없음.

### 위아래 여백을 둔다

- **규칙:** Input과 달리 `spacing.inset.*`으로 위아래 여백을 준다.
- **이유:** 여러 줄이라 가운데로 맞출 수 없다.
- **구현 방법:** `display: block`으로 두어 아래에 글자 줄의 빈틈이 생기지 않게 한다.

## 스타일 규칙

### 글자는 본문 묶음을 쓴다

- **규칙:** `font.label`이 아니라 `font.body`를 쓴다.
- **이유:** 여러 줄은 줄 사이가 넓어야 읽기 쉽다.
- **구현 방법:** `sm`과 `md`가 같은 `font.body.sm`이다. 여백만 다르다.

테두리, 읽기 전용의 hover, 예시 글자, 비활성 색은 [Input의 스타일 규칙](../input/publishing.md#스타일-규칙)과 같다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Textarea에는 아래가 있다.

| 바꾸고 싶은 것 | 되나        | 방법 또는 이유                                                           |
| -------------- | ----------- | ------------------------------------------------------------------------ |
| 높이           | 된다        | `rows`나 `style`의 `height`                                              |
| 가로로 늘리기  | **안 된다** | 화면 밖으로 나갈 수 있다                                                 |
| 손잡이 없애기  | 된다        | `style={{ resize: "none" }}`. 긴 글을 보기 어려워지니 높이를 충분히 둔다 |

## 고칠 때 주의할 점

- [ ] Input의 같은 스타일도 고쳤다
