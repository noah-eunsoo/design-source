import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion } from '../src/Accordion';
import { AccordionStates } from './AccordionStates';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Accordion/예시',
  component: Accordion,
  tags: ['!autodocs'],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 펼침 여부 × 상태. Figma와 나란히 볼 화면 */
export const States: Story = {
  parameters: {
    dsCode: `{/* defaultOpen에 적은 항목은 처음부터 펼쳐져 있다. hover · focus는 CSS가 처리한다 */}
<Accordion defaultOpen={['delivery']}>
  <AccordionItem value="delivery" title="배송은 얼마나 걸리나요?">
    결제한 다음 날부터 2~3일 걸려요.
  </AccordionItem>
  <AccordionItem value="exchange" title="교환할 수 있나요?">
    받은 날부터 7일 안에 할 수 있어요.
  </AccordionItem>
  <AccordionItem value="abroad" title="해외로도 보내나요?" disabled>
    준비하고 있어요.
  </AccordionItem>
</Accordion>`,
  },
  render: () => <AccordionStates />,
};
