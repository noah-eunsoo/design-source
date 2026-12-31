import type { Meta, StoryObj } from '@storybook/react-vite';
import tokenList from '@noah-eunsoo/tokens/tokens.json';
import { expect } from 'storybook/test';
import { contrastRatio } from './contrast';
import styles from './Tokens.module.css';

// 디자인 토큰 확인 페이지. 값은 packages/tokens/dist/tokens.json(npm run tokens)에서 읽는다.
type Token = {
  path: string;
  cssVar: string;
  type: string;
  value: string | number;
  ref?: string;
  /** 다크에서 값이 정해진 토큰만 */
  dark?: { value: string; ref?: string };
};

const tokens = tokenList as Token[];
const byPath = new Map(tokens.map((t) => [t.path, t]));
const get = (path: string): Token => {
  const token = byPath.get(path);
  if (!token) throw new Error(`토큰 없음: ${path}`);
  return token;
};

const PALETTE = ['gray', 'sky', 'navy', 'midnight', 'blue', 'red', 'green', 'yellow'];
const isPrimitiveColor = (t: Token) =>
  t.type === 'color' && (t.path === 'color.white' || PALETTE.includes(t.path.split('.')[1] ?? ''));
const semanticColors = tokens.filter((t) => t.type === 'color' && !isPrimitiveColor(t));
const group = (prefix: string) => tokens.filter((t) => t.path.startsWith(`${prefix}.`));
// 의미 토큰은 모두 원색을 참조한다(ref 있음). 원색은 값만 가진다.
const primitives = (prefix: string) => group(prefix).filter((t) => !t.ref);
const semantics = (prefix: string) => group(prefix).filter((t) => t.ref);
const SPACING_ROLES = [
  ['inset', '안쪽 여백 (padding)'],
  ['gap', '요소 사이 간격 (gap)'],
  ['layout', '레이아웃 (구역 · 페이지 여백)'],
] as const;
const TYPE_ROLES = ['heading', 'body', 'label'] as const;
const TYPE_SIZES = ['lg', 'md', 'sm'] as const;
const typeVar = (role: string, size: string, prop: string) =>
  `var(--ds-font-${role}-${size}-${prop})`;

// 명도 대비 확인 조합: text = 4.5:1, ui = 3:1, exempt = 기준 예외(비활성), decorative = 장식용
type Kind = 'text' | 'ui' | 'exempt' | 'decorative';
const BACKGROUNDS = ['color.background.default', 'color.background.subtle'];
const PAIRS: { fg: string; bg: string; kind: Kind }[] = [
  ...[
    'color.text.default',
    'color.text.subtle',
    'color.status.danger',
    'color.status.success',
    'color.status.warning',
  ].flatMap((fg) => BACKGROUNDS.map((bg) => ({ fg, bg, kind: 'text' as const }))),
  { fg: 'color.text.on-primary', bg: 'color.primary', kind: 'text' },
  { fg: 'color.text.on-primary', bg: 'color.primary-hover', kind: 'text' },
  { fg: 'color.text.on-pressed', bg: 'color.primary-pressed', kind: 'text' },
  { fg: 'color.text.on-pressed', bg: 'color.background.pressed', kind: 'text' },
  { fg: 'color.text.default', bg: 'color.background.hover', kind: 'text' },
  ...['color.danger', 'color.danger-hover', 'color.danger-pressed'].map((bg) => ({
    fg: 'color.text.on-danger',
    bg,
    kind: 'text' as const,
  })),
  ...[...BACKGROUNDS, 'color.background.disabled'].map((bg) => ({
    fg: 'color.text.aria-disabled',
    bg,
    kind: 'text' as const,
  })),
  { fg: 'color.border.focus', bg: 'color.border.focus-gap', kind: 'ui' },
  { fg: 'color.border.strong', bg: 'color.background.hover', kind: 'ui' },
  ...['color.border.strong', 'color.border.focus'].flatMap((fg) =>
    BACKGROUNDS.map((bg) => ({ fg, bg, kind: 'ui' as const })),
  ),
  ...[...BACKGROUNDS, 'color.background.disabled'].map((bg) => ({
    fg: 'color.text.disabled',
    bg,
    kind: 'exempt' as const,
  })),
  ...BACKGROUNDS.map((bg) => ({ fg: 'color.border.default', bg, kind: 'decorative' as const })),
];
const REQUIRED: Record<Kind, number | null> = { text: 4.5, ui: 3, exempt: null, decorative: null };
const KIND_LABEL: Record<Kind, string> = {
  text: '텍스트 4.5:1',
  ui: 'UI 요소 3:1',
  exempt: '예외 (비활성)',
  decorative: '장식용',
};

