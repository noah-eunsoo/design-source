import { Button, IconButton, Tooltip } from '@noah-eunsoo/react-ui';
import { Pin, Trash } from 'lucide-react';

export default function Demo() {
  return (
    <>
      <Tooltip content="고정">
        <IconButton icon={<Pin />} label="고정" variant="secondary" />
      </Tooltip>
      <Tooltip content="삭제">
        <IconButton icon={<Trash />} label="삭제" variant="secondary" />
      </Tooltip>
      <Tooltip content="7일 동안 되돌릴 수 있어요" placement="bottom">
        <Button label="비우기" variant="secondary" />
      </Tooltip>
    </>
  );
}
