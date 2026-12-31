import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../src/Button';
import { getButtonState } from '../src/button.state';
import { buttonSizes, buttonVariants } from '../src/button.props.gen';

// Button 동작 테스트 — spec.md 완료 기준 · a11y.md 체크리스트를 play 함수로 확인한다 (npm run test).
// 문서 페이지에는 나오지 않는다(!autodocs).

const meta = {
  title: 'Components/Button/Tests',
  component: Button,
  tags: ['!autodocs', 'tests'],
  args: {
    label: '저장',
    onClick: fn(),
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--ds-spacing-gap-md)',
};

/** 기본: type="button", 누르면 onClick */
export const Basic: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    await expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** 키보드: Tab · Shift+Tab 으로 오가고, Enter 와 Space 로 한 번씩 누른다 */
export const Keyboard: Story = {
  render: (args) => (
    <div style={row}>
      <Button {...args} />
      <Button label="다음" />
    </div>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '다음' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(button).toHaveFocus();
  },
};

/** 아이콘은 장식용: 스크린리더에서 숨김 */
export const IconsHidden: Story = {
  render: (args) => (
    <div style={row}>
      {buttonVariants.map((variant) => (
        <Button
          key={variant}
          {...args}
          variant={variant}
          label="추가"
          iconStart={<Plus />}
          iconEnd={<ArrowRight />}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const icons = canvasElement.querySelectorAll('svg');
    await expect(icons.length).toBe(buttonVariants.length * 2);
    for (const svg of icons) await expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
  },
};

/** 크기별 높이 32 · 40 · 48px, 아이콘이 있어도 같다 */
export const SizeHeights: Story = {
  render: (args) => (
    <div style={row}>
      {buttonSizes.map((size) => (
        <div key={size} style={row}>
          <Button {...args} size={size} label={`크기 ${size}`} />
          <Button {...args} size={size} label={`아이콘 ${size}`} iconStart={<Plus />} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const expected = { sm: 32, md: 40, lg: 48 } as const;
    for (const size of buttonSizes) {
      await expect(
        canvas.getByRole('button', { name: `크기 ${size}` }).getBoundingClientRect().height,
      ).toBe(expected[size]);
      await expect(
        canvas.getByRole('button', { name: `아이콘 ${size}` }).getBoundingClientRect().height,
      ).toBe(expected[size]);
    }
  },
};

const Around = ({ children }: { children: ReactNode }) => (
  <div style={row}>
    <button type="button">앞</button>
    {children}
    <button type="button">뒤</button>
  </div>
);

/** disabled: 누를 수 없고 Tab으로 건너뛴다 */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <Around>
      <Button {...args} />
    </Around>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    canvas.getByRole('button', { name: '앞' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '뒤' })).toHaveFocus();
  },
};

/** loading: 클릭 · Enter · Space 를 막고, 포커스와 너비를 유지하며, "저장 처리 중"으로 읽힌다 */
export const Loading: Story = {
  args: { loading: true },
  render: (args) => (
    <div style={row}>
      <Button {...args} />
      <Button {...args} loading={false} label="저장" data-testid="reference" />
    </div>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole('button', { name: '저장 처리 중' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).not.toBeDisabled();

    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(button).toHaveFocus();

    // 너비 유지: 같은 글자의 일반 버튼과 너비가 같다
    const reference = canvas.getByTestId('reference');
    await expect(button.getBoundingClientRect().width).toBe(
      reference.getBoundingClientRect().width,
    );
  },
};

/** disabled 와 loading 이 함께면 disabled 가 우선한다 */
export const DisabledOverLoading: Story = {
  args: { disabled: true, loading: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    await expect(button).toBeDisabled();
    await expect(button).not.toHaveAttribute('aria-busy');
    await expect(button.querySelector('svg')).toBeNull();
  },
};

const onDisabledClick = fn();
const onParentClick = fn();
const onNativeParentClick = fn();

/** 마우스 · Enter · Space 로 한 번씩 누른다 */
async function pressThreeWays(
  button: HTMLElement,
  userEvent: { click: (el: Element) => Promise<void>; keyboard: (keys: string) => Promise<void> },
) {
  await userEvent.click(button);
  button.focus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
}

/** aria-disabled: Tab 으로 포커스가 가고, 세 입력 모두 onClick 과 부모에 전달되지 않으며 onDisabledClick 만 실행된다 */
export const AriaDisabled: Story = {
  render: (args) => (
    // 부모로 클릭이 전달되는지 확인한다 (React 처리와 브라우저 기본 처리 둘 다)
    <div ref={(el) => el?.addEventListener('click', onNativeParentClick)} onClick={onParentClick}>
      <Around>
        <Button {...args} label="막힘" aria-disabled onDisabledClick={onDisabledClick} />
        <Button {...args} label="문자열" aria-disabled="true" onDisabledClick={onDisabledClick} />
        <Button {...args} label="꺼짐" aria-disabled="false" onDisabledClick={onDisabledClick} />
      </Around>
    </div>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const mocks = [onDisabledClick, onParentClick, onNativeParentClick];
    for (const mock of mocks) mock.mockClear();

    canvas.getByRole('button', { name: '앞' }).focus();
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: '막힘' });
    await expect(button).toHaveFocus();
    await expect(button).not.toBeDisabled();

    for (const [index, name] of ['막힘', '문자열'].entries()) {
      await pressThreeWays(canvas.getByRole('button', { name }), userEvent);
      await expect(onDisabledClick).toHaveBeenCalledTimes(3 * (index + 1));
    }
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(onParentClick).not.toHaveBeenCalled();
    await expect(onNativeParentClick).not.toHaveBeenCalled();

    // 대조: aria-disabled="false" 는 평소처럼 동작한다
    onDisabledClick.mockClear();
    await pressThreeWays(canvas.getByRole('button', { name: '꺼짐' }), userEvent);
    await expect(args.onClick).toHaveBeenCalledTimes(3);
    await expect(onParentClick).toHaveBeenCalledTimes(3);
    await expect(onNativeParentClick).toHaveBeenCalled();
    await expect(onDisabledClick).not.toHaveBeenCalled();
  },
};

/** onDisabledClick 은 disabled · loading 에서 실행되지 않는다 */
export const DisabledClickOnlyAria: Story = {
  render: (args) => (
    <div style={row}>
      <Button {...args} label="비활성" disabled onDisabledClick={onDisabledClick} />
      <Button {...args} label="로딩" loading onDisabledClick={onDisabledClick} />
      <Button {...args} label="둘 다" loading aria-disabled onDisabledClick={onDisabledClick} />
    </div>
  ),
  play: async ({ canvas, args, userEvent }) => {
    onDisabledClick.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: '비활성' }));
    await pressThreeWays(canvas.getByRole('button', { name: '로딩 처리 중' }), userEvent);
    await pressThreeWays(canvas.getByRole('button', { name: '둘 다 처리 중' }), userEvent);
    await expect(onDisabledClick).not.toHaveBeenCalled();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const onSubmit = fn((event: { preventDefault: () => void }) => event.preventDefault());

/** 폼 안: type 기본값(button)은 제출하지 않고, loading · aria-disabled 는 제출과 초기화를 막는다 */
export const InForm: Story = {
  render: (args) => (
    <form onSubmit={onSubmit} style={row}>
      <input aria-label="이름" defaultValue="design-source" />
      {/* 입력창에서 Enter 를 누르면 브라우저가 폼의 첫 submit 버튼을 누른다 */}
      <Button {...args} type="submit" label="막힌 제출" aria-disabled />
      <Button {...args} type="reset" label="막힌 초기화" aria-disabled />
      <Button {...args} label="기본 type" />
      <Button {...args} type="submit" loading label="제출" />
      <Button {...args} type="submit" variant="secondary" label="진짜 제출" />
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    onSubmit.mockClear();
    const input = canvas.getByRole('textbox', { name: '이름' });
    await userEvent.type(input, '!{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: '기본 type' }));
    for (const name of ['막힌 제출', '막힌 초기화', '제출 처리 중'])
      await pressThreeWays(canvas.getByRole('button', { name }), userEvent);
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input).toHaveValue('design-source!');
    // 대조: 일반 submit 버튼은 제출한다 (테스트가 실제로 제출을 감지하는지 확인)
    await userEvent.click(canvas.getByRole('button', { name: '진짜 제출' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  },
};

/** 긴 글자는 한 줄로 유지하고, 너비가 제한되면 말줄임한다 */
export const LongLabel: Story = {
  args: { label: '변경 사항을 모두 저장하고 다음 단계로 이동합니다', iconEnd: <ArrowRight /> },
  render: (args) => (
    <div style={{ width: 'calc(var(--ds-size-control-lg) * 4)' }}>
      <Button {...args} />
    </div>
  ),
  play: async ({ canvasElement, canvas }) => {
    const button = canvas.getByRole('button');
    const box = canvasElement.querySelector('div')!.getBoundingClientRect();
    await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(box.width);
    await expect(button.getBoundingClientRect().height).toBe(40);
    const label = button.querySelector('span span:not([aria-hidden])') as HTMLElement;
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
  },
};

/** fullWidth: 부모 너비를 채운다 */
export const FullWidth: Story = {
  args: { fullWidth: true, iconStart: <Plus /> },
  render: (args) => (
    <div style={{ width: 'calc(var(--ds-size-control-lg) * 6)' }}>
      <Button {...args} />
    </div>
  ),
  play: async ({ canvasElement, canvas }) => {
    const box = canvasElement.querySelector('div')!.getBoundingClientRect();
    await expect(canvas.getByRole('button').getBoundingClientRect().width).toBe(box.width);
  },
};

/** data 속성: 서비스가 스타일을 맞추는 입구 (이름과 값은 약속) */
export const DataAttributes: Story = {
  render: (args) => (
    <div style={row}>
      {buttonVariants.flatMap((variant) =>
        buttonSizes.map((size) => (
          <Button
            key={`${variant}-${size}`}
            {...args}
            variant={variant}
            size={size}
            label={`${variant} ${size}`}
          />
        )),
      )}
      <Button {...args} label="기본값" />
      <Button {...args} label="비활성" disabled />
      <Button {...args} label="로딩" loading />
      <Button {...args} label="둘 다" disabled loading />
      <Button {...args} label="aria" aria-disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const attrs = (name: string) => {
      const { dataset } = canvas.getByRole('button', { name });
      return [dataset.ds, dataset.variant, dataset.size, dataset.dsState];
    };
    for (const variant of buttonVariants)
      for (const size of buttonSizes)
        await expect(attrs(`${variant} ${size}`)).toEqual(['button', variant, size, 'default']);
    await expect(attrs('기본값')).toEqual(['button', 'primary', 'md', 'default']);
    await expect(attrs('비활성')[3]).toBe('disabled');
    await expect(attrs('로딩 처리 중')[3]).toBe('loading');
    await expect(attrs('둘 다')[3]).toBe('disabled');
    await expect(attrs('aria')[3]).toBe('default');
  },
};

/** Radix 등이 넘기는 data-state 는 그대로 두고, 약속한 data-ds-* 는 서비스가 넘겨도 바뀌지 않는다 */
export const ForwardedDataAttributes: Story = {
  render: (args) => {
    const fromService = {
      'data-state': 'open',
      'data-testid': 'menu-trigger',
      'data-ds': 'other',
      'data-variant': 'other',
      'data-size': 'other',
      'data-ds-state': 'other',
    };
    return (
      <div style={row}>
        <Button {...args} {...fromService} label="메뉴" />
        <Button {...args} label="일반" />
        <Button {...args} {...fromService} label="로딩" loading />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const menu = canvas.getByRole('button', { name: '메뉴' });
    await expect(menu).toHaveAttribute('data-state', 'open');
    await expect(menu).toHaveAttribute('data-testid', 'menu-trigger');
    await expect(menu).toHaveAttribute('data-ds', 'button');
    await expect(menu).toHaveAttribute('data-variant', 'primary');
    await expect(menu).toHaveAttribute('data-size', 'md');
    await expect(menu).toHaveAttribute('data-ds-state', 'default');
    // 넘기지 않았으면 Button이 data-state 를 만들지 않는다
    await expect(canvas.getByRole('button', { name: '일반' })).not.toHaveAttribute('data-state');
    // 두 상태가 섞이지 않는다
    const loading = canvas.getByRole('button', { name: '로딩 처리 중' });
    await expect(loading).toHaveAttribute('data-state', 'open');
    await expect(loading).toHaveAttribute('data-ds-state', 'loading');
  },
};

/**
 * 테스트에서는 마우스를 실제로 올릴 수 없으므로, 불러온 CSS의 :hover 규칙을 .is-hover 로 복사해 고정한다.
 * (storybook-addon-pseudo-states 는 play 가 끝난 뒤에 적용되어 여기서는 쓸 수 없다)
 */
function freezeHover(root: HTMLElement) {
  const flatten = (list: CSSRuleList): CSSRule[] =>
    [...list].flatMap((rule) => (rule instanceof CSSMediaRule ? flatten(rule.cssRules) : [rule]));
  const rules = [...document.styleSheets]
    .flatMap((sheet) => flatten(sheet.cssRules))
    .filter((rule) => rule instanceof CSSStyleRule && rule.selectorText.includes(':hover'))
    .map((rule) => rule.cssText.replaceAll(':hover', '.is-hover'));
  const style = document.createElement('style');
  style.textContent = rules.join('\n');
  root.append(style);
  return rules.length;
}

/** hover 는 포커스와 똑같이 보이고, disabled · aria-disabled · loading 에서는 바뀌지 않는다 */
export const HoverLikeFocus: Story = {
  globals: { theme: 'light' }, // 라이트의 색 값을 확인한다
  render: (args) => (
    <div style={row}>
      {buttonVariants.flatMap((variant) => [
        <Button
          key={`${variant}-h`}
          {...args}
          variant={variant}
          label={`${variant} hover`}
          className="is-hover"
        />,
        <Button key={`${variant}-f`} {...args} variant={variant} label={`${variant} focus`} />,
      ])}
      <Button {...args} label="비활성" className="is-hover" disabled />
      <Button {...args} label="aria" className="is-hover" aria-disabled />
      <Button {...args} label="로딩" className="is-hover" loading />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(freezeHover(canvasElement)).toBeGreaterThan(0);
    const look = (name: string) => {
      const css = getComputedStyle(canvas.getByRole('button', { name }));
      return [
        css.backgroundColor,
        css.color,
        css.borderColor,
        css.outline,
        css.outlineOffset,
        css.boxShadow,
      ];
    };
    for (const variant of buttonVariants) {
      canvas.getByRole('button', { name: `${variant} focus` }).focus();
      await expect(look(`${variant} hover`)).toEqual(look(`${variant} focus`));
      await expect(look(`${variant} hover`)[5]).toContain('rgb(255, 255, 255)');
    }
    for (const name of ['비활성', 'aria', '로딩 처리 중'])
      await expect(look(name)[5]).toContain('rgba(0, 0, 0, 0)');
  },
};

/** 모양은 radius.pill 을 따르고, 입력창 등이 쓰는 radius.control 을 바꿔도 달라지지 않는다 */
export const PillShape: Story = {
  render: (args) => (
    <div style={{ ...row, '--ds-radius-control': '0px' } as CSSProperties}>
      {buttonSizes.map((size) => (
        <Button key={size} {...args} size={size} label={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of buttonSizes)
      await expect(getComputedStyle(canvas.getByRole('button', { name: size })).borderRadius).toBe(
        '9999px',
      );
  },
};

/** 라인은 버튼 바깥 4px(흰 2 · 남색 1 · 흰 1)에 그려지고, 버튼 크기와 자리는 그대로다 */
export const FocusOutside: Story = {
  globals: { theme: 'light' }, // 라이트의 색 값을 확인한다
  render: (args) => (
    <div style={row}>
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant} label={variant} />
      ))}
      <Button {...args} label="aria" aria-disabled />
      <Button {...args} label="로딩" loading />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const name of [...buttonVariants, 'aria', '로딩 처리 중']) {
      const button = canvas.getByRole('button', { name });
      const css = getComputedStyle(button);
      const before = button.getBoundingClientRect().toJSON();
      await expect(css.outlineColor).toBe('rgba(0, 0, 0, 0)');
      await userEvent.tab();
      await expect(button).toHaveFocus();
      await expect(css.outlineColor).toBe('rgb(5, 23, 102)');
      await expect(css.outlineStyle).toBe('solid');
      await expect(css.outlineWidth).toBe('1px');
      await expect(css.outlineOffset).toBe('2px');
      await expect(css.boxShadow).toBe('rgb(255, 255, 255) 0px 0px 0px 4px');
      await expect(button.getBoundingClientRect().toJSON()).toEqual(before);
    }
  },
};

/** secondary 테두리는 모든 상태에서 2px이고, 다른 variant와 높이 · 너비가 같다 */
export const SecondaryBorder: Story = {
  render: (args) => (
    <div style={row}>
      {buttonSizes.flatMap((size) => [
        <Button key={`${size}-p`} {...args} size={size} data-testid={`${size}-primary`} />,
        ...(['default', 'disabled', 'aria', 'loading'] as const).map((state) => (
          <Button
            key={`${size}-${state}`}
            {...args}
            variant="secondary"
            size={size}
            disabled={state === 'disabled'}
            aria-disabled={state === 'aria'}
            loading={state === 'loading'}
            data-testid={`${size}-${state}`}
          />
        )),
      ])}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of buttonSizes) {
      const primary = canvas.getByTestId(`${size}-primary`).getBoundingClientRect();
      for (const state of ['default', 'disabled', 'aria', 'loading']) {
        const secondary = canvas.getByTestId(`${size}-${state}`);
        await expect(getComputedStyle(secondary).borderWidth).toBe('2px');
        await expect(secondary.getBoundingClientRect().height).toBe(primary.height);
        await expect(secondary.getBoundingClientRect().width).toBeCloseTo(primary.width, 2);
      }
    }
  },
};

/** disabled · aria-disabled 는 회색, loading 은 variant 색을 유지한다. ghost 배경은 투명하다 */
export const UnavailableColors: Story = {
  globals: { theme: 'light' }, // 라이트의 색 값을 확인한다
  render: (args) => (
    <div style={row}>
      {buttonVariants.flatMap((variant) => [
        <Button key={`${variant}-b`} {...args} variant={variant} data-testid={`${variant}-base`} />,
        <Button
          key={`${variant}-d`}
          {...args}
          variant={variant}
          disabled
          data-testid={`${variant}-disabled`}
        />,
        <Button
          key={`${variant}-a`}
          {...args}
          variant={variant}
          aria-disabled
          data-testid={`${variant}-aria`}
        />,
        <Button
          key={`${variant}-l`}
          {...args}
          variant={variant}
          loading
          data-testid={`${variant}-loading`}
        />,
      ])}
    </div>
  ),
  play: async ({ canvas }) => {
    const colors = (id: string) => {
      const css = getComputedStyle(canvas.getByTestId(id));
      return [css.backgroundColor, css.color, css.borderColor];
    };
    for (const variant of buttonVariants) {
      const background = variant === 'ghost' ? 'rgba(0, 0, 0, 0)' : 'rgb(229, 231, 235)';
      await expect(colors(`${variant}-disabled`).slice(0, 2)).toEqual([
        background,
        'rgb(156, 163, 175)',
      ]);
      await expect(colors(`${variant}-aria`).slice(0, 2)).toEqual([background, 'rgb(75, 85, 99)']);
      await expect(colors(`${variant}-loading`)).toEqual(colors(`${variant}-base`));
    }
  },
};

/** 다크: 라인은 어두운 띠와 흰 선, 비활성은 회색이고 두 비활성의 글자색이 다르다 */
export const DarkColors: Story = {
  globals: { theme: 'dark' },
  render: (args) => (
    <div style={row}>
      <Button {...args} label="기본" />
      <Button {...args} label="보조" variant="secondary" />
      <Button {...args} label="비활성" disabled />
      <Button {...args} label="aria" aria-disabled />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const css = (name: string) => getComputedStyle(canvas.getByRole('button', { name }));
    await expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(11, 16, 32)');
    await expect(css('기본').backgroundColor).toBe('rgb(87, 187, 235)');
    await expect(css('기본').color).toBe('rgb(5, 23, 102)');
    await expect(css('보조').borderColor).toBe('rgb(249, 250, 251)');
    await expect(css('비활성').backgroundColor).toBe('rgb(31, 41, 55)');
    await expect(css('비활성').color).toBe('rgb(156, 163, 175)');
    await expect(css('aria').backgroundColor).toBe('rgb(31, 41, 55)');
    await expect(css('aria').color).toBe('rgb(229, 231, 235)');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '기본' })).toHaveFocus();
    await expect(css('기본').outlineColor).toBe('rgb(255, 255, 255)');
    await expect(css('기본').boxShadow).toBe('rgb(11, 16, 32) 0px 0px 0px 4px');
  },
};

