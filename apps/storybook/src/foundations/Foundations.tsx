// 파운데이션(Foundations) 화면. Storybook과 가이드 사이트가 함께 쓴다. 순서와 이름은 pages.ts
//
// 라이트와 다크를 한 화면에 나란히 보여주므로, 색 견본은 CSS 변수가 아니라 그 모드의 값을 직접 칠한다.
// 화면의 글자와 테두리는 지금 켜진 모드를 따른다
import type { ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  LoaderCircle,
  Minus,
  Pin,
  Plus,
  QuestionMark,
  Trash,
  X,
  type LucideIcon,
} from 'lucide-react';
import iconsDoc from '../../../../docs/icons.md?raw';
import { contrastRatio } from './contrast';
import { CopyArea, CopyName } from './Copy';
import {
  COLOR_GROUPS,
  FOUNDATIONS,
  KIND_LABEL,
  PAIRS,
  PALETTE,
  REQUIRED,
  SAMPLE,
  SIZE_GROUPS,
  SPACING_GROUPS,
  TYPE_ROLES,
  TYPE_STEPS,
  iconRowsOf,
  type FoundationId,
} from './pages';
import {
  descriptionOf,
  get,
  primitives,
  refOf,
  semantics,
  valueIn,
  type Overrides,
  type Theme,
  type Token,
} from './tokens';
import styles from './Foundations.module.css';

type Props = { overrides?: Overrides };

const THEMES = [
  ['light', '라이트'],
  ['dark', '다크'],
] as const satisfies [Theme, string][];

function TokenName({ token }: { token: Token }) {
  return <CopyName text={`var(${token.cssVar})`}>{token.path}</CopyName>;
}

function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.scroll} role="group" aria-label={label} tabIndex={0}>
      <table className={styles.table}>{children}</table>
    </div>
  );
}

/* ── 색 ── */

