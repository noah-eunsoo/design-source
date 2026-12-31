import { useState } from 'react';
import { Button, Dialog } from '@noah-eunsoo/react-ui';

export default function Demo() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button label="메모 삭제" variant="danger" onClick={() => setOpen(true)} />
      <Dialog
        open={open}
        heading="메모를 삭제할까요?"
        onCloseRequest={close}
        aria-describedby="demo-dialog"
        actions={
          <>
            <Button label="취소" variant="secondary" onClick={close} />
            <Button label="삭제" variant="danger" onClick={close} />
          </>
        }
      >
        <div id="demo-dialog">삭제하면 되돌릴 수 없어요. 여기서는 실제로 지우지 않아요.</div>
      </Dialog>
    </>
  );
}
