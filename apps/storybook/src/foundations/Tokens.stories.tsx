import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FoundationPage } from './Foundations';
import styles from './Foundations.module.css';

// 디자인 토큰을 눈으로 확인하는 화면. 가이드 사이트의 "파운데이션"와 같은 코드다 (Foundations.tsx)
const meta = {
  title: 'Foundations/Tokens',
  component: FoundationPage,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  decorators: [
    (Story) => (
      <main className={styles.standalone}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof FoundationPage>;

export default meta;

type Story = StoryObj<typeof meta>;

// 메뉴 이름은 글자로 적어야 Storybook 목록에 나온다. pages.ts의 제목과 같은지는 여기서 확인한다
const sameTitle: Story['play'] = async ({ canvas, name }) => {
  await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(name);
};

/** 라이트와 다크 모두 기준에 못 미치는 조합이 없어야 한다 */
export const Colors: Story = {
  name: '색',
  args: { id: 'colors' },
  parameters: {
    // 대비 표는 예외 조합(비활성 · 장식용)을 일부러 보여 주고, 대비를 직접 계산해 표시한다.
    // 그래서 이 화면만 axe의 color-contrast 검사를 끈다. 다른 접근성 검사는 그대로 실행한다
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
  play: async (context) => {
    const { canvas } = context;
    await sameTitle(context);
    await expect(canvas.getAllByText(/통과/).length).toBeGreaterThan(0);
    await expect(canvas.queryAllByText(/미달/)).toHaveLength(0);
  },
};
export const Typography: Story = { name: '글자', args: { id: 'typography' }, play: sameTitle };
export const Spacing: Story = { name: '간격과 크기', args: { id: 'spacing' }, play: sameTitle };
export const Shape: Story = { name: '모서리와 테두리', args: { id: 'shape' }, play: sameTitle };
export const Icons: Story = { name: '아이콘', args: { id: 'icons' }, play: sameTitle };