function SemanticColors({ overrides }: Props) {
  return COLOR_GROUPS.map(([title, prefix]) => (
    <div key={title}>
      <h3>{title}</h3>
      <ul className={styles.colors}>
        {semantics('color')
          .filter(({ path }) => path.startsWith(prefix))
          .map((token) => (
            <li key={token.path}>
              <div className={styles.halves} aria-hidden="true">
                {THEMES.map(([theme]) => (
                  <span
                    key={theme}
                    style={{
                      background: valueIn(get('color.background.default'), theme, overrides),
                    }}
                  >
                    <i
                      style={{
                        background: valueIn(token, theme, overrides),
                        borderColor: valueIn(get('color.border.default'), theme, overrides),
                      }}
                    />
                  </span>
                ))}
              </div>
              <div className={styles.about}>
                <TokenName token={token} />
                {descriptionOf(token.path) ? <p>{descriptionOf(token.path)}</p> : null}
                <dl>
                  {THEMES.map(([theme, name]) => (
                    <div key={theme}>
                      <dt>{name}</dt>
                      <dd>
                        {valueIn(token, theme, overrides)} {refOf(token, theme, overrides)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
      </ul>
    </div>
  ));
}

function ContrastTable({ overrides }: Props) {
  return (
    <Scroll label="글자와 배경의 대비">
      <thead>
        <tr>
          <th>글자 · 테두리</th>
          <th>배경</th>
          <th>기준</th>
          {THEMES.map(([theme, name]) => (
            <th key={theme}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {PAIRS.map(({ fg, bg, kind }) => (
          <tr key={`${fg}-${bg}`}>
            <td>{fg}</td>
            <td>{bg}</td>
            <td>{KIND_LABEL[kind]}</td>
            {THEMES.map(([theme]) => {
              const [front, back] = [fg, bg].map((path) => valueIn(get(path), theme, overrides));
              const ratio = contrastRatio(front ?? '', back ?? '');
              const required = REQUIRED[kind];
              return (
                <td key={theme}>
                  <span
                    className={styles.pair}
                    aria-hidden="true"
                    style={
                      fg.startsWith('color.border')
                        ? { background: back, borderColor: front, color: 'transparent' }
                        : { background: back, color: front }
                    }
                  >
                    가나 Aa
                  </span>
                  {ratio.toFixed(1)}:1{' '}
                  {required === null ? null : ratio >= required ? '통과' : '미달'}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </Scroll>
  );
}

function Palette() {
  return (
    <>
      <p>용도별 색이 참조하는 값입니다. 컴포넌트에서 직접 쓰지 않습니다.</p>
      {[['white', [get('color.white')]] as const]
        .concat(PALETTE.map((name) => [name, primitives(`color.${name}`)] as never))
        .map(([name, list]) => (
          <div key={name}>
            <h3>{name}</h3>
            <ul className={styles.palette}>
              {list.map((token) => (
                <li key={token.path}>
                  <i style={{ background: String(token.value) }} aria-hidden="true" />
                  <TokenName token={token} />
                  <span>{token.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </>
  );
}

/* ── 글자 ── */

function TypeStyles() {
  return TYPE_ROLES.map(([title, role]) => (
    <div key={role}>
      <h3>{title}</h3>
      <ul className={styles.types}>
        {TYPE_STEPS.map((step) => {
          const base = `font.${role}.${step}`;
          const cssOf = (prop: string) => `var(${get(`${base}.${prop}`).cssVar})`;
          const css = {
            fontFamily: cssOf('family'),
            fontSize: cssOf('size'),
            fontWeight: cssOf('weight'),
            lineHeight: cssOf('line-height'),
          };
          const text = Object.entries(css)
            .map(
              ([key, value]) => `${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${value};`,
            )
            .join('\n');
          return (
            <li key={base}>
              <p style={css}>{SAMPLE}</p>
              <CopyName text={text}>{base}</CopyName>
              <span>
                {['size', 'weight', 'line-height']
                  .map((prop) => get(`${base}.${prop}`).value)
                  .join(' · ')}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

function TypePrimitives() {
  const rows = [
    ['font-size', '크기', 'fontSize'],
    ['font-weight', '굵기', 'fontWeight'],
    ['line-height', '줄 높이', 'lineHeight'],
  ] as const;
  return (
    <>
      <p>
        글꼴은 {String(get('font-family.base').value).split(',')[0]?.replaceAll("'", '')}입니다.
      </p>
      {rows.map(([prefix, title, prop]) => (
        <div key={prefix}>
          <h3>{title}</h3>
          <Scroll label={title}>
            <tbody>
              {primitives(prefix).map((token) => (
                <tr key={token.path}>
                  <td>
                    <TokenName token={token} />
                  </td>
                  <td>{token.value}</td>
                  <td style={{ [prop]: `var(${token.cssVar})` }}>
                    {SAMPLE}
                    {prefix === 'line-height' ? (
                      <>
                        <br />
                        둘째 줄까지의 거리
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </Scroll>
        </div>
      ))}
    </>
  );
}

/* ── 간격과 크기 ── */

function Bars({ title, list }: { title?: string; list: Token[] }) {
  const prefix = list[0]?.path.split('.').slice(0, -1).join('.') ?? '';
  return (
    <div>
      {title ? <h3>{title}</h3> : null}
      {title && descriptionOf(prefix) ? <p>{descriptionOf(prefix)}</p> : null}
      <Scroll label={title ?? '원래 값'}>
        <tbody>
          {list.map((token) => (
            <tr key={token.path}>
              <td>
                <TokenName token={token} />
              </td>
              <td>{token.value}</td>
              <td className={styles.barCell}>
                <i
                  className={styles.bar}
                  style={{ width: `var(${token.cssVar})` }}
                  aria-hidden="true"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </Scroll>
    </div>
  );
}

function BarGroups({ groups }: { groups: readonly (readonly [string, string])[] }) {
  return groups.map(([title, prefix]) => (
    <Bars key={prefix} title={title} list={semantics(prefix)} />
  ));
}

/* ── 모서리와 테두리 ── */

function Shapes({ list, kind }: { list: Token[]; kind: 'radius' | 'border' }) {
  return (
    <ul className={styles.shapes}>
      {list.map((token) => (
        <li key={token.path}>
          <i
            aria-hidden="true"
            style={{
              [kind === 'radius' ? 'borderRadius' : 'borderWidth']: `var(${token.cssVar})`,
            }}
          />
          <TokenName token={token} />
          <span>{token.value}</span>
          {descriptionOf(token.path) ? <p>{descriptionOf(token.path)}</p> : null}
        </li>
      ))}
    </ul>
  );
}

/* ── 아이콘 ── */

const ICONS: Record<string, LucideIcon> = {
  ArrowRight,
  Check,
  ChevronDown,
  LoaderCircle,
  Minus,
  Pin,
  Plus,
  QuestionMark,
  Trash,
  X,
};

function Icons() {
  return (
    <ul className={styles.icons}>
      {iconRowsOf(iconsDoc).map(({ name, use, component, figma }) => {
        const Icon = ICONS[component];
        if (!Icon) throw new Error(`Foundations.tsx 의 ICONS 에 ${component} 를 더해 주세요`);
        return (
          <li key={name}>
            <Icon aria-hidden="true" />
            <CopyName text={`import { ${component} } from 'lucide-react';`}>{component}</CopyName>
            <p>{use}</p>
            <span>Figma {figma}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ── 페이지 ── */

/** pages.ts 의 sections 와 같은 순서 */
const CONTENT: Record<FoundationId, ((props: Props) => ReactNode)[]> = {
  colors: [SemanticColors, ContrastTable, Palette],
  typography: [TypeStyles, TypePrimitives],
  spacing: [
    () => <BarGroups groups={SPACING_GROUPS} />,
    () => <BarGroups groups={SIZE_GROUPS} />,
    () => <Bars list={primitives('spacing')} />,
  ],
  shape: [
    () => <Shapes kind="radius" list={semantics('radius')} />,
    () => <Shapes kind="border" list={semantics('border-width')} />,
    () => (
      <>
        <h3>모서리</h3>
        <Shapes kind="radius" list={primitives('radius')} />
        <h3>테두리 두께</h3>
        <Shapes kind="border" list={primitives('border-width')} />
      </>
    ),
  ],
  icons: [Icons],
};

type PageProps = Props & {
  id: FoundationId;
  /** 제목 주소. 목차에서 쓴다 */
  slug?: (title: string) => string;
  /** 소개 아래에 덧붙이는 글 */
  children?: ReactNode;
};

export function FoundationPage({ id, overrides, slug, children }: PageProps) {
  const page = FOUNDATIONS.find((item) => item.id === id);
  if (!page) throw new Error(`없는 페이지: ${id}`);
  return (
    <CopyArea>
      <div className={styles.page}>
        <h1>{page.title}</h1>
        <p>{page.lead} 이름을 누르면 코드에 쓸 값이 복사됩니다.</p>
        {children}
        {page.sections.map((title, i) => {
          const Section = CONTENT[id][i];
          if (!Section) throw new Error(`${id} 의 "${title}" 내용이 없습니다`);
          return (
            <section key={title}>
              <h2 id={slug?.(title)}>{title}</h2>
              <Section overrides={overrides} />
            </section>
          );
        })}
      </div>
    </CopyArea>
  );
}
