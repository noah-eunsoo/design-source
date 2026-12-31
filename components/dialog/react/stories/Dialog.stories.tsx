import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../../button/react/src/index';
import { Dialog, type DialogProps } from '../src/Dialog';
import { dialogSizes } from '../src/dialog.props.gen';

// 명세: components/dialog/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Dialog.test.stories.tsx

function WithButton(props: DialogProps) {
  const [open, setOpen] = useState(props.open);
  const close = () => setOpen(false);
  return (
    <>
      <Button label="열기" onClick={() => setOpen(true)} />
      <Dialog
        {...props}
        open={open}
        onClose={close}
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

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: { dsComponent: 'dialog', dsExamples: 'playground' },
  args: {
    title: '메모를 삭제할까요?',
    children: '삭제하면 되돌릴 수 없어요.',
    onClose: () => {},
  },
  argTypes: {
    size: { control: 'inline-radio', options: dialogSizes },
    open: { control: false },
    actions: { control: false },
  },
  render: (args) => <WithButton {...args} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 버튼을 눌러 연다. 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};

/** 열린 모습(sm). Figma와 나란히 볼 화면 */
export const States: Story = { args: { open: true } };

/** 열린 모습(md) */
export const Medium: Story = { args: { open: true, size: 'md' } };
