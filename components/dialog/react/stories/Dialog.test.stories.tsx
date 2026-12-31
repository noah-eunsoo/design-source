import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useRef, useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Dialog, type DialogProps } from '../src/Dialog';
import { focusWithRing } from '../src/focus-with-ring';

// Dialog 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트 (npm run test)
// 진짜 Esc 와 Tab 가두기는 브라우저가 한다. 테스트의 키 입력은 흉내라서 Esc 는 브라우저가 보내는 cancel 이벤트로 확인한다.

const meta = {
  title: 'Components/Dialog/Tests',
  component: Dialog,
  tags: ['!autodocs', 'tests'],
  args: { heading: '삭제할까요?', children: '되돌릴 수 없어요', onCloseRequest: fn() },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

function Page({ focusCancel, ...props }: DialogProps & { focusCancel?: boolean }) {
  const [open, setOpen] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button onClick={() => setOpen(true)}>열기</button>
      <Dialog
        {...props}
        open={open}
        onCloseRequest={() => {
          props.onCloseRequest();
          setOpen(false);
        }}
        {...(focusCancel && { initialFocusRef: cancel })}
        actions={<button ref={cancel}>취소</button>}
      />
    </>
  );
}

/** 열면 닫기 버튼에 포커스하고, 닫으면 연 버튼으로 돌아온다 */
export const OpenAndClose: Story = {
  render: (args) => <Page {...args} />,
  play: async ({ canvas, args, userEvent }) => {
    const opener = canvas.getByRole('button', { name: '열기' });
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await userEvent.click(opener);
    const dialog = canvas.getByRole<HTMLDialogElement>('dialog', { name: '삭제할까요?' });
    await expect(dialog.matches(':modal')).toBe(true);
    await expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
    const close = canvas.getByRole('button', { name: '닫기' });
    await expect(close).toHaveFocus();
    await userEvent.click(close);
    await expect(args.onCloseRequest).toHaveBeenCalledTimes(1);
    await expect(dialog.open).toBe(false);
    await expect(opener).toHaveFocus();
  },
};

/** Esc: 스스로 닫지 않고 알린다. 서비스가 open 을 바꾸면 닫힌다 */
export const Escape: Story = {
  render: (args) => <Page {...args} focusCancel />,
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '열기' }));
    await expect(canvas.getByRole('button', { name: '취소' })).toHaveFocus();
    const dialog = canvas.getByRole<HTMLDialogElement>('dialog');
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    await expect(cancel.defaultPrevented).toBe(true);
    await expect(args.onCloseRequest).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(dialog.open).toBe(false));
  },
};

function Conditional() {
  const [memo, setMemo] = useState<string | null>(null);
  return (
    <>
      <button onClick={() => setMemo('장보기')}>삭제</button>
      {memo && (
        <Dialog open heading={memo} onCloseRequest={() => setMemo(null)} closeLabel="그만두기">
          <form method="dialog">
            <button>확인</button>
          </form>
        </Dialog>
      )}
    </>
  );
}
/** 열린 채로 없애도 포커스가 돌아온다. 브라우저가 먼저 닫아도(form method="dialog") 서비스에 알린다 */
export const Unmount: Story = {
  render: () => <Conditional />,
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: '삭제' });
    await userEvent.click(opener);
    await userEvent.click(canvas.getByRole('button', { name: '그만두기' }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(opener).toHaveFocus();
    await userEvent.click(opener);
    await userEvent.click(canvas.getByRole('button', { name: '확인' }));
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

const ref = createRef<HTMLDialogElement>();
/** className · style · ref 와 나머지 속성은 <dialog> 에 들어간다. 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  args: { open: true, size: 'md' },
  render: (args) => (
    <Dialog {...args} ref={ref} className="service" style={{ order: 1 }} aria-describedby="why">
      <p id="why">되돌릴 수 없어요</p>
    </Dialog>
  ),
  play: async ({ canvas }) => {
    const dialog = canvas.getByRole('dialog');
    await expect(ref.current).toBe(dialog);
    await expect(dialog).toHaveClass('service');
    await expect(dialog).toHaveStyle({ order: '1' });
    await expect(dialog).toHaveAccessibleDescription('되돌릴 수 없어요');
    await expect({ ...dialog.dataset }).toEqual({ ds: 'dialog', size: 'md' });
  },
};

/** 내용이 길면 창 안에서 스크롤하고 화면 밖으로 나가지 않는다 */
export const Layout: Story = {
  args: { open: true, children: '긴 내용입니다. '.repeat(600) },
  play: async ({ canvas }) => {
    const dialog = canvas.getByRole('dialog');
    const box = dialog.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(400);
    await expect(box.top).toBeGreaterThanOrEqual(0);
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
    await expect(dialog.scrollWidth).toBe(dialog.clientWidth);
  },
};

/** focusWithRing: 라인을 보일지 정하고, 포커스가 떠나면 붙인 속성을 모두 지운다 */
export const FocusWithRing: Story = {
  render: () => (
    <>
      <h2>제목</h2>
      <button>확인</button>
      <button disabled>비활성</button>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '확인' });
    const title = canvas.getByRole('heading');
    focusWithRing(button, { showRing: true });
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('data-focus-visible', 'true');
    focusWithRing(button, { showRing: false });
    await expect(button).not.toHaveAttribute('data-focus-visible');
    await expect(button).toHaveAttribute('data-focus-hidden', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(button).not.toHaveAttribute('data-focus-hidden');
    await expect(button).toHaveAttribute('data-focus-visible', 'true');

    focusWithRing(title, { showRing: true });
    await expect(title).toHaveFocus();
    await expect(title).toHaveAttribute('tabindex', '-1');
    await expect(button).not.toHaveAttribute('data-focus-hidden');

    button.focus();
    await expect(title.getAttributeNames()).toEqual([]);

    const off = canvas.getByRole('button', { name: '비활성' });
    focusWithRing(off, { showRing: true });
    await expect(off.getAttributeNames()).toEqual(['disabled']);
    focusWithRing(null, { showRing: true });
  },
};

/** 닫기 버튼도 두 속성을 따른다 */
export const CloseRing: Story = {
  // 마우스 커서가 버튼 위에 있어도 hover 라인이 섞이지 않게 막는다
  args: { open: true, style: { pointerEvents: 'none' } },
  play: async ({ canvas }) => {
    const close = canvas.getByRole('button', { name: '닫기' });
    const line = () => getComputedStyle(close).outlineColor;
    const CLEAR = 'rgba(0, 0, 0, 0)';
    focusWithRing(close, { showRing: false });
    await waitFor(() => expect(line()).toBe(CLEAR));
    focusWithRing(close, { showRing: true });
    await waitFor(() => expect(line()).not.toBe(CLEAR));
  },
};
