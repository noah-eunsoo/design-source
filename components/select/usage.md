---
component: select
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1844' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Select — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop        | 타입    | 값                                                     | 기본값      | 대상  | 설명                                                                                  |
| ----------- | ------- | ------------------------------------------------------ | ----------- | ----- | ------------------------------------------------------------------------------------- |
| `size`      | enum    | `sm` · `md` · `lg`                                     | `"md"`      | both  | 높이와 글자 크기. 32 · 40 · 48px. Input과 같다                                        |
| `state`     | enum    | `default` · `hover` · `focus` · `invalid` · `disabled` | `"default"` | figma | 보이는 상태. 코드에서는 브라우저와 invalid · disabled로 정해진다                      |
| `value`     | string  | —                                                      | `"최신순"`  | figma | 고른 항목의 글자. 코드에서는 option 요소와 HTML 속성(value · defaultValue)으로 정한다 |
| `invalid`   | boolean | —                                                      | `false`     | code  | 오류인지. 테두리가 빨간색 2px이 되고 스크린리더에 알린다                              |
| `disabled`  | boolean | —                                                      | `false`     | code  | 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다                                    |
| `fullWidth` | boolean | —                                                      | `false`     | code  | 부모의 너비를 채운다                                                                  |

<!-- props:end -->

- `className`과 `style`은 바깥 `<span>`에, `ref`와 나머지 속성(`id` · `name` · `value` · `onChange` 등)은 `<select>`에 들어간다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// Label과 함께
<Label htmlFor="sort" label="정렬" />
<Select id="sort" name="sort" defaultValue="new">
  <option value="new">최신순</option>
  <option value="name">이름순</option>
</Select>
```

```tsx
// 꼭 골라야 할 때: 첫 항목을 비워 두고, 오류 문구를 연결한다
<Label htmlFor="city" label="지역" showRequired />
<Select id="city" required invalid aria-describedby="city-error">
  <option value="">골라 주세요</option>
  <option value="seoul">서울</option>
</Select>
<p id="city-error">지역을 골라 주세요</p>
```

```tsx
// 비활성
<Select aria-label="지역" disabled>
  <option>서울</option>
</Select>
```

## 고르는 컴포넌트 정하기

| 상황                                                 | 쓰는 것                          |
| ---------------------------------------------------- | -------------------------------- |
| 하나만 고르고, 고를 것이 많거나(6개부터) 자리가 좁다 | Select                           |
| 하나만 고르고, 고를 것이 적다(2~5개)                 | [Radio](../radio/usage.md)       |
| 여러 개를 고른다                                     | [Checkbox](../checkbox/usage.md) |

## 스타일 맞추기 (data 속성)

| 속성            | 값                                 | 바뀌는 때 |
| --------------- | ---------------------------------- | --------- |
| `data-ds`       | `select`                           | 항상 같다 |
| `data-size`     | `sm` · `md` · `lg`                 | `size`    |
| `data-ds-state` | `default` · `invalid` · `disabled` | 상태      |

## 문구 규칙

- 첫 항목의 안내는 "골라 주세요"처럼 짧게 쓴다. 이름을 대신하지 않으므로 Label은 꼭 둔다.
- 항목은 찾기 쉬운 순서(가나다, 크기, 자주 쓰는 것)로 둔다.
