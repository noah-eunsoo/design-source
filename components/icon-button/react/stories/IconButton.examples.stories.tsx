import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { Pin, Plus, Trash, X } from 'lucide-react';
import { fn } from 'storybook/test';
import { IconButton } from '../src/IconButton';
import { iconButtonSizes, iconButtonVariants } from '../src/icon-button.props.gen';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/IconButton/예시',
  component: IconButton,
  tags: ['!autodocs'],
  args: {
    icon: <Plus />,
    label: '추가',
    onClick: fn(),
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── 보기 ────────────────────────────────────────────────────────────────

const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-gap-md)',
};
const caption: CSSProperties = {
  font: 'var(--ds-font-body-sm-weight) var(--ds-font-body-sm-size) / var(--ds-font-body-sm-line-height) var(--ds-font-body-sm-family)',
  color: 'var(--ds-color-text-subtle)',
};

/** size 3종: 지름 32 · 40 · 48px */
export const Sizes: Story = {
  parameters: {
    dsCode: iconButtonSizes
      .flatMap((size) => [
        `<IconButton size="${size}" icon={<Plus />} label="추가" />`,
        `<IconButton size="${size}" variant="secondary" icon={<X />} label="닫기" />`,
      ])
      .join('\n'),
  },
  render: (args) => (
    <div style={row}>
      {iconButtonSizes.map((size) => (
        <IconButton key={size} {...args} size={size} label={`추가 ${size}`} />
      ))}
      {iconButtonSizes.map((size) => (
        <IconButton
          key={size}
          {...args}
          size={size}
          variant="secondary"
          icon={<X />}
          label={`닫기 ${size}`}
        />
      ))}
    </div>
  ),
};

const STATES = [
  'default',
  'hover',
  'pressed',
  'focus',
  'disabled',
  'aria-disabled',
  'loading',
] as const;

/**
 * variant × size × 상태 표. hover · pressed · focus 는 storybook-addon-pseudo-states 로 고정해 보여 준다.
 * 4단계(비교)에서 Figma와 나란히 볼 화면.
 */
export const States: Story = {
  parameters: {
    dsCode: [
      '{/* hover · pressed · focus는 CSS가 처리해서 코드가 같다 */}',
      ...iconButtonVariants.map(
        (variant) => `<IconButton variant="${variant}" icon={<Plus />} label="추가" />`,
      ),
      '<IconButton icon={<Plus />} label="추가" disabled />',
      '<IconButton icon={<Plus />} label="추가" aria-disabled />',
      '<IconButton icon={<Plus />} label="추가" loading />',
    ].join('\n'),
    pseudo: {
      hover: ['.state-hover'],
      active: ['.state-pressed'],
      focusVisible: ['.state-focus'],
    },
  },
  render: (args) => (
    <table style={{ borderSpacing: 'var(--ds-spacing-gap-md)' }}>
      <thead>
        <tr>
          <th style={caption}>variant · size</th>
          {STATES.map((state) => (
            <th key={state} style={caption}>
              {state}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {iconButtonVariants.flatMap((variant) =>
          iconButtonSizes.map((size) => (
            <tr key={`${variant}-${size}`}>
              <th style={caption}>
                {variant} · {size}
              </th>
              {STATES.map((state) => (
                <td key={state}>
                  <IconButton
                    {...args}
                    variant={variant}
                    size={size}
                    className={`state-${state}`}
                    disabled={state === 'disabled'}
                    aria-disabled={state === 'aria-disabled'}
                    loading={state === 'loading'}
                  />
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  ),
};

/** 상태가 바뀌는 동작: 아이콘(빈 핀 → 채워진 핀)과 이름(고정 → 고정 풀기)을 함께 바꾼다 */
export const Toggle: Story = {
  parameters: {
    dsCode: `export function PinButton() {
  const [pinned, setPinned] = useState(false);
  return (
    <IconButton
      variant="ghost"
      label={pinned ? '고정 풀기' : '고정'}
      icon={<Pin fill={pinned ? 'currentColor' : 'none'} />}
      onClick={() => setPinned(!pinned)}
    />
  );
}`,
  },
  render: function Render(args) {
    const [pinned, setPinned] = useState(false);
    return (
      <div style={row}>
        <IconButton
          {...args}
          variant="ghost"
          label={pinned ? '고정 풀기' : '고정'}
          icon={<Pin fill={pinned ? 'currentColor' : 'none'} />}
          onClick={() => setPinned(!pinned)}
        />
        <span style={caption}>{pinned ? '고정됨' : '고정 안 됨'}</span>
      </div>
    );
  },
};

/** 목록: 같은 이름의 버튼은 aria-describedby 로 대상을 연결한다 */
export const InList: Story = {
  parameters: {
    dsCode: `<span id="memo-0">우유, 달걀, 식빵 사기</span>
<IconButton
  variant="ghost"
  size="sm"
  icon={<Trash />}
  label="삭제"
  aria-describedby="memo-0"
/>`,
  },
  render: (args) => (
    <div>
      {['우유, 달걀, 식빵 사기', '주말에 읽을 책 찾아보기'].map((memo, index) => (
        <div key={memo} style={{ ...row, justifyContent: 'space-between' }}>
          <span id={`memo-${index}`}>{memo}</span>
          <IconButton
            {...args}
            variant="ghost"
            size="sm"
            icon={<Trash />}
            label="삭제"
            aria-describedby={`memo-${index}`}
          />
        </div>
      ))}
    </div>
  ),
};
