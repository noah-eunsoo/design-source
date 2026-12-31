// components/ 문서 → Figma 컴포넌트와 "사용 예시" 화면을 만드는 코드 생성 (npm run figma:components)
// 실행 방법: scripts/figma/README.md
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as button from './components/button.mjs';
import * as iconButton from './components/icon-button.mjs';
import { common } from './components/common.mjs';
import { buttons, compact, screenX, texts } from './components/tree.mjs';
import { normalize, toSpec } from './components/docs.mjs';
import { KITS } from './components/kits.mjs';
import { HELPERS, usageOf } from './components/kit.mjs';
import { KIT } from './components/kit-runtime.mjs';
import { COMPONENT, ICONS, SCREENS, SPECS, VERIFY } from './components/runtime.mjs';

const OUT = 'scripts/figma/out';
// docs/icons.md의 표와 같게 둔다
const ICON_NAMES = [
  'loader-circle',
  'plus',
  'arrow-right',
  'check',
  'x',
  'trash',
  'pin',
  'minus',
  'chevron-down',
  'question-mark',
];
const FILLED = ['pin']; // 코드에서 채워서도 쓰는 아이콘 → icon/<이름>-filled
const LICENSE =
  'Icons: Lucide (ISC), some derived from Feather (MIT)\nhttps://github.com/lucide-icons/lucide/blob/main/LICENSE';

const iconPaths = {};
for (const name of ICON_NAMES) {
  const { __iconData } = await import(`lucide-react/dist/esm/icons/${name}.mjs`).catch(
    () =>
      import(
        new URL(`../../node_modules/lucide-react/dist/esm/icons/${name}.mjs`, import.meta.url)
      ),
  );
  const d = __iconData.node.map(([tag, attrs]) => {
    if (tag !== 'path') throw new Error(`${name}: path가 아닌 도형(${tag})은 지원하지 않습니다`);
    return attrs.d;
  });
  iconPaths[name] = { from: name, d };
  if (FILLED.includes(name)) iconPaths[`${name}-filled`] = { from: name, fill: true, d };
}

/** 컴포넌트마다 Figma 페이지 하나. id는 components/ 의 폴더 이름이자 만들 파일의 이름 */
const COMPONENTS = [
  ['button', button.BUTTON, button],
  ['icon-button', iconButton.COMPONENT, iconButton],
].map(([id, data, { props, list, comparison, usage }]) => ({
  id,
  B: {
    ...data,
    description: `저장소 components/${id}에서 만든 컴포넌트. 직접 고치지 않고 문서와 props.json을 고친다.`,
  },
  props,
  trees: [list, comparison, usage],
}));

// 비교할 값: 토큰의 실제 숫자
const tokens = JSON.parse(readFileSync('packages/tokens/dist/tokens.json', 'utf8'));
const value = Object.fromEntries(
  tokens.map((t) => [t.path.replaceAll('.', '/'), Number.parseFloat(t.value)]),
);
const valuesOf = (B) =>
  Object.fromEntries(
    [...Object.values(B.size), ...Object.values(B.border), ...B.ring.bands]
      .flatMap(Object.values)
      .filter((n) => value[n] >= 0)
      .map((n) => [n, value[n]]),
  );

const colorOf = (pick) =>
  Object.fromEntries(
    tokens
      .filter((t) => t.type === 'color' && t.ref)
      .map((t) => [t.path.replaceAll('.', '/'), pick(t).toLowerCase()]),
  );
const COLOR = { Light: colorOf((t) => t.value), Dark: colorOf((t) => t.dark?.value ?? t.value) };

const TYPE = { enum: 'VARIANT', string: 'TEXT', slot: 'INSTANCE_SWAP', boolean: 'BOOLEAN' };
const propsOf = (props) => {
  const shown = props.filter((p) => p.targets !== 'code');
  const out = Object.fromEntries(
    shown.map((p) => [p.name, [TYPE[p.type], p.default, p.values ? [...p.values].sort() : null]]),
  );
  // Figma의 아이콘 교체 속성에는 "없음"이 없어서, 꼭 필요하지 않은 slot은 켜고 끄는 속성을 더한다
  // (components/button/design.md "Figma 속성")
  for (const p of shown.filter((p) => p.type === 'slot' && !p.required))
    out[`show${p.name[0].toUpperCase()}${p.name.slice(1)}`] = ['BOOLEAN', false, null];
  return out;
};

const hash = (s) => {
  let a = 2166136261;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619) >>> 0;
  return a.toString(16);
};
const buttonText = ({ b, m = 'Button', l, i, w, rad, ic, ico }) => {
  if (ic) return `icon/${ic}`;
  const { B } = COMPONENTS.find((c) => c.B.name === m);
  const size = b.size ?? B.sizes[0];
  const own = B.iconOnly ? [`icon/${ico}`] : [l, i === 'start', i === 'end', w === 'fill'];
  return [
    b.variant ?? B.variants[0],
    size,
    b.state ?? B.states[0],
    ...own,
    rad ?? B.size[size].radius,
  ].join('|');
};
const screenText = (pageName, tree) => [
  pageName,
  tree.n,
  texts(tree).length,
  hash(texts(tree).join('\n')),
  buttons(tree).map(buttonText),
];

