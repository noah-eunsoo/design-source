---
component: label
doc: spec
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=96-12' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Label — 기능 명세

> 작업 순서 1단계(명세). props.json, design.md, a11y.md와 함께 작성한다.

## 목적

입력칸 하나에 **보이는 이름**을 붙인다. Input, Textarea, Select와 함께 쓴다. Checkbox와 Radio는 이름을 스스로 가지고 있어서 Label을 쓰지 않는다.

Label과 입력칸은 따로 만든다. 둘을 묶은 컴포넌트(TextField)는 없다. 배치와 안내 문구가 서비스마다 달라서, 묶으면 고칠 것이 늘어나기 때문이다.

## 종류와 크기

| prop           | 값   | 설명                               |
| -------------- | ---- | ---------------------------------- |
| `size`         | `sm` | 12px. 32px 입력칸과 함께           |
|                | `md` | 14px. 기본. 40px 입력칸과 함께     |
|                | `lg` | 16px. 48px 입력칸과 함께           |
| `showRequired` | —    | 이름 뒤에 "(필수)"를 글자로 붙인다 |

## 동작

- HTML `<label>`이다. 이름을 누르면 `htmlFor`로 연결한 입력칸에 포커스가 간다(브라우저 기본 동작).
- `htmlFor`는 필수다. 빠뜨리면 타입 검사가 실패한다.
- `showRequired`는 글자만 붙인다. 입력칸의 `required`를 대신 켜지 않는다.
- 상태를 기억하지 않아서 상태 로직 파일이 없다.
- `className` · `style` · `ref`와 나머지 `<label>` 속성은 루트에 전달된다.

## 완료 기준 체크리스트

- [x] props.json이 vision.md의 "props.json 규칙"을 따른다
- [x] size 3가지와 `showRequired`가 Storybook과 Figma에 있다
- [x] 의미 토큰 CSS 변수만 쓴다
- [x] `htmlFor`나 `label`이 없으면 타입 검사가 실패한다
- [x] 이름을 누르면 입력칸에 포커스가 간다
- [x] Storybook과 Figma를 나란히 비교해 차이가 없다
- [ ] a11y.md의 체크리스트를 통과한다 (스크린리더 확인이 남음)
