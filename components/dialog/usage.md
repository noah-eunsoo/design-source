---
component: dialog
doc: usage
figma: 'https://www.figma.com/design/o0ETVcEEdpXzTv5Nc2XmDS/design-source-Library?node-id=104-549' # Figma 컴포넌트 링크
owner: '' # 담당자
status: review # draft | review | stable | deprecated
---

# Dialog — 사용법

> 작업 순서: 코드 완성 후 작성한다.

## prop 표

<!-- props:start (npm run props 로 생성. 직접 고치지 않는다) -->

| prop             | 타입          | 값          | 기본값                         | 대상  | 설명                                                           |
| ---------------- | ------------- | ----------- | ------------------------------ | ----- | -------------------------------------------------------------- |
| `open`           | boolean       | —           | `false`                        | code  | 열려 있는지. 여닫는 상태는 서비스가 정한다                     |
| `heading`        | string (필수) | —           | —                              | both  | 제목(필수). 스크린리더가 대화 상자의 이름으로 읽는다           |
| `content`        | string        | —           | `"삭제하면 되돌릴 수 없어요."` | figma | 내용. 코드에서는 안쪽에 넣는다(children)                       |
| `actions`        | slot          | —           | —                              | both  | 아래쪽 버튼. 오른쪽에 모아 둔다. 주요 동작을 마지막에 넣는다   |
| `size`           | enum          | `sm` · `md` | `"sm"`                         | both  | 최대 너비. sm 400px 확인용, md 560px 입력할 것이 있을 때       |
| `closeLabel`     | string        | —           | `"닫기"`                       | code  | 닫기 버튼의 이름. 화면에는 보이지 않고 스크린리더가 읽는다     |
| `onCloseRequest` | event         | —           | —                              | code  | 닫기 버튼이나 Esc로 닫으려 할 때. 여기서 open을 false로 바꾼다 |

<!-- props:end -->

- `initialFocusRef`(열릴 때 포커스할 요소의 ref)도 받는다. 나머지 속성은 `<dialog>`에 들어간다.

## 사용 예시

```bash
npm install @noah-eunsoo/react-ui
```

```tsx
// 삭제 확인
<Dialog
  open={open}
  heading="메모를 삭제할까요?"
  onCloseRequest={close}
  aria-describedby="delete-note"
  actions={
    <>
      <Button variant="secondary" label="취소" onClick={close} />
      <Button variant="danger" label="삭제" onClick={remove} />
    </>
  }
>
  <p id="delete-note">삭제하면 되돌릴 수 없어요.</p>
</Dialog>
```

```tsx
// 짧은 입력: 열릴 때 입력칸에 포커스한다
<Dialog
  open={open}
  size="md"
  heading="이름 바꾸기"
  onCloseRequest={close}
  initialFocusRef={nameRef}
  actions={
    <>
      <Button variant="secondary" label="취소" onClick={close} />
      <Button label="저장" onClick={save} />
    </>
  }
>
  <Label htmlFor="name" label="이름" />
  <Input id="name" ref={nameRef} placeholder="새 이름" fullWidth />
</Dialog>
```

```tsx
// 여닫는 상태는 서비스가 정한다
const [open, setOpen] = useState(false);
const close = () => setOpen(false);
```

## 코드로 포커스 옮기기 (`focusWithRing`)

```tsx
// 저장에 실패하면 틀린 칸으로 포커스를 옮기고 라인을 보인다
import { focusWithRing } from '@noah-eunsoo/react-ui';
focusWithRing(emailRef.current, { showRing: true });
```

- Dialog는 여닫을 때 이 함수를 스스로 쓴다. 키보드로 열고 닫으면 라인이 보이고, 마우스면 보이지 않는다.
- 규칙은 [공통 규칙](../../docs/guidelines/common.md)의 "코드로 포커스를 옮길 때"에 있다.

## 연 버튼이 사라질 때

메모를 지우면 그 메모의 "삭제" 버튼도 함께 사라진다. 돌아갈 곳이 없으므로 서비스가 다음 요소로 포커스를 옮긴다. 옮기지 않으면 키보드 사용자는 페이지 맨 위에서 다시 시작한다.

```tsx
// 지운 뒤 다음 메모로 포커스를 옮긴다. 키보드로 눌렀을 때만 라인을 보인다(detail이 0)
const next = useRef<{ id: string; showRing: boolean } | null>(null);
const remove = (event: MouseEvent) => {
  next.current = { id: nextMemoId, showRing: event.detail === 0 };
  setMemos(memos.filter((memo) => memo.id !== deletingId));
  close();
};
useEffect(() => {
  if (next.current) focusWithRing(document.getElementById(next.current.id), next.current);
  next.current = null;
}, [memos]);
```

## 언제 쓰지 않나

- 되돌릴 수 있는 일에는 묻지 않는다. 바로 하고 "되돌리기"를 준다.
- 결과를 알리기만 할 때는 화면 안의 문구로 알린다.
- 대화 상자 위에 대화 상자를 또 띄우지 않는다.

## 스타일 맞추기 (data 속성)

| 속성        | 값          | 바뀌는 때 |
| ----------- | ----------- | --------- |
| `data-ds`   | `dialog`    | 항상 같다 |
| `data-size` | `sm` · `md` | `size`    |

- 열렸는지는 CSS로 고른다: `[data-ds='dialog'][open]`

## 문구 규칙

- 제목은 무엇을 하는지 묻는다: "메모를 삭제할까요?". "확인"이나 "알림"처럼 쓰지 않는다.
- 왼쪽은 `secondary`(취소), 오른쪽은 주요 동작 버튼이다. 보통 `primary`를 쓰고, 삭제처럼 되돌리기 어려운 동작이면 `danger`를 쓴다.
- 버튼은 할 일을 그대로 쓴다: "삭제" · "취소". "예" · "아니오"로 쓰지 않는다.
