import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion } from '../src/Accordion';
import { ACCORDION_EXAMPLES } from './AccordionStates';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. 코드는 화면에 그린 컴포넌트에서 만든다(parameters.dsScreen).
// 묶음 제목은 data-code 에 적는다. 만드는 방법은 .storybook/docs/code.ts, 검사는 npm run code:check

const meta = {
  title: 'Components/Accordion/예시',
  component: Accordion,
  tags: ['!autodocs'],
  parameters: { dsScreen: true },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 펼침 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-spacing-gap-xl)' }}>
      {ACCORDION_EXAMPLES.map(({ render }) => render())}
    </div>
  ),
};
