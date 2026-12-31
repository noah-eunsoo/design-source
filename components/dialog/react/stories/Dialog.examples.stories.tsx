import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from '../src/Dialog';
import { dialogCode, WithButton } from './WithButton';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Dialog/예시',
  component: Dialog,
  tags: ['!autodocs'],
  parameters: { dsComponent: 'dialog', dsCode: dialogCode },
  args: {
    heading: '메모를 삭제할까요?',
    children: '삭제하면 되돌릴 수 없어요.',
    onCloseRequest: () => {},
    open: true,
  },
  render: (args) => <WithButton {...args} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 열린 모습(sm). Figma와 나란히 볼 화면 */
export const States: Story = {};

/** 열린 모습(md) */
export const Medium: Story = { args: { size: 'md' } };
