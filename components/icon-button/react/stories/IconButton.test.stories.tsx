import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, type CSSProperties } from 'react';
import { Plus } from 'lucide-react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../../../button/react/src/Button';
import { buttonSizes, buttonVariants } from '../../../button/react/src/button.props.gen';
import { IconButton } from '../src/IconButton';
import { getIconButtonState } from '../src/icon-button.state';
import { iconButtonSizes, iconButtonVariants } from '../src/icon-button.props.gen';

// IconButton 동작 테스트와 Button 비교 — spec.md 완료 기준 · a11y.md 체크리스트를 play 함수로 확인한다 (npm run test).
// 문서 페이지에는 나오지 않는다(!autodocs).

const meta = {
  title: 'Components/IconButton/Tests',
  component: IconButton,
  tags: ['!autodocs', 'tests'],
  args: {
    icon: <Plus />,
    label: '추가',
    onClick: fn(),
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--ds-spacing-gap-md)',
};

// ── Button과 비교 ─────────────────────────────────────────────────────────

/** 불러온 CSS의 :hover · :active · :focus-visible 을 클래스로 복사해 고정한다 (Button.test.stories.tsx 의 freezeHover 와 같은 방법) */
const FROZEN = {
  hover: [':hover', '.is-hover'],
  pressed: [':active', '.is-pressed'],
  focus: [':focus-visible', '.is-focus'],
} as const;
function freezeStates(root: HTMLElement) {
  const flatten = (list: CSSRuleList): CSSRule[] =>
    [...list].flatMap((rule) =>
      rule instanceof CSSMediaRule
        ? matchMedia(rule.conditionText).matches
          ? flatten(rule.cssRules)
          : []
        : [rule],
    );
  const rules = [...document.styleSheets].flatMap((sheet) => flatten(sheet.cssRules));
  const style = document.createElement('style');
  style.textContent = rules
    .filter((rule) => rule instanceof CSSStyleRule)
    .flatMap((rule) =>
      Object.values(FROZEN)
        .filter(([pseudo]) => rule.selectorText.includes(pseudo))
        .map(([pseudo, name]) => rule.cssText.replaceAll(pseudo, name)),
    )
    .join('\n');
  root.append(style);
}

const COMPARED_STATES = {
  default: {},
  hover: { className: 'is-hover' },
  pressed: { className: 'is-pressed' },
  focus: { className: 'is-focus' },
  disabled: { disabled: true },
  'aria-disabled': { 'aria-disabled': true },
  'aria-disabled focus': { 'aria-disabled': true, className: 'is-focus' },
  loading: { loading: true },
  'loading focus': { loading: true, className: 'is-focus' },
} as const;

/** 두 컴포넌트가 같아야 하는 모양. 너비와 글자 모양만 다르다 */
const SAME = [
  'backgroundColor',
  'color',
  'borderColor',
  'borderWidth',
  'borderStyle',
  'borderRadius',
  'outlineColor',
  'outlineStyle',
  'outlineWidth',
  'outlineOffset',
  'boxShadow',
  'height',
  'opacity',
  'cursor',
] as const;
const look = (element: Element) => {
  const css = getComputedStyle(element);
  return Object.fromEntries(SAME.map((name) => [name, css[name]]));
};
/** 아이콘과 스피너의 색과 크기. 처리 중인 Button에는 감춘 아이콘 뒤에 스피너가 있어서 마지막 것을 본다 */
const iconLook = (element: Element) => {
  const css = getComputedStyle([...element.querySelectorAll('svg')].at(-1)!);
  return [css.stroke, css.width, css.height, css.animationDuration];
};
/** 전환 시간. 테스트 브라우저는 동작 줄이기가 켜져 있어서, 적용된 값이 아니라 CSS 규칙을 읽는다 */
const transitions = (element: Element) =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules])
    .filter((rule) => rule instanceof CSSStyleRule)
    .filter(
      (rule) =>
        rule.style.transitionDuration && element.matches(rule.selectorText.replace(/:active$/, '')),
    )
    .map((rule) => [
      rule.selectorText.endsWith(':active'),
      rule.style.transitionProperty,
      rule.style.transitionDuration,
    ]);

/**
 * 색 · 테두리 · 라인 · 전환이 Button과 같은지 비교한다. 코드를 두 벌 두는 대신 이 테스트가 어긋나는 것을 막는다.
 * variant 4 × size 3 × 상태 9. 라이트와 다크로 한 번씩 돈다. 실패하면 Button과 IconButton의 CSS를 함께 고친다.
 */
