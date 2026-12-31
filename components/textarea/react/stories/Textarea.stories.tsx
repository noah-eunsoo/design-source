import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from '../src/Textarea';
import { textareaSizes } from '../src/textarea.props.gen';
import { STATES } from './states';

// 명세: components/textarea/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Textarea.test.stories.tsx

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: { dsComponent: 'textarea', dsStateArgs: STATES },
  args: { 'aria-label': '메모', placeholder: '메모를 입력하세요' },
  argTypes: { size: { control: 'inline-radio', options: textareaSizes } },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 모든 prop을 Controls로 조작한다. 화면에서는 Label 로 이름을 붙인다. */
export const Playground: Story = {};
