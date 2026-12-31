import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { fn } from 'storybook/test';
import { Button } from '../src/Button';
import { buttonSizes, buttonVariants } from '../src/button.props.gen';

// 보여 주기만 하는 화면. 탭은 Code 하나만 보인다. Code 탭에는 parameters.dsCode 가 나온다
// (.storybook/docs/code.ts 가 import 줄을 붙이고, npm run code:check 가 타입을 검사한다)

const meta = {
  title: 'Components/Button/예시',
  component: Button,
  tags: ['!autodocs'],
  args: {
    label: '저장',
    onClick: fn(),
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── 보기 ────────────────────────────────────────────────────────────────

const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-gap-md)',
};
const column: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-spacing-gap-lg)',
};
const caption: CSSProperties = {
  font: 'var(--ds-font-body-sm-weight) var(--ds-font-body-sm-size) / var(--ds-font-body-sm-line-height) var(--ds-font-body-sm-family)',
  color: 'var(--ds-color-text-subtle)',
};

/** variant 4종 × 아이콘 없음 · 앞 아이콘 · 뒤 아이콘 */
export const Variants: Story = {
  parameters: {
    dsCode: buttonVariants
      .flatMap((variant) => [
        `<Button variant="${variant}" label="${variant}" />`,
        `<Button variant="${variant}" label="추가" iconStart={<Plus />} />`,
        `<Button variant="${variant}" label="다음" iconEnd={<ArrowRight />} />`,
      ])
      .join('\n'),
  },
  render: (args) => (
    <div style={column}>
      {buttonVariants.map((variant) => (
        <div key={variant} style={row}>
          <Button {...args} variant={variant} label={variant} />
          <Button {...args} variant={variant} label="추가" iconStart={<Plus />} />
          <Button {...args} variant={variant} label="다음" iconEnd={<ArrowRight />} />
        </div>
      ))}
    </div>
  ),
};

