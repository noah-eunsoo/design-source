import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../src/Button';
import { buttonSizes, buttonVariants } from '../src/button.props.gen';

// 명세: components/button/ — 문서 페이지(Docs)는 apps/storybook/.storybook/docs/ComponentDocsPage.tsx 가 md · props.json 으로 만든다.
// 동작 테스트는 Button.test.stories.tsx (사이드바 Components/Button/Tests)

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { dsComponent: 'button' },
  args: {
    label: '저장',
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: buttonVariants },
    size: { control: 'inline-radio', options: buttonSizes },
    'aria-disabled': { control: 'boolean' },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
