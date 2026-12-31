// 토큰 → Figma "Foundations" 페이지를 만드는 코드 생성. Storybook · 가이드 사이트와 같은 순서와 묶음(pages.ts)을 쓴다.
// 결과는 scripts/figma/out/13-foundations.js. 실행하면 만든 견본을 다시 읽어 토큰과 비교한다 (README.md)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contrastRatio } from '../../apps/storybook/src/foundations/contrast.ts';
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
} from '../../apps/storybook/src/foundations/pages.ts';
import { run } from './components/foundations-runtime.mjs';

const ROOT = join(import.meta.dirname, '../..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const tokens = JSON.parse(read('packages/tokens/dist/tokens.json'));
const get = (path) => {
  const token = tokens.find((t) => t.path === path);
  if (!token) throw new Error(`토큰 없음: ${path}`);
  return token;
};
const starts = (prefix, semantic) =>
  tokens.filter((t) => t.path.startsWith(prefix) && Boolean(t.ref) === semantic);
const sources = ['color.light', 'border-width', 'radius', 'size', 'spacing'].map((name) =>
  JSON.parse(read(`tokens/semantic/${name}.json`)),
);
const descriptionOf = (path) => {
  for (const source of sources) {
    const node = path.split('.').reduce((at, key) => at?.[key], source);
    if (node?.$description) return node.$description;
  }
  return '';
};
const varOf = (path) => path.replaceAll('.', '/');
const valueIn = (token, mode) => String((mode === 'Dark' && token.dark?.value) || token.value);
const refIn = (token, mode) =>
  ((mode === 'Dark' && token.dark?.ref) || token.ref || '').replace(/[{}]/g, '');

/* ── 그림의 재료. 뜻은 components/foundations-runtime.mjs ── */
const text = (x, s = 'body/sm', c = 'text/default', w) => ({ x, s, c, ...(w ? { w } : {}) });
const quiet = (x, w = 'fill') => text(x, 'body/sm', 'text/subtle', w);
const col = (g, k, rest = {}) => ({ d: 'v', g, k, ...rest });
const row = (g, k, rest = {}) => ({ d: 'h', g, k, ...rest });
const wrap = (k) => row('lg', k, { wrap: 1, w: 'fill', n: '견본' });
const card = (title, k, rest = {}) =>
  col('lg', [...(title ? [text(title, 'heading/sm')] : []), ...k], {
    n: title || '카드',
    p: 'xl',
    w: 'fill',
    bg: 'background/default',
    bd: 'border/default',
    r: 'container',
    ...rest,
  });
const name = (path) => text(path, 'label/md');

const colorPanel = (mode) =>
  card(
    mode === 'Dark' ? '다크' : '라이트',
    COLOR_GROUPS.flatMap(([title, prefix]) => [
      text(title, 'label/lg'),
      wrap(
        starts(prefix, true).map((token) =>
          col(
            'xs',
            [
              { chip: varOf(token.path), want: valueIn(token, mode), W: 236, H: 48 },
              name(token.path),
              quiet(`${valueIn(token, mode)} · ${refIn(token, mode)}`),
            ],
            { w: 236, n: token.path },
          ),
        ),
      ),
    ]),
    { mode },
  );

const contrastHead = () =>
  row(
    'lg',
    [
      ['글자 · 테두리', 300],
      ['배경', 300],
      ['기준', 160],
      ['라이트', 96 + 16 + 120],
      ['다크', 96 + 16 + 120],
    ].map(([x, w]) => text(x, 'label/md', 'text/default', w)),
    { w: 'fill', n: '머리글' },
  );
const contrast = () =>
  PAIRS.map(({ fg, bg, kind }) =>
    row(
      'lg',
      [
        text(fg, 'body/sm', 'text/default', 300),
        text(bg, 'body/sm', 'text/default', 300),
        quiet(KIND_LABEL[kind], 160),
        ...['Light', 'Dark'].flatMap((mode) => {
          const ratio = contrastRatio(valueIn(get(fg), mode), valueIn(get(bg), mode));
          const need = REQUIRED[kind];
          if (need !== null && ratio < need) throw new Error(`대비 미달: ${fg} / ${bg} (${mode})`);
          return [
            // 테두리 색이 묻히지 않게 그 모드의 기본 배경 위에 둔다
            col('xs', [{ pair: [varOf(fg), varOf(bg)], border: fg.startsWith('color.border') }], {
              n: mode,
              mode,
              w: 96,
              p: 'xs',
              bg: 'background/default',
              r: 'mark',
            }),
            text(
              `${ratio.toFixed(1)}:1${need === null ? '' : ' 통과'}`,
              'body/sm',
              'text/default',
              120,
            ),
          ];
        }),
      ],
      { a: 1, w: 'fill', n: `${fg} / ${bg}` },
    ),
  );

const palette = () =>
  ['white', ...PALETTE].map((hue) =>
    col(
      'sm',
      [
        text(hue, 'label/lg'),
        row(
          'sm',
          (hue === 'white' ? [get('color.white')] : starts(`color.${hue}.`, false)).map((token) =>
            col(
              'xs',
              [
                { chip: varOf(token.path), want: token.value, W: 160, H: 40 },
                name(token.path),
                quiet(token.value),
              ],
              { w: 160, n: token.path },
            ),
          ),
          { n: '단계' },
        ),
      ],
      { w: 'fill', n: hue },
    ),
  );

const bars = (list) =>
  list.map((token) =>
    row(
      'lg',
      [
        text(token.path, 'label/md', 'text/default', 200),
        quiet(String(token.value), 64),
        // 0은 그릴 수 없어서 막대를 뺀다
        ...(parseFloat(token.value) ? [{ bar: varOf(token.path), want: token.value }] : []),
      ],
      { a: 1, w: 'fill', n: token.path },
    ),
  );
const barGroups = (groups) =>
  groups.map(([title, prefix]) =>
    card(title, [
      ...(descriptionOf(prefix) ? [quiet(descriptionOf(prefix))] : []),
      ...bars(starts(`${prefix}.`, true)),
    ]),
  );

const shapes = (list, kind) =>
  wrap(
    list.map((token) =>
      col(
        'xs',
        [
          { box: varOf(token.path), kind, want: token.value },
          name(token.path),
          quiet(String(token.value)),
          ...(descriptionOf(token.path) ? [quiet(descriptionOf(token.path))] : []),
        ],
        { w: 236, n: token.path },
      ),
    ),
  );

const CONTENT = {
  colors: [
    () => [row('lg', ['Light', 'Dark'].map(colorPanel), { w: 'fill', n: '라이트 · 다크' })],
    () => [card('', [contrastHead(), ...contrast()])],
    () => [card('', palette())],
  ],
  typography: [
    () =>
      TYPE_ROLES.map(([title, role]) =>
        card(
          title,
          TYPE_STEPS.map((step) => {
            const base = `font.${role}.${step}`;
            const meta = ['size', 'weight', 'line-height'].map((p) => get(`${base}.${p}`).value);
            return col(
              'xs',
              [text(SAMPLE, `${role}/${step}`), quiet(`${varOf(base)} · ${meta.join(' · ')}`)],
              { w: 'fill', n: base },
            );
          }),
        ),
      ),
    () => [
      card(
        '',
        ['font-size', 'font-weight', 'line-height', 'font-family'].map((prefix) =>
          quiet(
            `${prefix}: ${starts(`${prefix}.`, false)
              .map(
                (t) =>
                  `${t.path.split('.')[1]} ${String(t.value).split(',')[0].replaceAll("'", '')}`,
              )
              .join(' · ')}`,
          ),
        ),
      ),
    ],
  ],
  spacing: [
    () => barGroups(SPACING_GROUPS),
    () => barGroups(SIZE_GROUPS),
    () => [card('', bars(starts('spacing.', false)))],
  ],
  shape: [
    () => [card('', [shapes(starts('radius.', true), 'radius')])],
    () => [card('', [shapes(starts('border-width.', true), 'border')])],
    () => [
      card('모서리', [shapes(starts('radius.', false), 'radius')]),
      card('테두리 두께', [shapes(starts('border-width.', false), 'border')]),
    ],
  ],
  icons: [
    () => [
      card('', [
        wrap(
          iconRowsOf(read('docs/icons.md')).map((icon) =>
            col(
              'xs',
              [
                { icon: `icon/${icon.name}` },
                name(`icon/${icon.name}`),
                quiet(icon.component),
                quiet(icon.use),
              ],
              { w: 236, n: icon.name },
            ),
          ),
        ),
      ]),
    ],
  ],
};

const SCREENS = FOUNDATIONS.map(({ id, title, lead, sections }, i) =>
  col(
    'xl',
    [
      col('xs', [text(title, 'heading/lg'), quiet(lead)], { w: 'fill', n: '제목' }),
      ...sections.map((section, k) =>
        col('lg', [text(section, 'heading/sm'), ...CONTENT[id][k]()], { w: 'fill', n: section }),
      ),
    ],
    { n: title, X: i * (1812 + 100), w: 1812, p: 'xl', bg: 'background/subtle', r: 'container' },
  ),
);

const body = run.toString();
const out = join(import.meta.dirname, 'out');
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, '13-foundations.js'),
  `const SCREENS = ${JSON.stringify(SCREENS)};\n${body.slice(body.indexOf('{') + 1, body.lastIndexOf('}'))}`,
);
console.log(`✔ scripts/figma/out/13-foundations.js (화면 ${SCREENS.length}개)`);