/** size 3종: 높이 32 · 40 · 48px */
export const Sizes: Story = {
  parameters: {
    dsCode: buttonSizes
      .flatMap((size) => [
        `<Button size="${size}" label="크기 ${size}" />`,
        `<Button size="${size}" label="추가" iconStart={<Plus />} />`,
        `<Button size="${size}" variant="secondary" label="다음" iconEnd={<ArrowRight />} />`,
      ])
      .join('\n'),
  },
  render: (args) => (
    <div style={column}>
      {buttonSizes.map((size) => (
        <div key={size} style={row}>
          <Button {...args} size={size} label={`크기 ${size}`} />
          <Button {...args} size={size} label="추가" iconStart={<Plus />} />
          <Button {...args} size={size} variant="secondary" label="다음" iconEnd={<ArrowRight />} />
        </div>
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

const pseudo = {
  hover: ['.state-hover'],
  active: ['.state-pressed'],
  focusVisible: ['.state-focus'],
};

/**
 * variant × size × 상태 표. hover · pressed · focus 는 storybook-addon-pseudo-states 로 고정해 보여 준다.
 * 4단계(비교)에서 Figma와 나란히 볼 화면.
 */
export const States: Story = {
  parameters: {
    pseudo,
    dsCode: [
      '{/* hover · pressed · focus는 CSS가 처리해서 코드가 같다 */}',
      '<Button label="저장" />',
      '<Button label="저장" disabled />',
      '<Button label="저장" aria-disabled />',
      '<Button label="저장" loading />',
    ].join('\n'),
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
        {buttonVariants.flatMap((variant) =>
          buttonSizes.map((size) => (
            <tr key={`${variant}-${size}`}>
              <th style={caption}>
                {variant} · {size}
              </th>
              {STATES.map((state) => (
                <td key={state}>
                  <Button
                    {...args}
                    variant={variant}
                    size={size}
                    label="저장"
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

/**
 * 누를 수 없는 세 상태를 나란히 비교한다. loading 만 variant 색을 유지한다.
 * Tab 키로 이동하면 disabled 는 건너뛰고, aria-disabled 와 loading 은 라인이 보인다.
 */
export const Unavailable: Story = {
  parameters: {
    dsCode: buttonVariants
      .flatMap((variant) => [
        `<Button variant="${variant}" label="저장" />`,
        `<Button variant="${variant}" label="저장" disabled />`,
        `<Button variant="${variant}" label="저장" aria-disabled />`,
        `<Button variant="${variant}" label="저장" loading />`,
      ])
      .join('\n'),
  },
  render: (args) => (
    <table style={{ borderSpacing: 'var(--ds-spacing-gap-lg)' }}>
      <thead>
        <tr>
          <th style={caption}>variant</th>
          {['기본', 'disabled', 'aria-disabled', 'loading'].map((name) => (
            <th key={name} style={caption}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {buttonVariants.map((variant) => (
          <tr key={variant}>
            <th style={caption}>{variant}</th>
            <td>
              <Button {...args} variant={variant} />
            </td>
            <td>
              <Button {...args} variant={variant} disabled />
            </td>
            <td>
              <Button {...args} variant={variant} aria-disabled />
            </td>
            <td>
              <Button {...args} variant={variant} loading />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

const THEMES = [
  { theme: 'light', name: '라이트' },
  { theme: 'dark', name: '다크' },
] as const;

/**
 * disabled 와 aria-disabled 를 라이트와 다크에서 나란히 비교한다.
 * 배경은 같고 글자 진하기가 다르다. 마지막 열은 aria-disabled 에 포커스가 온 모습이다.
 */
export const DisabledCompare: Story = {
  globals: { theme: 'light' }, // 두 모드를 함께 보여 주므로 전환 버튼과 상관없이 고정한다
  parameters: {
    pseudo,
    dsCode: buttonVariants
      .flatMap((variant) => [
        `<Button variant="${variant}" label="저장" disabled />`,
        `<Button variant="${variant}" label="저장" aria-disabled />`,
      ])
      .join('\n'),
  },
  render: (args) => (
    <div style={{ ...row, alignItems: 'stretch' }}>
      {THEMES.map(({ theme, name }) => (
        <div
          key={theme}
          data-theme={theme}
          style={{
            padding: 'var(--ds-spacing-inset-xl)',
            background: 'var(--ds-color-background-default)',
          }}
        >
          <table style={{ borderSpacing: 'var(--ds-spacing-gap-lg)' }}>
            <thead>
              <tr>
                {[name, 'disabled', 'aria-disabled', '포커스'].map((title) => (
                  <th key={title} style={caption}>
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {buttonVariants.map((variant) => (
                <tr key={variant}>
                  <th style={caption}>{variant}</th>
                  <td>
                    <Button {...args} variant={variant} disabled />
                  </td>
                  <td>
                    <Button {...args} variant={variant} aria-disabled />
                  </td>
                  <td>
                    <Button {...args} variant={variant} aria-disabled className="state-focus" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  ),
};

/** aria-disabled 버튼을 누르면 onDisabledClick 으로 이유를 안내한다. 마우스, Enter, Space 모두 같다. */
export const DisabledReason: Story = {
  parameters: {
    dsCode: `export function PayButton() {
  const [message, setMessage] = useState('');
  return (
    <>
      <Button
        label="결제하기"
        aria-disabled
        onDisabledClick={() => setMessage('약관에 동의하면 결제할 수 있습니다.')}
      />
      <div role="status">{message}</div>
    </>
  );
}`,
  },
  render: function Render(args) {
    const [message, setMessage] = useState('');
    return (
      <div style={column}>
        <Button
          {...args}
          label="결제하기"
          aria-disabled
          onDisabledClick={() => setMessage('약관에 동의하면 결제할 수 있습니다.')}
        />
        <div role="status" style={caption}>
          {message || '버튼을 눌러 보세요.'}
        </div>
      </div>
    );
  },
};

const LINE_BACKGROUNDS = [
  { name: '흰색 배경', color: '--ds-color-white', dark: false },
  { name: '하늘색 배경', color: '--ds-color-sky-400', dark: false },
  { name: '남색 배경', color: '--ds-color-navy-900', dark: true },
  { name: '다크 페이지 배경', color: '--ds-color-midnight-900', dark: true },
  { name: '다크 면 배경', color: '--ds-color-midnight-800', dark: true },
] as const;

/**
 * hover · focus 라인을 여러 배경에서 확인한다. 바깥부터 띠 1px, 선 1px, 띠 2px.
 * 라이트는 흰 띠와 남색 선, 다크는 어두운 띠와 흰 선이다.
 * ghost 는 배경이 투명해서, 글자가 보이는 배경(라이트는 밝은 쪽, 다크는 어두운 쪽)에만 놓는다.
 */
export const Focus: Story = {
  parameters: {
    pseudo,
    dsCode: [
      '{/* 포커스 라인은 Button에 들어 있어서 따로 넣을 코드가 없다 */}',
      ...buttonVariants.map((variant) => `<Button variant="${variant}" label="${variant}" />`),
      '<Button label="aria-disabled" aria-disabled />',
    ].join('\n'),
  },
  render: (args, { globals }) => (
    <div style={column}>
      {LINE_BACKGROUNDS.map(({ name, color, dark }) => (
        <div key={name}>
          <div style={caption}>{name}</div>
          <div
            style={{
              ...column,
              padding: 'var(--ds-spacing-inset-lg)',
              background: `var(${color})`,
            }}
          >
            {buttonSizes.map((size) => (
              <div key={size} style={row}>
                {buttonVariants
                  .filter((variant) => variant !== 'ghost' || dark === (globals.theme === 'dark'))
                  .map((variant) => (
                    <Button
                      key={variant}
                      {...args}
                      variant={variant}
                      size={size}
                      label={`${variant} ${size}`}
                      className="state-focus"
                    />
                  ))}
                <Button
                  {...args}
                  size={size}
                  label="aria-disabled"
                  className="state-focus"
                  aria-disabled
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

const clipBox: CSSProperties = {
  overflow: 'hidden',
  background: 'var(--ds-color-background-pressed)',
};

/** 라인은 버튼 둘레 4px에 그려진다. overflow: hidden 영역에 여유가 없으면 잘린다. */
export const FocusClipping: Story = {
  parameters: {
    pseudo,
    dsCode: `{/* overflow: hidden 영역에는 안쪽 여백을 4px 이상 둔다 */}
<div style={{ overflow: 'hidden', padding: 'var(--ds-spacing-inset-xs)' }}>
  <Button label="저장" />
  <Button variant="secondary" label="취소" />
</div>`,
  },
  render: (args) => (
    <div style={{ ...column, alignItems: 'flex-start' }}>
      <div>
        <div style={caption}>좋은 예: padding 4px. 라인이 모두 보인다</div>
        <div style={{ ...row, ...clipBox, padding: 'var(--ds-spacing-inset-xs)' }}>
          <Button {...args} className="state-focus" />
          <Button {...args} variant="secondary" label="취소" className="state-focus" />
        </div>
      </div>
      <div>
        <div style={caption}>나쁜 예: 여유가 없음. 라인이 잘려 보이지 않는다</div>
        <div style={{ ...row, ...clipBox, gap: 0 }}>
          <Button {...args} className="state-focus" />
          <Button {...args} variant="secondary" label="취소" className="state-focus" />
        </div>
      </div>
    </div>
  ),
};
