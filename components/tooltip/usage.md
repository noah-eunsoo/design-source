---
component: tooltip
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-820' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Tooltip — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop        | 타입          | 값               | 기본값  | 대상 | 설명                                         |
| ----------- | ------------- | ---------------- | ------- | ---- | -------------------------------------------- |
| `content`   | string (필수) | —                | —       | both | 보여줄 설명(필수). 짧은 글자만 넣는다        |
| `placement` | enum          | `top` · `bottom` | `"top"` | both | 나타나는 쪽. 자리가 없으면 반대쪽에 나타난다 |

<!-- props:end -->

- 안쪽(children)에는 설명할 요소 하나를 넣는다. 그 요소가 `aria-describedby`를 받을 수 있어야 한다. react-ui의 버튼과 입력칸은 모두 된다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 물음표 버튼으로 설명 더하기
<Tooltip content="메모는 이 브라우저에만 저장돼요">
  <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />
</Tooltip>
```

```tsx
// 아래쪽에 보여주기
<Tooltip content="7일 동안 되돌릴 수 있어요" placement="bottom">
  <IconButton icon={<QuestionMark />} label="삭제 안내" variant="secondary" />
</Tooltip>
```

- 아이콘은 `lucide-react`의 `QuestionMark`다.
- 설명이 버튼의 이름과 같으면 스크린리더는 한 번만 읽는다.

## 언제 쓰지 않나

- 꼭 알아야 하는 내용(가격, 오류, 입력 규칙)은 화면에 적는다. 휴대폰에서는 볼 수 없다.
- 링크나 버튼이 필요하면 툴팁이 아니다. 화면을 옮기거나 [Dialog](../dialog/usage.md)를 쓴다.
- 글자가 이미 보이는 버튼에 같은 글자를 또 보여주지 않는다.

## 스타일 맞추기 (data 속성)

| 속성      | 값        | 바뀌는 때 |
| --------- | --------- | --------- |
| `data-ds` | `tooltip` | 항상 같다 |

## 문구 규칙

- 한 문장으로 짧게 쓴다. 마침표를 붙이지 않는다.
