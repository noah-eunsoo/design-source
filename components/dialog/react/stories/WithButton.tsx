import { useState } from 'react';
import { Button } from '../../../button/react/src/index';
import { Dialog, type DialogProps } from '../src/Dialog';

/** 버튼을 눌러 여는 예시 */
export function WithButton({ openLabel = '열기', ...props }: DialogProps & { openLabel?: string }) {
  const [open, setOpen] = useState(props.open);
  const close = () => setOpen(false);
  return (
    <>
      <Button label={openLabel} onClick={() => setOpen(true)} />
      <Dialog
        {...props}
        open={open}
        onCloseRequest={close}
        actions={
          <>
            <Button label="취소" variant="secondary" onClick={close} />
            <Button label="삭제" variant="danger" onClick={close} />
          </>
        }
      />
    </>
  );
}

/** Code 탭: 위와 같은 코드. 열고 닫는 부분은 정해져 있고 나머지는 Controls의 값을 따른다 */
export const dialogCode = (
  args: Partial<DialogProps>,
  jsx: (args: object, expressions?: Record<string, string>) => string,
) => `export function DeleteDialog() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button label="열기" onClick={() => setOpen(true)} />
${jsx(
  { ...args, open: undefined, onCloseRequest: undefined, actions: undefined },
  {
    open: 'open',
    onCloseRequest: 'close',
    actions: `
  <>
    <Button label="취소" variant="secondary" onClick={close} />
    <Button label="삭제" variant="danger" onClick={close} />
  </>
`,
  },
).replace(/^/gm, '      ')}
    </>
  );
}`;