function Swatch({ token }: { token: Token }) {
  return (
    <div className={styles.swatch}>
      <div className={styles.chips}>
        <div className={styles.chip} style={{ background: `var(${token.cssVar})` }} />
        {token.dark && (
          <div
            data-theme="dark"
            className={styles.chip}
            style={{ background: `var(${token.cssVar})` }}
          />
        )}
      </div>
      <span className={styles.name}>{token.path}</span>
      {token.dark ? (
        <>
          <span className={styles.meta}>
            라이트 {token.ref} {String(token.value)}
          </span>
          <span className={styles.meta}>
            다크 {token.dark.ref} {token.dark.value}
          </span>
        </>
      ) : (
        <span className={styles.meta}>{String(token.value)}</span>
      )}
    </div>
  );
}

function SizeTable({ list }: { list: Token[] }) {
  return (
    <table className={styles.table}>
      <tbody>
        {list.map((t) => (
          <tr key={t.path}>
            <td className={styles.mono}>{t.path}</td>
            <td className={styles.meta}>{t.ref ?? ''}</td>
            <td>{String(t.value)}</td>
            <td className={styles.fill}>
              <div className={styles.bar} style={{ width: `var(${t.cssVar})` }} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RadiusRow({ list }: { list: Token[] }) {
  return (
    <div className={styles.row}>
      {list.map((t) => (
        <div key={t.path} className={styles.swatch}>
          <div className={styles.radiusBox} style={{ borderRadius: `var(${t.cssVar})` }} />
          <span className={styles.name}>{t.path}</span>
          {t.ref && <span className={styles.meta}>{t.ref}</span>}
          <span className={styles.meta}>{String(t.value)}</span>
        </div>
      ))}
    </div>
  );
}

function BorderRow({ list }: { list: Token[] }) {
  return (
    <div className={styles.row}>
      {list.map((t) => (
        <div key={t.path} className={styles.swatch}>
          <div className={styles.borderBox} style={{ borderWidth: `var(${t.cssVar})` }} />
          <span className={styles.name}>{t.path}</span>
          {t.ref && <span className={styles.meta}>{t.ref}</span>}
          <span className={styles.meta}>{String(t.value)}</span>
        </div>
      ))}
    </div>
  );
}

const THEMES = [
  { theme: 'light', name: '라이트', valueOf: (t: Token) => String(t.value) },
  { theme: 'dark', name: '다크', valueOf: (t: Token) => String(t.dark?.value ?? t.value) },
] as const;

function ContrastTable({ theme, valueOf }: Pick<(typeof THEMES)[number], 'theme' | 'valueOf'>) {
  return (
    <table className={`${styles.table} ${styles.themed}`} data-theme={theme}>
      <thead>
        <tr>
          <th>미리보기</th>
          <th>전경</th>
          <th>배경</th>
          <th>대비</th>
          <th>기준</th>
          <th>결과</th>
        </tr>
      </thead>
      <tbody>
        {PAIRS.map(({ fg, bg, kind }) => {
          const ratio = contrastRatio(valueOf(get(fg)), valueOf(get(bg)));
          const required = REQUIRED[kind];
          const result =
            required === null ? (
              <span className={styles.exempt}>—</span>
            ) : ratio >= required ? (
              <span className={styles.pass}>통과</span>
            ) : (
              <span className={styles.fail}>미달</span>
            );
          const isBorder = fg.startsWith('color.border');
          return (
            <tr key={`${fg}-${bg}`}>
              <td>
                <span
                  className={styles.sample}
                  style={{
                    background: `var(${get(bg).cssVar})`,
                    color: isBorder ? `var(--ds-color-text-default)` : `var(${get(fg).cssVar})`,
                    outline: isBorder
                      ? `var(--ds-border-width-focus) solid var(${get(fg).cssVar})`
                      : undefined,
                  }}
                >
                  가나다 Aa
                </span>
              </td>
              <td className={styles.mono}>{fg}</td>
              <td className={styles.mono}>{bg}</td>
              <td>{ratio.toFixed(2)}:1</td>
              <td>{KIND_LABEL[kind]}</td>
              <td>{result}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TokensPage() {
  return (
    <div className={styles.page}>
      <section className={styles.section}>
        <h1 className={styles.heading}>의미 색상</h1>
        <p className={styles.note}>
          컴포넌트는 이 토큰만 사용합니다. 라이트와 다크는 이름이 같고 참조하는 원색만 다릅니다. 색
          상자는 왼쪽이 라이트, 오른쪽이 다크입니다.
        </p>
        <div className={styles.semanticGrid}>
          {semanticColors.map((t) => (
            <Swatch key={t.path} token={t} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>명도 대비 (WCAG AA)</h1>
        {THEMES.map(({ theme, name, valueOf }) => (
          <div key={theme} className={styles.section}>
            <h2 className={styles.subheading}>{name}</h2>
            <ContrastTable theme={theme} valueOf={valueOf} />
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>의미 간격</h1>
        <p className={styles.note}>컴포넌트와 Figma 디자인은 이 간격만 씁니다.</p>
        {SPACING_ROLES.map(([role, label]) => (
          <div key={role} className={styles.section}>
            <h2 className={styles.subheading}>
              spacing.{role} — {label}
            </h2>
            <SizeTable list={semantics(`spacing.${role}`)} />
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>의미 크기</h1>
        <p className={styles.note}>컨트롤 높이(size.control)와 아이콘 크기(size.icon).</p>
        <SizeTable list={semantics('size')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>의미 모서리</h1>
        <RadiusRow list={semantics('radius')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>의미 테두리 두께</h1>
        <BorderRow list={semantics('border-width')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>타이포 묶음</h1>
        <p className={styles.note}>
          묶음마다 size · weight · line-height · family를 가집니다. Figma에서는 같은 이름의 텍스트
          스타일(font/label/md 등)입니다.
        </p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>묶음</th>
              <th>size</th>
              <th>weight</th>
              <th>line-height</th>
              <th>미리보기</th>
            </tr>
          </thead>
          <tbody>
            {TYPE_ROLES.flatMap((role) =>
              TYPE_SIZES.map((size) => {
                const base = `font.${role}.${size}`;
                const cell = (prop: string) => {
                  const t = get(`${base}.${prop}`);
                  return (
                    <td className={styles.mono}>
                      {String(t.value)}
                      <br />
                      <span className={styles.meta}>{t.ref}</span>
                    </td>
                  );
                };
                return (
                  <tr key={base}>
                    <td className={styles.mono}>{base}</td>
                    {cell('size')}
                    {cell('weight')}
                    {cell('line-height')}
                    <td
                      style={{
                        fontFamily: typeVar(role, size, 'family'),
                        fontSize: typeVar(role, size, 'size'),
                        fontWeight: typeVar(role, size, 'weight'),
                        lineHeight: typeVar(role, size, 'line-height'),
                      }}
                    >
                      디자인 시스템 Design System
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>원색 팔레트</h1>
        <Swatch token={get('color.white')} />
        {PALETTE.map((name) => (
          <div key={name} className={styles.section}>
            <h2 className={styles.subheading}>{name}</h2>
            <div className={styles.grid}>
              {group(`color.${name}`).map((t) => (
                <Swatch key={t.path} token={t} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>원색 간격</h1>
        <SizeTable list={primitives('spacing')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>원색 모서리</h1>
        <RadiusRow list={primitives('radius')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>원색 테두리 두께</h1>
        <BorderRow list={primitives('border-width')} />
      </section>

      <section className={styles.section}>
        <h1 className={styles.heading}>원색 타이포그래피</h1>
        <p className={styles.note}>
          font-family.base:{' '}
          <span className={styles.mono}>{String(get('font-family.base').value)}</span>
        </p>
        <h2 className={styles.subheading}>크기</h2>
        <table className={styles.table}>
          <tbody>
            {group('font-size').map((t) => (
              <tr key={t.path}>
                <td className={styles.mono}>{t.path}</td>
                <td>{String(t.value)}</td>
                <td style={{ fontSize: `var(${t.cssVar})` }}>디자인 시스템 Design System</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2 className={styles.subheading}>굵기</h2>
        <table className={styles.table}>
          <tbody>
            {group('font-weight').map((t) => (
              <tr key={t.path}>
                <td className={styles.mono}>{t.path}</td>
                <td>{String(t.value)}</td>
                <td style={{ fontWeight: `var(${t.cssVar})` }}>디자인 시스템 Design System</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2 className={styles.subheading}>줄 높이</h2>
        <div className={styles.row}>
          {group('line-height').map((t) => (
            <div key={t.path} className={`${styles.swatch} ${styles.narrow}`}>
              <span className={styles.name}>
                {t.path} · {String(t.value)}
              </span>
              <p
                className={styles.chip}
                style={{
                  lineHeight: `var(${t.cssVar})`,
                  height: 'auto',
                  margin: 0,
                  padding: 'var(--ds-spacing-2)',
                }}
              >
                디자인 토큰은 기획·디자인·개발이 함께 쓰는 하나의 원본입니다.
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Tokens',
  component: TokensPage,
  globals: { theme: 'light' }, // 두 모드를 함께 보여 주므로 전환 버튼과 상관없이 고정한다
  parameters: {
    layout: 'fullscreen',
    // 명도 대비 표는 예외 조합(비활성 · 장식용)을 일부러 보여 주고, 대비를 직접 계산해 표시한다.
    // 그래서 이 페이지만 axe의 color-contrast 검사를 끈다. 다른 접근성 검사는 그대로 실행한다.
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
} satisfies Meta<typeof TokensPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 라이트와 다크 모두 기준에 못 미치는 조합이 없어야 한다 */
export const Tokens: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('통과').length).toBeGreaterThan(0);
    await expect(canvas.queryAllByText('미달')).toHaveLength(0);
  },
};