/** 누르면 색이 0.2초로 바뀌고, 떼면 바로 돌아온다. 라인은 0.1초로 바뀐다. 동작 줄이기 설정에서는 바로 바뀐다 (테스트 브라우저는 동작 줄이기가 켜져 있다) */
export const ReducedMotion: Story = {
  play: async ({ canvas }) => {
    await expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
    const button = canvas.getByRole('button');
    await expect(getComputedStyle(button).transitionDuration).toBe('0s');
    const rules = [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .filter((item): item is CSSStyleRule => item instanceof CSSStyleRule)
      .filter((item) => button.matches(item.selectorText.replace(/:active$/, '')));
    const base = rules.find((rule) => rule.style.transitionProperty.startsWith('background-color'));
    await expect(base?.style.transitionProperty).toBe(
      'background-color, color, border-color, outline-color, box-shadow',
    );
    await expect(base?.style.transitionDuration).toBe('0s, 0s, 0s, 0.1s, 0.1s');
    const active = rules.find(
      (rule) => rule.selectorText.endsWith(':active') && rule.style.transitionDuration,
    );
    await expect(active?.style.transitionDuration).toBe('0.2s, 0.2s, 0.2s, 0.1s, 0.1s');
  },
};

/** 동작 줄이기: 스피너는 멈추지 않고 느리게 돈다 (0.8초 → 2.4초) */
export const SpinnerReducedMotion: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    const spinner = canvas.getByRole('button').querySelector('svg')!;
    const { animationDuration, animationIterationCount } = getComputedStyle(spinner);
    await expect(animationDuration).toBe('2.4s');
    await expect(animationIterationCount).toBe('infinite');
  },
};