export const SameAsButton: Story = {
  render: (args) => (
    <div>
      {buttonVariants.map((variant) => (
        <div key={variant} style={row}>
          {buttonSizes.flatMap((size) =>
            Object.entries(COMPARED_STATES).map(([state, props]) => {
              const id = `${variant} ${size} ${state}`;
              return (
                <span key={id} style={row}>
                  <Button
                    variant={variant}
                    size={size}
                    label="A"
                    iconStart={<Plus />}
                    data-testid={`${id} button`}
                    {...props}
                  />
                  <IconButton
                    {...args}
                    variant={variant}
                    size={size}
                    data-testid={`${id} icon`}
                    {...props}
                  />
                </span>
              );
            }),
          )}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(iconButtonVariants).toEqual(buttonVariants);
    await expect(iconButtonSizes).toEqual(buttonSizes);
    freezeStates(canvasElement);
    const different: unknown[] = [];
    const seen = new Set<string>();
    for (const variant of buttonVariants)
      for (const size of buttonSizes)
        for (const state of Object.keys(COMPARED_STATES)) {
          const id = `${variant} ${size} ${state}`;
          const [button, icon] = ['button', 'icon'].map((x) =>
            canvas.getByTestId(`${id} ${x}`),
          ) as [HTMLElement, HTMLElement];
          const [a, b] = [look(button), look(icon)];
          for (const name of SAME)
            if (a[name] !== b[name]) different.push([id, name, a[name], b[name]]);
          if (iconLook(button).join() !== iconLook(icon).join())
            different.push([id, '아이콘', iconLook(button), iconLook(icon)]);
          if (size === 'md') seen.add(`${variant} ${JSON.stringify(a)}`);
        }
    await expect(different).toEqual([]);
    // 대조: 상태가 정말 고정됐는지 확인한다. hover와 focus만 모양이 같아서 variant마다 8가지다
    await expect(seen.size).toBe(buttonVariants.length * 8);
    const [button, icon] = ['button', 'icon'].map((x) =>
      canvas.getByTestId(`primary md default ${x}`),
    );
    await expect(transitions(button!)).toHaveLength(2);
    await expect(transitions(icon!)).toEqual(transitions(button!));
  },
};

// ── 이름과 크기 ──────────────────────────────────────────────────────────

/** 이름은 label 이다. 아이콘은 숨기고, 서비스가 넘긴 aria-label 은 쓰지 않는다 */
export const Name: Story = {
  render: (args) => (
    <div style={row}>
      <IconButton {...args} />
      <IconButton {...args} label="삭제" loading />
      <IconButton {...args} label="저장" loading loadingLabel="중" />
      {/* TypeScript는 JSX의 aria-label 을 막지 못하므로 동작으로 지킨다 */}
      <IconButton {...args} {...{ 'aria-label': '다른 이름' }} label="닫기" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    for (const name of ['추가', '삭제 처리 중', '저장 중', '닫기'])
      await expect(canvas.getByRole('button', { name })).toBeVisible();
    for (const svg of canvasElement.querySelectorAll('svg'))
      await expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(4);
  },
};

// 필수 prop: 빠뜨리면 타입 검사가 실패한다 (npm run build 의 typecheck 가 확인한다). 화면에 그리지 않는다
void (() => [
  // @ts-expect-error label 이 없다
  <IconButton key="1" icon={<Plus />} />,
  // @ts-expect-error icon 이 없다
  <IconButton key="2" label="추가" />,
]);

/** 32 · 40 · 48px 원. 좁은 부모와 loading 에서도 같다 */
export const Circle: Story = {
  render: (args) => (
    <div style={{ display: 'flex', width: 'var(--ds-size-control-sm)' }}>
      {iconButtonSizes.flatMap((size) => [
        <IconButton key={size} {...args} size={size} label={size} />,
        <IconButton key={`${size}-l`} {...args} size={size} label={size} loading />,
        <IconButton
          key={`${size}-s`}
          {...args}
          size={size}
          label={`${size} 2px`}
          variant="secondary"
        />,
      ])}
    </div>
  ),
  play: async ({ canvas }) => {
    const expected = { sm: 32, md: 40, lg: 48 } as const;
    for (const size of iconButtonSizes)
      for (const name of [size, `${size} 처리 중`, `${size} 2px`]) {
        const box = canvas.getByRole('button', { name }).getBoundingClientRect();
        const icon = canvas
          .getByRole('button', { name })
          .firstElementChild!.getBoundingClientRect();
        await expect([box.width, box.height]).toEqual([expected[size], expected[size]]);
        await expect(icon.x + icon.width / 2).toBeCloseTo(box.x + box.width / 2, 1);
        await expect(icon.y + icon.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
      }
  },
};

// ── 누르기 ───────────────────────────────────────────────────────────────

const onDisabledClick = fn();
const onParentClick = fn();
const onSubmit = fn((event: { preventDefault: () => void }) => event.preventDefault());

/** 마우스 · Enter · Space 로 한 번씩 누른다. 누를 수 없는 상태에서는 onClick · 폼 제출 · 부모 클릭을 모두 막는다 */
export const Press: Story = {
  render: (args) => (
    <form onSubmit={onSubmit} onClick={onParentClick} style={row}>
      <IconButton {...args} label="기본" onDisabledClick={onDisabledClick} />
      <IconButton {...args} label="비활성" disabled onDisabledClick={onDisabledClick} />
      <IconButton
        {...args}
        label="안내"
        type="submit"
        aria-disabled
        onDisabledClick={onDisabledClick}
      />
      <IconButton {...args} label="로딩" type="submit" loading onDisabledClick={onDisabledClick} />
      <IconButton {...args} label="제출" type="submit" />
    </form>
  ),
  play: async ({ canvas, args, userEvent }) => {
    const press = async (name: string) => {
      for (const mock of [onDisabledClick, onParentClick, onSubmit]) mock.mockClear();
      (args.onClick as ReturnType<typeof fn>).mockClear();
      const button = canvas.getByRole('button', { name });
      await userEvent.click(button);
      button.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      return [args.onClick, onDisabledClick, onParentClick, onSubmit].map(
        (mock) => (mock as ReturnType<typeof fn>).mock.calls.length,
      );
    };
    await expect(await press('기본')).toEqual([3, 0, 3, 0]);
    await expect((await press('비활성')).slice(0, 2)).toEqual([0, 0]);
    await expect(await press('안내')).toEqual([0, 3, 0, 0]);
    await expect(canvas.getByRole('button', { name: '안내' })).toHaveFocus();
    await expect(await press('로딩 처리 중')).toEqual([0, 0, 0, 0]);
    await expect(canvas.getByRole('button', { name: '로딩 처리 중' })).toHaveFocus();
    // 대조: 일반 submit 은 제출한다
    await expect(await press('제출')).toEqual([3, 0, 3, 3]);
  },
};

/** Tab: disabled 는 건너뛰고 aria-disabled 와 loading 은 멈춘다 */
export const Keyboard: Story = {
  render: (args) => (
    <div style={row}>
      <IconButton {...args} label="하나" />
      <IconButton {...args} label="비활성" disabled />
      <IconButton {...args} label="안내" aria-disabled />
      <IconButton {...args} label="로딩" loading />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const name of ['하나', '안내', '로딩 처리 중']) {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name })).toHaveFocus();
    }
  },
};

