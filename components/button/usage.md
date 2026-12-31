---
component: button
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=39-567' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Button — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop              | 타입          | 값                                                                                   | 기본값      | 대상  | 설명                                                                                                                                             |
| ----------------- | ------------- | ------------------------------------------------------------------------------------ | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `variant`         | enum          | `primary` · `secondary` · `ghost` · `danger`                                         | `"primary"` | both  | 강조 정도. primary 주요 동작, secondary 보조 동작, ghost 낮은 강조, danger 되돌리기 어려운 동작                                                  |
| `size`            | enum          | `sm` · `md` · `lg`                                                                   | `"md"`      | both  | 높이 · 여백 · 글자 크기. 글자는 font.label.{sm,md,lg}                                                                                            |
| `label`           | string (필수) | —                                                                                    | —           | both  | 버튼 글자(필수). 한 줄. 접근 가능한 이름(accessible name)이 된다. default는 Figma 텍스트 속성의 자리표시 글자                                    |
| `iconStart`       | slot          | —                                                                                    | —           | both  | 글자 앞 아이콘. Lucide 아이콘 권장(docs/icons.md). 장식용(스크린리더에서 숨김)                                                                   |
| `iconEnd`         | slot          | —                                                                                    | —           | both  | 글자 뒤 아이콘. Lucide 아이콘 권장(docs/icons.md). 장식용(스크린리더에서 숨김)                                                                   |
| `disabled`        | boolean       | —                                                                                    | `false`     | code  | 비활성. 누를 수 없고 포커스도 받지 않는다. Figma에서는 state=disabled                                                                            |
| `aria-disabled`   | boolean       | —                                                                                    | `false`     | code  | 비활성이지만 포커스를 받는다. 누르기 · 폼 제출 · 부모로 가는 클릭을 막는다. 왜 누를 수 없는지 알려야 할 때 쓴다. Figma에서는 state=aria-disabled |
| `loading`         | boolean       | —                                                                                    | `false`     | code  | 처리 중. 스피너(Lucide loader-circle)를 보이고 누를 수 없지만 포커스는 유지한다(aria-disabled, 동작은 코드에서 막음). Figma에서는 state=loading  |
| `loadingLabel`    | string        | —                                                                                    | `"처리 중"` | code  | loading일 때 스크린리더에 읽히는 상태 문구 (화면에는 보이지 않음)                                                                                |
| `fullWidth`       | boolean       | —                                                                                    | `false`     | code  | 부모 너비를 꽉 채운다. Figma에서는 레이어 너비를 Fill container로 지정                                                                           |
| `type`            | enum          | `button` · `submit` · `reset`                                                        | `"button"`  | code  | HTML button type. 기본값 button (폼 안에서 의도치 않은 제출 방지)                                                                                |
| `onClick`         | event         | —                                                                                    | —           | code  | 눌렀을 때. disabled · aria-disabled · loading이면 호출되지 않는다                                                                                |
| `onDisabledClick` | event         | —                                                                                    | —           | code  | aria-disabled 버튼을 눌렀을 때. 비활성 이유를 안내하는 용도. disabled · loading이면 호출되지 않는다                                              |
| `state`           | enum          | `default` · `hover` · `pressed` · `focus` · `disabled` · `aria-disabled` · `loading` | `"default"` | figma | Figma 전용 상태 Variant. 코드에서는 CSS 상태(:hover · :active · :focus-visible)와 disabled · aria-disabled · loading prop으로 처리               |

<!-- props:end -->

- 대상 `code`는 코드에만, `figma`는 Figma에만 있는 prop이다.
- 그 밖의 `<button>` 속성(`aria-*`, `form`, `name`, `className`, `style`, `ref` 등)도 루트 `<button>`에 전달된다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-button @noah-eunsoo/tokens
```

Button의 CSS는 Button을 import할 때 함께 불러와진다. 앱 진입점에서 `@noah-eunsoo/tokens`의 `tokens.css`와 서비스의 `theme.css`를 불러온 상태여야 한다([docs/theming.md](../../docs/theming.md)).

```tsx
import { ArrowRight, Plus } from 'lucide-react';
import { Button } from '@noah-eunsoo/react-button';

// 주요 동작 (한 영역에 하나)
<Button label="저장" onClick={save} />

// 보조 동작
<Button variant="secondary" label="취소" onClick={close} />

// 아이콘 (장식용 — 이름에 포함되지 않는다)
<Button variant="ghost" label="항목 추가" iconStart={<Plus />} />
<Button label="다음" iconEnd={<ArrowRight />} />

// 처리 중: 누를 수 없고 포커스는 유지. 스크린리더는 "저장 처리 중"
<Button label="저장" loading={isSaving} onClick={save} />

// 폼 제출은 type="submit"을 지정한다 (기본값은 button)
<Button type="submit" label="가입하기" loading={isSubmitting} />

// 되돌리기 어려운 동작: 확인 단계와 함께
<Button variant="danger" label="계정 삭제" onClick={openConfirm} />

