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
// 아이콘 버튼이 무엇을 하는지 알리기. 이름과 같으면 한 번만 읽힌다
<Tooltip content="고정">
  <IconButton icon={<Pin />} label="고정" />
</Tooltip>
```

```tsx
// 이름에 다 담지 못한 설명 더하기
<Tooltip content="7일 동안 되돌릴 수 있어요" placement="bottom">
  <Button label="비우기" variant="secondary" />
</Tooltip>
```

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
