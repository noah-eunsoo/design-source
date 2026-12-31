---
component: radio
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-1220' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Radio — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop       | 타입          | 값                                                     | 기본값        | 대상  | 설명                                                                                                            |
| ---------- | ------------- | ------------------------------------------------------ | ------------- | ----- | --------------------------------------------------------------------------------------------------------------- |
| `label`    | string (필수) | —                                                      | —             | both  | 보이는 이름(필수). 이름을 눌러도 선택된다                                                                       |
| `size`     | enum          | `sm` · `md` · `lg`                                     | `"md"`        | both  | 원과 글자 크기. 원은 16 · 20 · 24px                                                                             |
| `checked`  | enum          | `unchecked` · `checked`                                | `"unchecked"` | figma | 선택 여부. 코드에서는 HTML 속성(checked · defaultChecked)으로 넣는다                                            |
| `state`    | enum          | `default` · `hover` · `focus` · `invalid` · `disabled` | `"default"`   | figma | 보이는 상태. 코드에서는 브라우저와 invalid · disabled로 정해진다                                                |
| `invalid`  | boolean       | —                                                      | `false`       | code  | 꼭 골라야 하는데 고르지 않았는지. 테두리가 빨간색이 된다. 스크린리더에는 묶음(fieldset)의 aria-invalid로 알린다 |
| `disabled` | boolean       | —                                                      | `false`       | code  | 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다                                                              |

<!-- props:end -->

- `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성(`name` · `value` · `onChange` 등)은 `<input>`에 들어간다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 같은 name끼리 한 묶음. fieldset으로 묶고 legend로 이름을 붙인다
<fieldset>
  <legend>정렬</legend>
  <Radio label="최신순" name="sort" value="new" defaultChecked />
  <Radio label="이름순" name="sort" value="name" />
</fieldset>
```

```tsx
// 오류: 테두리는 Radio에, 안내는 묶음에
<fieldset role="radiogroup" aria-invalid="true" aria-describedby="pay-error">
  <legend>결제 방법</legend>
  <Radio label="카드" name="pay" value="card" invalid />
  <Radio label="계좌 이체" name="pay" value="bank" invalid />
  <p id="pay-error">결제 방법을 골라 주세요</p>
</fieldset>
```

```tsx
// 비활성
<Radio label="방문 수령" name="delivery" value="visit" disabled />
```

## 고르는 컴포넌트 정하기

| 상황                                                 | 쓰는 것                          |
| ---------------------------------------------------- | -------------------------------- |
| 하나만 고르고, 고를 것이 적다(2~5개)                 | Radio                            |
| 하나만 고르고, 고를 것이 많거나(6개부터) 자리가 좁다 | [Select](../select/usage.md)     |
| 여러 개를 고르거나, 하나를 켜고 끈다                 | [Checkbox](../checkbox/usage.md) |

## 스타일 맞추기 (data 속성)

| 속성            | 값                                 | 바뀌는 때 |
| --------------- | ---------------------------------- | --------- |
| `data-ds`       | `radio`                            | 항상 같다 |
| `data-size`     | `sm` · `md` · `lg`                 | `size`    |
| `data-ds-state` | `default` · `invalid` · `disabled` | 상태      |

- 선택 여부는 CSS로 고른다: `[data-ds='radio']:has(:checked)`

## 문구 규칙

- 이름끼리 같은 꼴로 짧게 쓴다: "최신순" · "이름순". 마침표를 붙이지 않는다.
- 되도록 하나를 미리 골라 둔다. 서비스가 추천하기 어려운 선택(결제 방법 등)만 비워 둔다.