/** 글자의 세로는 자르지 않고(g · y 아래쪽), 너비가 좁으면 가로만 말줄임한다 */
export const LabelClip: Story = {
  render: (args) => (
    <div style={{ width: 'var(--ds-spacing-layout-xl)' }}>
      <Button {...args} label="Saving a very long label" />
    </div>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('Saving a very long label');
    const css = getComputedStyle(label);
    await expect(css.overflowX).toBe('clip');
    await expect(css.overflowY).toBe('visible');
    await expect(css.textOverflow).toBe('ellipsis');
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    const button = canvas.getByRole('button').getBoundingClientRect();
    await expect(label.getBoundingClientRect().right).toBeLessThan(button.right);
  },
};

/** docs/theming.md "방법 C" 예시: data 속성으로 범위를 좁혀 토큰을 바꿔도 hover 표시가 유지된다 */
export const ThemedByDataAttribute: Story = {
  globals: { theme: 'light' }, // 라이트의 색 값을 확인한다
  render: (args) => (
    <div className="service" style={row}>
      <style>{`
        .service [data-ds='button'] { --ds-radius-pill: var(--ds-radius-md); }
        .service [data-ds='button'][data-variant='secondary'] { border-style: dashed; }
        .service [data-ds='button'][data-ds-state='loading'] { opacity: 0.6; }
      `}</style>
      <Button {...args} label="주요" />
      <Button {...args} label="주요 hover" className="is-hover" />
      <Button {...args} label="보조" variant="secondary" />
      <Button {...args} label="로딩" loading />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const css = (name: string) => getComputedStyle(canvas.getByRole('button', { name }));
    const token = (name: string) => {
      const probe = document.createElement('i');
      probe.style.color = `var(${name})`;
      canvasElement.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    };
    await expect(freezeHover(canvasElement)).toBeGreaterThan(0);
    const primary = token('--ds-color-primary');

    await expect(css('주요').borderRadius).toBe('8px');
    await expect(css('주요').backgroundColor).toBe(primary);
    await expect(css('주요 hover').backgroundColor).toBe(primary);
    await expect(css('주요 hover').outlineColor).toBe('rgb(5, 23, 102)');
    await expect(css('보조').borderStyle).toBe('dashed');
    await expect(css('주요').borderStyle).toBe('solid');
    await expect(css('로딩 처리 중').opacity).toBe('0.6');
    await expect(css('주요').opacity).toBe('1');
  },
};

