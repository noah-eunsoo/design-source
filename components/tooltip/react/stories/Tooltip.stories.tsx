import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import { QuestionMark } from 'lucide-react';
import { IconButton } from '../../../icon-button/react/src/index';
import { Tooltip } from '../src/Tooltip';
import { tooltipPlacements } from '../src/tooltip.props.gen';

// 명세: components/tooltip/ — 문서 페이지(Docs)는 md · props.json 으로 만든다. 동작 테스트는 Tooltip.test.stories.tsx

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { dsComponent: 'tooltip', dsExamples: 'playground' },
  args: {
    content: '메모는 이 브라우저에만 저장돼요',
    children: <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />,
  },
  argTypes: {
    placement: { control: 'inline-radio', options: tooltipPlacements },
    children: { control: false },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 마우스를 올리거나 Tab으로 포커스한다. 모든 prop을 Controls로 조작한다. */
export const Playground: Story = {};

/** 나타난 모습. Figma와 나란히 볼 화면. 마우스를 올린 것처럼 이벤트를 보내 연다 */
function Shown(props: React.ComponentProps<typeof Tooltip>) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    box.current?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
  }, []);
  return <Tooltip {...props} ref={box} />;
}
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'calc(var(--ds-spacing-layout-xl) * 2)' }}>
      {tooltipPlacements.map((placement) => (
        <Shown key={placement} {...args} placement={placement} />
      ))}
    </div>
  ),
};
