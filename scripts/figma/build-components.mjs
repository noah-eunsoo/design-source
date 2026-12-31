// components/ 문서 → Figma 컴포넌트와 "사용 예시" 화면을 만드는 코드 생성 (npm run figma:components)
// 실행 방법: scripts/figma/README.md
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BUTTON, comparison, list, props, usage } from './components/button.mjs';
import { common } from './components/common.mjs';
import { buttons, compact, screenX, texts } from './components/tree.mjs';
import { normalize, toSpec } from './components/docs.mjs';
import { COMPONENT, ICONS, SCREENS, SPECS, VERIFY } from './components/runtime.mjs';

const OUT = 'scripts/figma/out';
const ICON_NAMES = ['loader-circle', 'plus', 'arrow-right', 'check', 'x']; // docs/icons.md의 표와 같게 둔다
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
  iconPaths[name] = __iconData.node.map(([tag, attrs]) => {
    if (tag !== 'path') throw new Error(`${name}: path가 아닌 도형(${tag})은 지원하지 않습니다`);
    return attrs.d;
  });
}

const B = {
  ...BUTTON,
  description: `저장소 components/button에서 만든 컴포넌트. 직접 고치지 않고 문서와 props.json을 고친다.`,
};

// 비교할 값: 토큰의 실제 숫자
const tokens = JSON.parse(readFileSync('packages/tokens/dist/tokens.json', 'utf8'));
const value = Object.fromEntries(
  tokens.map((t) => [t.path.replaceAll('.', '/'), Number.parseFloat(t.value)]),
);
const used = [...Object.values(B.size), ...Object.values(B.border), ...B.ring.bands].flatMap(
  Object.values,
);
const VALUE = Object.fromEntries(used.filter((n) => value[n] >= 0).map((n) => [n, value[n]]));

const colorOf = (pick) =>
  Object.fromEntries(
    tokens
      .filter((t) => t.type === 'color' && t.ref)
      .map((t) => [t.path.replaceAll('.', '/'), pick(t).toLowerCase()]),
  );
const COLOR = { Light: colorOf((t) => t.value), Dark: colorOf((t) => t.dark?.value ?? t.value) };

const TYPE = { enum: 'VARIANT', string: 'TEXT', slot: 'INSTANCE_SWAP', boolean: 'BOOLEAN' };
const PROPS = Object.fromEntries(
  props
    .filter((p) => p.targets !== 'code')
    .map((p) => [p.name, [TYPE[p.type], p.default, p.values ? [...p.values].sort() : null]]),
);
// Figma의 아이콘 교체 속성에는 "없음"이 없어서 켜고 끄는 속성을 더한다 (design.md "Figma 속성")
for (const p of props.filter((p) => p.type === 'slot' && p.targets !== 'code'))
  PROPS[`show${p.name[0].toUpperCase()}${p.name.slice(1)}`] = ['BOOLEAN', false, null];

const hash = (s) => {
  let a = 2166136261;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619) >>> 0;
  return a.toString(16);
};
const buttonText = ({ b, l, i, w, rad, ic }) =>
  ic
    ? `icon/${ic}`
    : [
        b.variant ?? B.variants[0],
        b.size ?? B.sizes[0],
        b.state ?? B.states[0],
        l,
        i === 'start',
        i === 'end',
        w === 'fill',
        rad ?? B.size[b.size ?? B.sizes[0]].radius,
      ].join('|');
const screenText = (pageName, tree) => [
  pageName,
  tree.n,
  texts(tree).length,
  hash(texts(tree).join('\n')),
  buttons(tree).map(buttonText),
];

const GUIDE_PAGE = '사용 방법 (공통)';
const files = {
  '6-icons.js': [{ PAGE: 'Icons', ICON: iconPaths, LICENSE }, ICONS],
  '7-button.js': [{ PAGE: 'Button', B }, COMPONENT],
  '8-button-screens.js': [
    { PAGE: 'Button', TREES: [list, comparison, usage].map(compact) },
    SCREENS,
  ],
  '9-common-screen.js': [{ PAGE: GUIDE_PAGE, TREES: [compact(common)] }, SCREENS],
  '10-verify-button.js': [
    {
      B: { ...B, description: undefined },
      VALUE,
      COLOR,
      PROPS,
      SCREEN_TEXT: [
        screenText('Button', list),
        screenText('Button', comparison),
        screenText('Button', usage),
        screenText(GUIDE_PAGE, common),
      ],
    },
    VERIFY,
  ],
};
// md 원문 → Specs. 문서마다 파일을 나누고, 마지막 파일은 다시 읽어 비교만 한다
const spec = (file, x) => {
  const content = toSpec(file);
  const want = normalize(content);
  return { name: file.split('/').at(-1), x, length: want.length, hash: hash(want), content };
};
const SPEC_DOCS = [
  [
    'Button',
    ['spec', 'design', 'a11y', 'usage'].map((d, i) =>
      spec(`components/button/${d}.md`, screenX(3) + i * 950),
    ),
  ],
  [GUIDE_PAGE, [spec('docs/guidelines/common.md', screenX(1))]],
];
const specRuntime = `const normalize = ${normalize};\n${SPECS}`;
for (const [PAGE, docs] of SPEC_DOCS) {
  for (const doc of docs)
    files[`11-spec-${doc.name.replace('.md', '')}.js`] = [{ PAGE, DOCS: [doc] }, specRuntime];
  files[`12-verify-spec-${PAGE === 'Button' ? 'button' : 'common'}.js`] = [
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