/** 상태 로직(button.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  play: async () => {
    const of = (disabled: boolean, loading: boolean, ariaDisabled: boolean) => {
      const { state, blocked } = getButtonState({ disabled, loading, ariaDisabled });
      return `${state} ${blocked}`;
    };
    await expect(of(false, false, false)).toBe('default false');
    await expect(of(false, false, true)).toBe('default true');
    await expect(of(false, true, false)).toBe('loading true');
    await expect(of(false, true, true)).toBe('loading true');
    await expect(of(true, false, false)).toBe('disabled false');
    await expect(of(true, true, true)).toBe('disabled false');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 버튼 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: (args) => (
    <div style={{ pointerEvents: 'none' }}>
      <Button {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    const look = () => {
      const { outlineColor, boxShadow, backgroundColor } = getComputedStyle(button);
      return { outlineColor, boxShadow, backgroundColor };
    };
    const base = look();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(look().outlineColor).not.toBe(base.outlineColor));
    await new Promise((done) => setTimeout(done, 150)); // 전환 0.1초
    const focused = look();
    await expect(focused.backgroundColor).toBe(base.backgroundColor);
    button.setAttribute('data-focus-hidden', 'true');
    await waitFor(() => expect(look()).toEqual(base));
    button.removeAttribute('data-focus-hidden');
    button.blur();
    button.setAttribute('data-focus-visible', 'true');
    await waitFor(() => expect(look()).toEqual(focused));
  },
};