// 부모 너비 채우기
<Button fullWidth size="lg" label="결제하기" />
```

- 이동(다른 페이지)은 Button이 아니라 링크(`<a href>`)를 쓴다.
- 비활성일 때는 이유를 알린다. 방법은 아래 "비활성 고르기"를 따른다.
- 언어가 한국어가 아니면 `loadingLabel`을 바꾼다(예: `loadingLabel="Loading"`).

## 비활성 고르기

|               | `disabled`                                               | `aria-disabled`                                     |
| ------------- | -------------------------------------------------------- | --------------------------------------------------- |
| 언제          | 누를 수 없는 이유가 분명하거나, 옆에 문구로 적혀 있을 때 | **왜 누를 수 없는지 버튼에서 알려야 할 때**         |
| 예            | 마지막 페이지의 "다음", 수정한 것이 없는 "저장"          | 약관에 동의하지 않은 "결제하기", 권한이 없는 "삭제" |
| 키보드 포커스 | 받지 않는다                                              | 받는다                                              |
| 눌렀을 때     | 아무 일도 없다                                           | `onDisabledClick`만 실행된다                        |

처리 중일 때는 둘 다 쓰지 않고 `loading`을 쓴다.

```tsx
// 이유를 알려 주는 비활성: 누르면 안내 문구가 나온다
const [reason, setReason] = useState('');

<Button
  type="submit"
  label="결제하기"
  aria-disabled={!agreed}
  onClick={pay}
  onDisabledClick={() => setReason('약관에 동의하면 결제할 수 있습니다.')}
/>
<p role="status">{reason}</p>
```

- `aria-disabled`면 `onClick`, 폼 제출, 부모로 가는 클릭을 Button이 막는다. 서비스에서 따로 막지 않아도 된다.
- 안내 문구는 `role="status"`인 요소에 넣어 스크린리더도 읽게 한다.
- `onDisabledClick`에서 원래 동작을 실행하지 않는다. 안내만 한다.

## 라인 여유 공간

마우스를 올리거나 키보드로 포커스하면 버튼 **바깥 4px**에 라인이 나온다. **라인이 잘리지 않으려면 버튼 둘레에 4px 여유가 필요하다.** 라인이 잘리면 키보드 사용자는 지금 위치를 알 수 없다.

- `overflow: hidden` · `auto` · `scroll`인 영역에는 padding을 4px(`--ds-spacing-inset-xs`) 이상 둔다.
- 버튼 사이 간격은 최소 4px(`--ds-spacing-gap-xs`)을 둔다. 더 좁으면 라인이 옆 버튼을 덮는다.
- 라인은 보통 한 번에 하나만 나온다. 한 버튼에 키보드 포커스가 있을 때 바로 옆 버튼에 마우스를 올리면 두 라인이 잠깐 맞닿아 겹칠 수 있고, 이 정도는 허용한다.

```tsx
// 좋은 예: 잘리는 영역 안에 4px 여유가 있고, 버튼 사이가 4px 떨어져 있다
<div
  style={{
    display: 'flex',
    gap: 'var(--ds-spacing-gap-xs)',
    padding: 'var(--ds-spacing-inset-xs)',
    overflow: 'hidden',
  }}
>
  <Button variant="secondary" label="취소" />
  <Button label="저장" />
</div>

// 나쁜 예: 여유가 없어 라인이 잘리고, 버튼이 붙어 있어 라인이 옆 버튼을 덮는다
<div style={{ display: 'flex', overflow: 'hidden' }}>
  <Button variant="secondary" label="취소" />
  <Button label="저장" />
</div>
```

## 스타일 맞추기 (data 속성)

서비스는 클래스 대신 루트 `<button>`의 data 속성으로 스타일을 맞춘다. 이름과 값은 약속이라 업데이트해도 바뀌지 않는다(바꾸면 major 버전).

| 속성            | 값                                           | 바뀌는 때                                 |
| --------------- | -------------------------------------------- | ----------------------------------------- |
| `data-ds`       | `button`                                     | 항상 같다                                 |
| `data-variant`  | `primary` · `secondary` · `ghost` · `danger` | `variant`                                 |
| `data-size`     | `sm` · `md` · `lg`                           | `size`                                    |
| `data-ds-state` | `default` · `disabled` · `loading`           | `disabled`, `loading` (함께면 `disabled`) |

```css
/* 버튼 모서리를 덜 둥글게: 버튼 안에서만 토큰을 바꾼다 */
[data-ds='button'] {
  --ds-radius-pill: var(--ds-radius-md);
}
```

- Button의 모서리는 `--ds-radius-pill`을 따른다. 입력창 등이 쓰는 `--ds-radius-control`을 바꿔도 Button은 그대로다.
- 위 네 속성은 Button이 정한다. 같은 이름으로 값을 넘겨도 바뀌지 않는다.
- 그 밖의 `data-*`는 그대로 전달된다. Radix 같은 라이브러리가 넘기는 `data-state`도 유지된다.
- 더 많은 예시와 주의할 점은 [docs/theming.md](../../docs/theming.md)의 "방법 C"에 있다.

## 문구 규칙

- **동작을 나타내는 동사로** 쓴다: "저장", "삭제", "다음". "확인" · "예"처럼 무엇을 하는지 모르는 말은 피한다.
- **짧게:** 한 줄. 한국어 기준 2~8자를 권장한다. 길면 말줄임되어 내용을 알 수 없다.
- 무엇을 하는지 분명하게: "삭제"보다 "계정 삭제". 한 화면에 같은 동작이 여럿이면 대상을 붙인다.
- 문장 부호(마침표 · 느낌표)를 쓰지 않는다.
- danger는 결과를 그대로 쓴다: "삭제", "해지". "확인"으로 쓰지 않는다.
- 같은 영역의 버튼 순서: 보조(secondary) → 주요(primary). 주요 동작을 오른쪽 끝에 둔다.
