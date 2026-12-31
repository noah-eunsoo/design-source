import type { Meta, StoryObj } from '@storybook/react-vite';
import styles from './Sample.module.css';

// 개발 환경 동작 확인용 샘플. 라이브러리에서 내보내지 않는다.
type SampleProps = {
  title: string;
  description: string;
};

function Sample({ title, description }: SampleProps) {
  return (
    <div className={styles.sample}>
      <span className={styles.title}>{title}</span>
      <span>{description}</span>
    </div>
  );
}

const meta = {
  title: 'Setup/Sample',
  component: Sample,
  args: {
    title: 'design-source',
    description: 'React + TypeScript + CSS Modules + Storybook 동작 확인',
  },
} satisfies Meta<typeof Sample>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
