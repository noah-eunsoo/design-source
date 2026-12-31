---
component: label
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-12' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Label — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop            | 타입          | 값                 | 기본값     | 대상 | 설명                                                                 |
| --------------- | ------------- | ------------------ | ---------- | ---- | -------------------------------------------------------------------- |
| `label`         | string (필수) | —                  | —          | both | 입력칸의 이름(필수). 화면에 보이고 스크린리더도 읽는다               |
| `htmlFor`       | string (필수) | —                  | —          | code | 이름을 붙일 입력칸의 id(필수). 이름을 누르면 그 칸으로 포커스가 간다 |
| `size`          | enum          | `sm` · `md` · `lg` | `"md"`     | both | 글자 크기. 함께 쓰는 입력칸의 size와 같게 둔다                       |
| `showRequired`  | boolean       | —                  | `false`    | both | 이름 뒤에 "(필수)"를 글자로 붙인다. 입력칸에도 required를 넣는다     |
| `requiredLabel` | string        | —                  | `"(필수)"` | code | showRequired일 때 이름 뒤에 붙는 문구. 언어가 한국어가 아니면 바꾼다 |

<!-- props:end -->

- 그 밖의 `<label>` 속성도 루트에 전달된다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 기본
<Label htmlFor="email" label="이메일" />
```

```tsx
// 필수: 입력칸에도 required를 넣는다
<Label htmlFor="name" label="이름" showRequired />
```

```tsx
// 작은 크기: 입력칸의 size와 같게
<Label htmlFor="memo" label="메모" size="sm" />
```

## 스타일 맞추기 (data 속성)

| 속성        | 값                 | 바뀌는 때 |
| ----------- | ------------------ | --------- |
| `data-ds`   | `label`            | 항상 같다 |
| `data-size` | `sm` · `md` · `lg` | `size`    |

## 문구 규칙

- 짧은 명사로 쓴다: "이메일", "배송 주소". "이메일을 입력하세요"처럼 문장으로 쓰지 않는다.
- 콜론(:)을 붙이지 않는다.
- 입력 형식 같은 안내는 Label이 아니라 입력칸 아래에 따로 둔다.
