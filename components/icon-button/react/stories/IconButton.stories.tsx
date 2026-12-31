import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pin, Plus, Trash, X } from 'lucide-react';
import { fn } from 'storybook/test';
import { IconButton } from '../src/IconButton';
import { iconButtonSizes, iconButtonVariants } from '../src/icon-button.props.gen';

// 명세: components/icon-button/ — 문서 페이지(Docs)는 apps/storybook/.storybook/docs/ComponentDocsPage.tsx 가 md · props.json 으로 만든다.
// 동작 테스트와 Button 비교는 IconButton.test.stories.tsx (사이드바 Components/IconButton/Tests)

const ICONS = { Plus: <Plus />, X: <X />, Trash: <Trash />, Pin: <Pin /> };

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  parameters: { dsComponent: 'icon-button' },
  args: {
    icon: <Plus />,
    label: '추가',
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: iconButtonVariants },
    size: { control: 'inline-radio', options: iconButtonSizes },
    icon: { control: 'inline-radio', options: Object.keys(ICONS), mapping: ICONS },
    'aria-disabled': { control: 'boolean' },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};
