---
component: icon-button
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=88-351' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# IconButton — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop              | 타입          | 값                                                                                   | 기본값      | 대상  | 설명                                                                                                                                                          |
| ----------------- | ------------- | ------------------------------------------------------------------------------------ | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`         | enum          | `primary` · `secondary` · `ghost` · `danger`                                         | `"primary"` | both  | 강조 정도. primary 주요 동작, secondary 보조 동작, ghost 낮은 강조, danger 되돌리기 어려운 동작                                                               |
| `size`            | enum          | `sm` · `md` · `lg`                                                                   | `"md"`      | both  | 지름과 아이콘 크기. sm 32px, md 40px, lg 48px                                                                                                                 |
| `icon`            | slot (필수)   | —                                                                                    | —           | both  | 아이콘 하나(필수). Lucide 아이콘 권장(docs/icons.md). 스크린리더는 읽지 않는다. Figma의 기본 아이콘은 plus                                                    |
| `label`           | string (필수) | —                                                                                    | —           | code  | 버튼의 이름(필수). 화면에 보이지 않고 스크린리더가 읽는다(aria-label). 아이콘의 모양이 아니라 동작으로 쓴다(예: "삭제")                                       |
| `disabled`        | boolean       | —                                                                                    | `false`     | code  | 비활성. 누를 수 없고 포커스도 받지 않는다. Figma에서는 state=disabled                                                                                         |
| `aria-disabled`   | boolean       | —                                                                                    | `false`     | code  | 비활성이지만 포커스를 받는다. 누르기 · 폼 제출 · 부모로 가는 클릭을 막는다. 왜 누를 수 없는지 알려야 할 때 쓴다. Figma에서는 state=aria-disabled              |
| `loading`         | boolean       | —                                                                                    | `false`     | code  | 처리 중. 아이콘 자리에 스피너(Lucide loader-circle)를 보이고 누를 수 없지만 포커스는 유지한다(aria-disabled, 동작은 코드에서 막음). Figma에서는 state=loading |
| `loadingLabel`    | string        | —                                                                                    | `"처리 중"` | code  | loading일 때 이름 뒤에 붙는 문구 (예: "삭제 처리 중"). 화면에는 보이지 않음                                                                                   |
| `type`            | enum          | `button` · `submit` · `reset`                                                        | `"button"`  | code  | HTML button type. 기본값 button (폼 안에서 의도치 않은 제출 방지)                                                                                             |
| `onClick`         | event         | —                                                                                    | —           | code  | 눌렀을 때. disabled · aria-disabled · loading이면 호출되지 않는다                                                                                             |
| `onDisabledClick` | event         | —                                                                                    | —           | code  | aria-disabled 버튼을 눌렀을 때. 비활성 이유를 안내하는 용도. disabled · loading이면 호출되지 않는다                                                           |
| `state`           | enum          | `default` · `hover` · `pressed` · `focus` · `disabled` · `aria-disabled` · `loading` | `"default"` | figma | Figma 전용 상태 Variant. 코드에서는 CSS 상태(:hover · :active · :focus-visible)와 disabled · aria-disabled · loading prop으로 처리                            |

<!-- props:end -->

- 대상 `code`는 코드에만, `figma`는 Figma에만 있는 prop이다.
- 그 밖의 `<button>` 속성도 루트에 전달된다. `aria-label`은 넘겨도 `label`을 쓴다.

## Button과 고르기

| 이럴 때                                                 | 쓸 것      |
| ------------------------------------------------------- | ---------- |
| 글자를 둘 자리가 있다                                   | Button     |
| 아이콘만으로 뜻이 통하기 어렵다                         | Button     |
| 닫기 · 삭제 · 추가처럼 널리 쓰는 아이콘이고 자리가 좁다 | IconButton |
| 목록의 줄마다 같은 동작이 반복된다                      | IconButton |

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

불러오기 준비는 [Button](../button/usage.md#사용-예시)과 같다.

```tsx
import { Pin, Plus, Trash, X } from 'lucide-react';
import { IconButton } from '@noah-eunsoo/react-ui';

// 닫기
<IconButton variant="ghost" label="닫기" icon={<X />} onClick={close} />

// 주요 동작 (한 영역에 하나)
<IconButton size="lg" label="메모 추가" icon={<Plus />} onClick={add} />

// 목록의 동작: 어느 줄의 버튼인지 aria-describedby로 연결한다
<IconButton
  variant="ghost"
  size="sm"
  label="삭제"
  icon={<Trash />}
  aria-describedby={memoId}
  onClick={openConfirm}
/>

// 상태가 바뀌는 동작: 아이콘과 이름을 함께 바꾼다
<IconButton
  variant="ghost"
  label={pinned ? '고정 풀기' : '고정'}
  icon={<Pin fill={pinned ? 'currentColor' : 'none'} />}
  onClick={togglePin}
/>

// 처리 중: 누를 수 없고 포커스는 유지. 스크린리더는 "삭제 처리 중"
<IconButton variant="secondary" label="삭제" icon={<Trash />} loading={isDeleting} />
```

- `disabled`와 `aria-disabled`를 고르는 기준은 [Button의 "비활성 고르기"](../button/usage.md#비활성-고르기)와 같다.
- 언어가 한국어가 아니면 `loadingLabel`을 바꾼다.

## 라인 여유 공간

버튼 바깥 4px에 라인이 나온다. 잘리는 영역의 padding과 버튼 사이 간격을 최소 4px 둔다([Button의 예시](../button/usage.md#라인-여유-공간)).

## 스타일 맞추기 (data 속성)

| 속성            | 값                                           | 바뀌는 때                                 |
| --------------- | -------------------------------------------- | ----------------------------------------- |
| `data-ds`       | `icon-button`                                | 항상 같다                                 |
| `data-variant`  | `primary` · `secondary` · `ghost` · `danger` | `variant`                                 |
| `data-size`     | `sm` · `md` · `lg`                           | `size`                                    |
| `data-ds-state` | `default` · `disabled` · `loading`           | `disabled`, `loading` (함께면 `disabled`) |

```css
/* 원 대신 둥근 네모로: 버튼 안에서만 토큰을 바꾼다 */
[data-ds='icon-button'] {
  --ds-radius-pill: var(--ds-radius-md);
}
```

- `[data-ds='button']`에 맞춘 스타일은 IconButton에 적용되지 않는다. 둘을 함께 바꾸려면 선택자를 둘 다 적는다.

## 문구 규칙

`label`은 화면에 보이지 않지만 스크린리더 사용자에게는 버튼의 전부다.

- 누르면 일어날 **동작**을 짧게 쓴다: "닫기", "삭제", "고정 풀기". "휴지통"처럼 아이콘 모양을 적지 않는다.
- "버튼"이라는 말을 넣지 않는다. 스크린리더가 이미 "버튼"이라고 읽는다.
- 같은 이름이 여럿이면 `aria-describedby`로 대상을 연결한다.