const GUIDE_PAGE = '사용 방법 (공통)';
/** 화면에 나오는 컴포넌트. 실행할 때 그 페이지를 불러온다 */
const screens = (PAGE, trees) => [
  {
    PAGE,
    NEED: [...new Set(trees.flatMap(buttons).flatMap(({ ic, m }) => (ic ? [] : [m ?? 'Button'])))],
    TREES: trees.map(compact),
  },
  SCREENS,
];
const files = {
  '6-icons.js': [{ PAGE: 'Icons', ICON: iconPaths, LICENSE }, ICONS],
  '9-common-screen.js': screens(GUIDE_PAGE, [common]),
};
for (const { id, B, props, trees } of COMPONENTS) {
  files[`7-${id}.js`] = [{ PAGE: B.name, B }, COMPONENT];
  files[`8-${id}-screens.js`] = screens(B.name, trees);
  files[`10-verify-${id}.js`] = [
    {
      B: { ...B, description: undefined },
      VALUE: valuesOf(B),
      COLOR,
      PROPS: propsOf(props),
      SCREEN_TEXT: [
        ...trees.map((tree) => screenText(B.name, tree)),
        ...(id === 'button' ? [screenText(GUIDE_PAGE, common)] : []),
      ],
    },
    VERIFY,
  ];
}
// 새 컴포넌트: 컴포넌트 · 화면 · 검사가 파일 하나다 (kit.mjs)
const pageOf = { Button: 'Button', IconButton: 'IconButton' };
for (const { page, sets } of KITS) for (const { name } of sets) pageOf[name] = page;
const job = ({ id, page, sets }) => {
  const i = KITS.findIndex((k) => k.id === id);
  const usage = usageOf(id);
  const names = sets.map(({ name }) => name);
  const used = [
    ...new Set(
      // 예시에 나오는 것과, 컴포넌트가 안에 품는 것(Dialog의 Button)
      [
        ...usage.flatMap(([, shown]) => shown),
        ...sets.map(({ values, draw }) =>
          draw(Object.fromEntries(values.map(([k, [first]]) => [k, first]))),
        ),
      ]
        .flatMap(buttons)
        .flatMap(({ ic, m }) => (ic ? [] : [m ?? 'Button'])),
    ),
  ];
  return {
    PAGE: page,
    AFTER: i ? KITS[i - 1].page : 'IconButton',
    NEED: used.filter((n) => !names.includes(n)).map((n) => [n, pageOf[n]]),
    SETS: sets.map(({ name, values, texts, flags, cell, row }) => ({
      name,
      values,
      texts,
      flags,
      cell,
      row,
    })),
    USAGE: usage,
  };
};
const COLORS = Object.keys(COLOR.Light)
  .filter((n) => n.startsWith('color/'))
  .map((n) => [n.slice(6), COLOR.Light[n], COLOR.Dark[n]].join())
  .join(' ');
/** 파일 하나에 컴포넌트를 여러 개 담을 수 있다: npm run figma:components -- input,textarea */
const group = (list) => {
  const draws = list.flatMap((k) => k.sets.map(({ name, draw }) => `${name}: ${draw}`));
  files[`7-${list.map((k) => k.id).join('+')}.js`] = [
    { JOBS: list.map(job), COLORS },
    `${HELPERS()}\nconst DRAW = { ${draws
      .join(',\n')
      .replace(/ *\/\/ .*$/gm, '')
      .replace(/\n\s*/g, ' ')} };\n${KIT}`,
  ];
};
for (const k of KITS) group([k]);
for (const ids of process.argv.slice(2)) group(KITS.filter((k) => ids.split(',').includes(k.id)));
// md 원문 → Specs. 문서마다 파일을 나누고, 마지막 파일은 다시 읽어 비교만 한다
const spec = (file, x) => {
  const content = toSpec(file);
  const want = normalize(content);
  return { name: file.split('/').at(-1), x, length: want.length, hash: hash(want), content };
};
const DOC_KINDS = ['spec', 'design', 'a11y', 'usage', 'development', 'publishing'];
const SPEC_DOCS = [
  ...COMPONENTS.map(({ id, B }) => [
    id,
    B.name,
    DOC_KINDS.map((d, i) => spec(`components/${id}/${d}.md`, screenX(3) + i * 950)),
  ]),
  ...KITS.map(({ id, page }) => [
    id,
    page,
    DOC_KINDS.map((d, i) => spec(`components/${id}/${d}.md`, screenX(3) + i * 950)),
  ]),
  [
    'common',
    GUIDE_PAGE,
    ['common', 'development', 'publishing', 'props'].map((d, i) =>
      spec(`docs/guidelines/${d}.md`, screenX(1) + i * 950),
    ),
  ],
];
const specRuntime = `const normalize = ${normalize};\n${SPECS}`;
for (const [id, PAGE, docs] of SPEC_DOCS) {
  // 새 컴포넌트의 문서는 짧아서 네 개와 두 개로 나눠 넣는다
  if (KITS.some((k) => k.id === id)) {
    files[`11-spec-${id}.js`] = [{ PAGE, DOCS: docs.slice(0, 4) }, specRuntime];
    files[`11-spec-${id}-dev.js`] = [{ PAGE, DOCS: docs.slice(4) }, specRuntime];
    continue;
  }
  for (const doc of docs) {
    const name = [...new Set([id, doc.name.replace('.md', '')])].join('-');
    files[`11-spec-${name}.js`] = [{ PAGE, DOCS: [doc] }, specRuntime];
  }
  files[`12-verify-spec-${id}.js`] = [
    { PAGE, DOCS: docs.map(({ name, length, hash }) => ({ name, length, hash })) },
    specRuntime,
  ];
}

mkdirSync(OUT, { recursive: true });
for (const [name, [data, runtime]] of Object.entries(files)) {
  const head = Object.entries(data).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`);
  const code = `${head.join('\n')}\n${runtime.trim()}\n`;
  if (code.length > 50000) throw new Error(`${name}: use_figma 한도(50,000자)를 넘습니다`);
  new Function(`return (async () => {${code}})`); // 문법 확인
  writeFileSync(`${OUT}/${name}`, code);
  console.log(`✔ ${OUT}/${name} (${code.length}자)`);
}