// ── 확장 ─────────────────────────────────────────────────────────────────

const ref = createRef<HTMLButtonElement>();

/** className · style · ref · 나머지 속성을 루트에 전달하고, 약속한 data 속성은 바뀌지 않는다 */
export const Extend: Story = {
  render: (args) => (
    <div style={row}>
      <IconButton
        {...args}
        {...{ 'data-ds': 'other', 'data-ds-state': 'other', 'data-state': 'open' }}
        ref={ref}
        className="service"
        style={{ order: 1 }}
        aria-describedby="memo"
        variant="danger"
        size="lg"
      />
      <IconButton {...args} label="비활성" disabled loading />
      <IconButton {...args} label="로딩" loading />
      <span id="memo">메모</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: '추가' });
    await expect(ref.current).toBe(button);
    await expect(button).toHaveClass('service');
    await expect(button).toHaveStyle({ order: '1' });
    await expect(button).toHaveAccessibleDescription('메모');
    await expect({ ...button.dataset }).toEqual({
      ds: 'icon-button',
      variant: 'danger',
      size: 'lg',
      dsState: 'default',
      state: 'open',
    });
    await expect(canvas.getByRole('button', { name: '비활성' }).dataset.dsState).toBe('disabled');
    await expect(canvas.getByRole('button', { name: '로딩 처리 중' }).dataset.dsState).toBe(
      'loading',
    );
  },
};

/** 상태 로직(icon-button.state.ts)은 화면 없이도 확인할 수 있다 */
export const StateLogic: Story = {
  play: async () => {
    const of = (disabled: boolean, loading: boolean, ariaDisabled: boolean) =>
      Object.values(getIconButtonState({ disabled, loading, ariaDisabled })).join(' ');
    await expect(of(false, false, false)).toBe('default false');
    await expect(of(false, false, true)).toBe('default true');
    await expect(of(false, true, true)).toBe('loading true');
    await expect(of(true, true, true)).toBe('disabled false');
  },
};

/** 포커스 라인은 배경을 바꾸지 않는다. focusWithRing 이 붙이는 두 속성으로 켜고 끈다 */
export const Ring: Story = {
  // 테스트를 돌리는 곳에 따라 마우스 커서가 버튼 위에 있을 수 있다. hover 라인이 섞이지 않게 막는다
  render: (args) => (
    <div style={{ pointerEvents: 'none' }}>
      <IconButton {...args} />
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
