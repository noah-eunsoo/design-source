---
component: checkbox
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=101-225' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Checkbox — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop            | 타입          | 값                                                     | 기본값        | 대상  | 설명                                                                                         |
| --------------- | ------------- | ------------------------------------------------------ | ------------- | ----- | -------------------------------------------------------------------------------------------- |
| `label`         | string (필수) | —                                                      | —             | both  | 보이는 이름(필수). 이름을 눌러도 선택된다                                                    |
| `size`          | enum          | `sm` · `md` · `lg`                                     | `"md"`        | both  | 네모와 글자 크기. 네모는 16 · 20 · 24px                                                      |
| `checked`       | enum          | `unchecked` · `checked` · `indeterminate`              | `"unchecked"` | figma | 선택 여부. 코드에서는 HTML 속성(checked · defaultChecked)으로 넣는다                         |
| `state`         | enum          | `default` · `hover` · `focus` · `invalid` · `disabled` | `"default"`   | figma | 보이는 상태. 코드에서는 브라우저와 invalid · disabled로 정해진다                             |
| `indeterminate` | boolean       | —                                                      | `false`       | code  | 일부만 선택됨. 아래 항목 중 일부만 고른 "전체 선택"에 쓴다. 모양만 바꾸고 값은 바꾸지 않는다 |
| `invalid`       | boolean       | —                                                      | `false`       | code  | 꼭 선택해야 하는데 하지 않았는지. 테두리가 빨간색이 되고 스크린리더에 알린다                 |
| `disabled`      | boolean       | —                                                      | `false`       | code  | 비활성. 포커스를 받지 않고 폼과 함께 보내지 않는다                                           |

<!-- props:end -->

- `className`과 `style`은 바깥 `<label>`에, `ref`와 나머지 속성(`name` · `checked` · `onChange` 등)은 `<input>`에 들어간다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 하나만 둘 때
<Checkbox label="약관에 동의합니다" name="terms" required />
```

```tsx
// 여러 개를 고를 때: fieldset으로 묶고 이름을 붙인다
<fieldset>
  <legend>알림 받기</legend>
  <Checkbox label="메일" name="notice" value="mail" defaultChecked />
  <Checkbox label="문자" name="notice" value="sms" />
</fieldset>
```

```tsx
// 전체 선택: 일부만 골랐으면 indeterminate
<Checkbox label="전체" indeterminate />
```

```tsx
// 오류와 비활성
<Checkbox label="약관에 동의합니다" invalid aria-describedby="terms-error" />
<p id="terms-error">동의해야 가입할 수 있어요</p>
<Checkbox label="광고 메일 받기" disabled />
```

## 스타일 맞추기 (data 속성)

| 속성            | 값                                 | 바뀌는 때 |
| --------------- | ---------------------------------- | --------- |
| `data-ds`       | `checkbox`                         | 항상 같다 |
| `data-size`     | `sm` · `md` · `lg`                 | `size`    |
| `data-ds-state` | `default` · `invalid` · `disabled` | 상태      |

- 선택 여부는 CSS로 고른다: `[data-ds='checkbox']:has(:checked)`

## 문구 규칙

- 선택했을 때의 뜻이 분명하게 쓴다: "광고 메일 받기". "광고 메일 받지 않기"처럼 부정으로 쓰지 않는다.
- 마침표를 붙이지 않는다.
