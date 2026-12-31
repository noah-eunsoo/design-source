---
component: label
doc: publishing
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-12' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Label — 퍼블리싱 문서

> 마크업과 스타일을 고치기 전에 읽는다. 값은 [design.md](design.md), 코드는 [development.md](development.md)에 있다.
>
> 모든 컴포넌트에 공통인 것은 [퍼블리싱 공통 규칙](../../docs/guidelines/publishing.md)에 있다. 여기에는 Label만의 것을 적는다.

## 특징

- 글자뿐인 가장 작은 컴포넌트다.
- 입력칸과의 간격을 스스로 정하지 않는다.

## DOM 구조

```html
<label data-ds="label" data-size="md" for="email">
  이메일<span class="required"> (필수)</span>
</label>
```

클래스 이름은 설명용이다. 실제 이름은 빌드할 때 바뀐다.

## 레이아웃

### "(필수)"의 간격은 토큰으로 정한다

- **규칙:** 글자로 넣은 빈칸은 화면의 간격으로 쓰지 않는다.
- **이유:** 빈칸의 너비는 글꼴마다 달라서 토큰과 맞출 수 없다.
- **구현 방법:** `.required`를 `inline-block`으로 두면 앞의 빈칸이 화면에서 사라진다. 그 자리에 `margin-inline-start: spacing.gap.xs`를 둔다.

### 입력칸과의 간격은 서비스가 정한다

- **규칙:** 아래쪽 여백을 넣지 않는다.
- **이유:** 놓는 자리는 서비스가 정한다([공통 규칙](../../docs/guidelines/publishing.md#바깥-여백을-갖지-않는다)).
- **구현 방법:** 권장 간격은 [design.md](design.md#크기별-치수)에 있다.

## 스타일 규칙

색은 이름이 `color.text.default`, "(필수)"가 `color.text.subtle`이다. 상태에 따라 바뀌지 않는다.

## 서비스에서 덮어써도 되는 것과 안 되는 것

[모든 컴포넌트에 공통인 것](../../docs/guidelines/publishing.md#서비스에서-덮어써도-되는-것과-안-되는-것)에 더해, Label에는 아래가 있다.

| 바꾸고 싶은 것           | 되나        | 방법 또는 이유                                            |
| ------------------------ | ----------- | --------------------------------------------------------- |
| "(필수)" 문구            | 된다        | `requiredLabel`로 바꾼다                                  |
| "(필수)"를 별표로 바꾸기 | **안 된다** | 글자로 알려야 뜻이 분명하다([a11y.md](a11y.md#필수-표시)) |
| 화면에서 이름 숨기기     | **안 된다** | Label 대신 입력칸에 `aria-label`을 쓴다                   |

## 고칠 때 주의할 점

- [ ] 함께 쓰는 입력칸과 같은 `size`에서 글자 크기를 비교했다. Textarea는 본문 글자를 써서 다르다
