import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import { QuestionMark } from 'lucide-react';
import { IconButton } from '../../../icon-button/react/src/index';
import { Tooltip } from '../src/Tooltip';
import { tooltipPlacements } from '../src/tooltip.props.gen';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Tooltip/예시',
  component: Tooltip,
  tags: ['!autodocs'],
  args: {
    content: '메모는 이 브라우저에만 저장돼요',
    children: <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />,
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 마우스를 올린 것처럼 이벤트를 보내 연다 */
function Shown(props: React.ComponentProps<typeof Tooltip>) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    box.current?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
  }, []);
  return <Tooltip {...props} ref={box} />;
}

/** 나타난 모습. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: tooltipPlacements
      .map(
        (placement) => `<Tooltip placement="${placement}" content="메모는 이 브라우저에만 저장돼요">
  <IconButton icon={<QuestionMark />} label="저장 안내" variant="secondary" />
</Tooltip>`,
      )
      .join('\n'),
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'calc(var(--ds-spacing-layout-xl) * 2)' }}>
      {tooltipPlacements.map((placement) => (
        <Shown key={placement} {...args} placement={placement} />
      ))}
    </div>
  ),
};
