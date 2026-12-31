import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from '../src/Dialog';
import { dialogSizes } from '../src/dialog.props.gen';
import { dialogCode, WithButton } from './WithButton';

// 명세: components/dialog/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Dialog.test.stories.tsx

const TEXT = { heading: '메모를 삭제할까요?', children: '삭제하면 되돌릴 수 없어요.' };

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: {
    dsComponent: 'dialog',
    dsCode: dialogCode,
    // 화면을 덮는 컴포넌트라 표로 펼치지 않고, 버튼을 눌러 크기마다 연다
    dsExamples: dialogSizes.map((size) => ({
      title: `size: ${size}`,
      render: () => (
        <WithButton
          {...TEXT}
          open={false}
          onCloseRequest={() => {}}
          size={size}
          openLabel={`열기 (${size})`}
        />
      ),
      args: { ...TEXT, size },
    })),
  },
  args: {
    ...TEXT,
    onCloseRequest: () => {},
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
