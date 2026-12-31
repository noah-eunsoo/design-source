---
component: input
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-169' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Input — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop          | 타입    | 값                                                                             | 기본값               | 대상  | 설명                                                                                           |
| ------------- | ------- | ------------------------------------------------------------------------------ | -------------------- | ----- | ---------------------------------------------------------------------------------------------- |
| `size`        | enum    | `sm` · `md` · `lg`                                                             | `"md"`               | both  | 높이와 글자 크기. 32 · 40 · 48px                                                               |
| `state`       | enum    | `default` · `hover` · `focus` · `filled` · `invalid` · `readOnly` · `disabled` | `"default"`          | figma | 보이는 상태. 코드에서는 브라우저와 disabled · readOnly · invalid로 정해진다                    |
| `placeholder` | string  | —                                                                              | `"name@example.com"` | figma | 비어 있을 때 보이는 예시. 코드에서는 HTML 속성(placeholder)으로 넣는다. 이름을 대신하지 않는다 |
| `value`       | string  | —                                                                              | `"mina@example.com"` | figma | 입력한 내용. 코드에서는 HTML 속성(value · defaultValue)으로 넣는다                             |
| `invalid`     | boolean | —                                                                              | `false`              | code  | 값이 잘못됐는지. 테두리가 빨간색이 되고 스크린리더에 알린다. 이유는 안내 문구로 따로 적는다    |
| `readOnly`    | boolean | —                                                                              | `false`              | code  | 읽기 전용. 고칠 수 없지만 포커스와 복사는 된다                                                 |
| `disabled`    | boolean | —                                                                              | `false`              | code  | 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다                                             |
| `fullWidth`   | boolean | —                                                                              | `false`              | code  | 부모 너비를 채운다                                                                             |

<!-- props:end -->

- 그 밖의 `<input>` 속성(`value` · `onChange` · `name` · `required` · `placeholder` 등)도 루트에 전달된다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 기본: Label의 htmlFor와 id를 같게 둔다
<Label htmlFor="email" label="이메일" />
<Input id="email" type="email" placeholder="name@example.com" />
```

```tsx
// 오류: 문구를 aria-describedby로 연결한다
<Label htmlFor="mail" label="이메일" showRequired />
<Input id="mail" type="email" defaultValue="mina@" required invalid aria-describedby="mail-error" />
<p id="mail-error">@ 뒤에 주소를 입력해 주세요</p>
```

```tsx
// 읽기 전용과 비활성
<Input aria-label="회원 번호" defaultValue="A-1024" readOnly />
<Input aria-label="초대 코드" defaultValue="가입 후에 쓸 수 있어요" disabled />
```

```tsx
// 이름을 숨길 때: 검색창처럼 주변만 봐도 뜻이 분명한 칸
<Input aria-label="메모 검색" type="search" placeholder="메모 검색" size="sm" />
```

## 스타일 맞추기 (data 속성)

| 속성            | 값                                              | 바뀌는 때 |
| --------------- | ----------------------------------------------- | --------- |
| `data-ds`       | `input`                                         | 항상 같다 |
| `data-size`     | `sm` · `md` · `lg`                              | `size`    |
| `data-ds-state` | `default` · `invalid` · `readOnly` · `disabled` | 상태      |

## 문구 규칙

- 예시(placeholder)는 형식을 보여줄 때만 쓴다. 꼭 알아야 할 안내는 칸 아래에 글자로 둔다. 예시는 입력하면 사라진다.
- 오류 문구는 고치는 방법을 적는다: "@ 뒤에 주소를 입력해 주세요". "잘못된 값입니다"처럼 쓰지 않는다.
