// tokens/(DTCG) → Figma 변수 동기화 코드 생성기
//
// 사용법: npm run figma:variables
// 결과: scripts/figma/out/*.js  (Figma MCP use_figma 로 순서대로 실행)
// 자세한 내용은 scripts/figma/README.md 참고.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const TOKENS = join(ROOT, 'tokens');
const OUT = join(HERE, 'out');

const CSS_PREFIX = 'ds';
const PRIMITIVES = { name: 'Primitives', modes: ['Value'] };
// 모드는 semantic/<이름>.<모드>.json 파일에서 정한다.
// 모드 없는 파일(semantic/<이름>.json)은 모든 모드에 같은 값을 넣는다.
const SEMANTIC = { name: 'Semantic', defaultMode: 'Light' };

// ── scope 규칙 (어느 Figma 속성 선택 목록에 보일지) ─────────────────────────
// 규칙에 없는 토큰이 생기면 오류를 낸다. 새 분류를 추가할 때 여기서 scope를 정한다.
// 규칙은 위에서부터 처음 맞는 것을 쓴다. 문자열은 앞부분 일치, RegExp는 패턴 일치.
// 원색은 모두 숨긴다: 디자이너는 의미 토큰(Semantic)과 텍스트 스타일만 쓴다.
const PRIMITIVE_SCOPES = [
  ['color.', []],
  ['spacing.', []],
  ['radius.', []],
  ['border-width.', []],
  ['font-family.', []],
  ['font-size.', []],
  ['font-weight.', []],
  ['line-height.', []], // 배수 값이라 Figma(px)에 바로 연결하지 않는다. 텍스트 스타일에서 %로 적용
];
const SEMANTIC_SCOPES = [
  ['color.primary', ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL']],
  ['color.danger', ['FRAME_FILL', 'SHAPE_FILL']], // 위험 동작 버튼 배경 (글자 · 아이콘 오류 색은 status.danger)
  ['color.text.', ['TEXT_FILL']],
  ['color.background.', ['FRAME_FILL', 'SHAPE_FILL']],
  ['color.border.', ['STROKE_COLOR']],
  ['color.status.', ['TEXT_FILL', 'SHAPE_FILL', 'STROKE_COLOR']],
  ['border-width.focus-offset', ['GAP']], // Figma에서는 포커스 링 레이어와 요소 사이 여백으로 쓴다
  ['border-width.', ['STROKE_FLOAT']],
  ['size.', ['WIDTH_HEIGHT']], // 컨트롤 높이 · 아이콘 크기
  ['spacing.', ['GAP']], // inset · gap · layout (Figma의 GAP은 오토 레이아웃 간격과 안쪽 여백 모두)
  ['radius.', ['CORNER_RADIUS']],
  // 타이포 묶음: 텍스트 스타일이 이 변수에 연결된다
  [/^font\.[^.]+\.[^.]+\.size$/, ['FONT_SIZE']],
  [/^font\.[^.]+\.[^.]+\.weight$/, ['FONT_WEIGHT']],
  [/^font\.[^.]+\.[^.]+\.family$/, ['FONT_FAMILY']],
  [/^font\.[^.]+\.[^.]+\.line-height$/, []], // 텍스트 스타일에서 %로 적용
];

const scopesFor = (rules, path) => {
  const rule = rules.find(([test]) =>
    test instanceof RegExp ? test.test(path) : path === test || path.startsWith(test),
  );
  if (!rule) throw new Error(`scope 규칙이 없는 토큰: ${path} (build-variables.mjs 에 추가하세요)`);
  return rule[1];
};

// ── DTCG 읽기 ──────────────────────────────────────────────────────────────
function flatten(node, path = [], inheritedType) {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) return [{ path: path.join('.'), type, value: node.$value }];
  return Object.entries(node)
    .filter(([key]) => !key.startsWith('$'))
    .flatMap(([key, child]) => flatten(child, [...path, key], type));
}

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const jsonFiles = (dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

// ── Figma 값으로 변환 ──────────────────────────────────────────────────────
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const [r, g, b, a] = [0, 2, 4, 6].map((i) =>
    h.length > i ? parseInt(h.slice(i, i + 2), 16) / 255 : undefined,
  );
  return a === undefined ? { r, g, b } : { r, g, b, a };
}

function toFigma(token) {
  const alias = typeof token.value === 'string' && token.value.match(/^\{(.+)\}$/);
  if (alias) return { value: { alias: alias[1].split('.').join('/') } };
  switch (token.type) {
    case 'color':
      return { resolvedType: 'COLOR', value: hexToRgb(token.value) };
    case 'dimension': {
      const v = token.value;
      if (typeof v !== 'object' || v.unit !== 'px')
        throw new Error(`px 단위만 지원: ${token.path}`);
      return { resolvedType: 'FLOAT', value: v.value };
    }
    case 'fontWeight':
    case 'number':
      return { resolvedType: 'FLOAT', value: token.value };
    case 'fontFamily':
      // Figma 문자 변수에는 폰트 이름 하나만 넣는다 (대체 폰트 목록은 코드에서만 사용)
      return {
        resolvedType: 'STRING',
        value: Array.isArray(token.value) ? token.value[0] : token.value,
      };
    default:
      throw new Error(`지원하지 않는 $type: ${token.type} (${token.path})`);
  }
}

const figmaName = (path) => path.split('.').join('/');
const cssVar = (path) => `var(--${CSS_PREFIX}-${path.split('.').join('-')})`;

// ── 컬렉션 데이터 만들기 ───────────────────────────────────────────────────
function buildPrimitives() {
  const dir = join(TOKENS, 'primitive');
  const tokens = jsonFiles(dir).flatMap((f) => flatten(readJson(join(dir, f))));
  return {
    collection: PRIMITIVES.name,
    modes: PRIMITIVES.modes,
    variables: tokens.map((t) => {
      const { resolvedType, value } = toFigma(t);
      return {
        token: t.path,
        name: figmaName(t.path),
        resolvedType,
        scopes: scopesFor(PRIMITIVE_SCOPES, t.path),
        codeSyntax: cssVar(t.path),
        values: { [PRIMITIVES.modes[0]]: value },
      };
    }),
  };
}

function buildSemantic(primitiveTypes) {
  const dir = join(TOKENS, 'semantic');
  const byName = new Map();
  const modes = [];
  const ALL_MODES = '*';
  for (const file of jsonFiles(dir)) {
    const m = file.match(/^([a-z0-9-]+)(?:\.(\w+))?\.json$/);
    if (!m) throw new Error(`의미 토큰 파일 이름은 <이름>.json 또는 <이름>.<모드>.json: ${file}`);
    const mode = m[2] ? m[2][0].toUpperCase() + m[2].slice(1) : ALL_MODES; // light → Light
    if (mode !== ALL_MODES && !modes.includes(mode)) modes.push(mode);
    for (const t of flatten(readJson(join(dir, file)))) {
      const { value } = toFigma(t);
      if (!value.alias) throw new Error(`의미 토큰은 원색을 참조해야 합니다: ${t.path}`);
      const target = primitiveTypes.get(value.alias);
      if (!target) throw new Error(`참조 대상이 없습니다: ${t.path} → ${value.alias}`);
      const name = figmaName(t.path);
      const v = byName.get(name) ?? {
        token: t.path,
        name,
        resolvedType: target,
        scopes: scopesFor(SEMANTIC_SCOPES, t.path),
        codeSyntax: cssVar(t.path),
        values: {},
      };
      v.values[mode] = value;
      byName.set(name, v);
    }
  }
  if (!modes.includes(SEMANTIC.defaultMode)) modes.push(SEMANTIC.defaultMode);
  // Light를 기본(첫) 모드로
  modes.sort((a, b) => (a === 'Light' ? -1 : b === 'Light' ? 1 : 0));
  // 모드 없는 파일의 값은 모든 모드에 같은 값으로 넣는다
  for (const v of byName.values()) {
    if (!(ALL_MODES in v.values)) continue;
    const value = v.values[ALL_MODES];
    delete v.values[ALL_MODES];
    for (const mode of modes) v.values[mode] ??= value;
  }
  return {
    collection: SEMANTIC.name,
    modes,
    aliasCollection: PRIMITIVES.name,
    variables: [...byName.values()],
  };
}

// ── Figma 에서 실행할 코드 ─────────────────────────────────────────────────
// 같은 이름의 컬렉션·변수가 있으면 갱신하고, 없을 때만 만든다(중복 생성 없음).
// tokens/ 에 없는 변수는 지우지 않고 orphans 로 알려준다.
const SYNC_RUNTIME = `
const local = await figma.variables.getLocalVariableCollectionsAsync();
let collection = local.find((c) => c.name === PAYLOAD.collection);
const createdCollection = !collection;
if (!collection) {
  collection = figma.variables.createVariableCollection(PAYLOAD.collection);
  collection.renameMode(collection.modes[0].modeId, PAYLOAD.modes[0]);
}
const modeIds = {};
for (const mode of PAYLOAD.modes) {
  const found = collection.modes.find((m) => m.name === mode);
  modeIds[mode] = found ? found.modeId : collection.addMode(mode);
}
const allVars = await figma.variables.getLocalVariablesAsync();
const inCollection = new Map(allVars.filter((v) => v.variableCollectionId === collection.id).map((v) => [v.name, v]));
let aliasTargets = new Map();
if (PAYLOAD.aliasCollection) {
  const ac = local.find((c) => c.name === PAYLOAD.aliasCollection);
  if (!ac) throw new Error('참조 컬렉션이 없습니다: ' + PAYLOAD.aliasCollection + ' (Primitives 를 먼저 동기화하세요)');
  aliasTargets = new Map(allVars.filter((v) => v.variableCollectionId === ac.id).map((v) => [v.name, v]));
}
const created = [], updated = [], errors = [];
for (const spec of PAYLOAD.variables) {
  let v = inCollection.get(spec.name);
  if (v && v.resolvedType !== spec.resolvedType) {
    errors.push(spec.name + ': 타입이 다릅니다 (' + v.resolvedType + ' → ' + spec.resolvedType + '). 수동 확인 필요');
    continue;
  }
  if (!v) { v = figma.variables.createVariable(spec.name, collection, spec.resolvedType); created.push(spec.name); }
  else updated.push(spec.name);
  v.scopes = spec.scopes;
  v.setVariableCodeSyntax('WEB', spec.codeSyntax);
  for (const [mode, value] of Object.entries(spec.values)) {
    if (value && value.alias) {
      const target = aliasTargets.get(value.alias);
      if (!target) { errors.push(spec.name + ': 참조 대상 없음 ' + value.alias); continue; }
      v.setValueForMode(modeIds[mode], { type: 'VARIABLE_ALIAS', id: target.id });
    } else {
      v.setValueForMode(modeIds[mode], value);
    }
  }
}
const wanted = new Set(FULL_NAMES);
const orphans = [...inCollection.keys()].filter((n) => !wanted.has(n));
return {
  collection: collection.name, collectionId: collection.id, createdCollection,
  modes: collection.modes.map((m) => m.name),
  created: created.length, updated: updated.length, errors, orphans,
  createdNames: created,
};
`;

// ── Figma 에서 다시 읽어 비교하는 코드 ─────────────────────────────────────
const VERIFY_RUNTIME = `
const local = await figma.variables.getLocalVariableCollectionsAsync();
const allVars = await figma.variables.getLocalVariablesAsync();
const byId = new Map(allVars.map((v) => [v.id, v]));
const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase() + (c.a !== undefined && c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0').toUpperCase() : '');
const show = (val) => val && val.type === 'VARIABLE_ALIAS' ? '→' + (byId.get(val.id)?.name ?? '?') : (typeof val === 'object' ? hex(val) : val);
const report = [];
for (const exp of EXPECTED) {
  const col = local.find((c) => c.name === exp.collection);
  if (!col) { report.push({ collection: exp.collection, missingCollection: true }); continue; }
  const vars = new Map(allVars.filter((v) => v.variableCollectionId === col.id).map((v) => [v.name, v]));
  const mismatches = [];
  for (const [name, resolvedType, scopes, values] of exp.variables) {
    const spec = { name, resolvedType, scopes, values, codeSyntax: 'var(--' + CSS_PREFIX + '-' + name.split('/').join('-') + ')' };
    const v = vars.get(spec.name);
    if (!v) { mismatches.push({ name: spec.name, problem: 'Figma에 없음' }); continue; }
    if (v.resolvedType !== spec.resolvedType) mismatches.push({ name: spec.name, field: 'type', figma: v.resolvedType, tokens: spec.resolvedType });
    if ((v.codeSyntax.WEB ?? '') !== spec.codeSyntax) mismatches.push({ name: spec.name, field: 'codeSyntax', figma: v.codeSyntax.WEB, tokens: spec.codeSyntax });
    if (JSON.stringify([...v.scopes].sort()) !== JSON.stringify([...spec.scopes].sort())) mismatches.push({ name: spec.name, field: 'scopes', figma: v.scopes, tokens: spec.scopes });
    for (const [mode, expected] of Object.entries(spec.values)) {
      const m = col.modes.find((x) => x.name === mode);
      if (!m) { mismatches.push({ name: spec.name, field: 'mode', problem: mode + ' 모드 없음' }); continue; }
      const got = show(v.valuesByMode[m.modeId]);
      const want = expected && expected.alias ? '→' + expected.alias : show(expected);
      if (String(got) !== String(want)) mismatches.push({ name: spec.name, field: 'value:' + mode, figma: got, tokens: want });
    }
  }
  const wanted = new Set(exp.variables.map((s) => s[0]));
  report.push({
    collection: col.name, modes: col.modes.map((m) => m.name),
    expected: exp.variables.length, inFigma: vars.size,
    matched: exp.variables.length - new Set(mismatches.map((x) => x.name)).size,
    mismatches, onlyInFigma: [...vars.keys()].filter((n) => !wanted.has(n)),
  });
}
// 폰트 확인: font-family 변수의 폰트를 Figma(MCP)가 불러올 수 있는지, font-weight 토큰마다 스타일이 있는지
const WEIGHT_STYLE = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
const norm = (s) => s.replace(/[\\s-]/g, '').toLowerCase();
const available = await figma.listAvailableFontsAsync();
const weights = FONT_CHECK.weights;
const fonts = [];
for (const spec of FONT_CHECK.families) {
  const family = spec.family;
  const styles = available.filter((f) => f.fontName.family === family).map((f) => f.fontName.style);
  const weightCheck = [];
  for (const w of weights) {
    const style = styles.find((s) => norm(s) === norm(WEIGHT_STYLE[w.weight] ?? ''));
    let load = 'no-style';
    if (style) {
      try { await figma.loadFontAsync({ family, style }); load = 'ok'; } catch (e) { load = 'fail'; }
    }
    weightCheck.push({ token: w.name, weight: w.weight, style: style ?? null, load });
  }
  fonts.push({ variable: spec.name, family, styles, weights: weightCheck });
}
// 텍스트 스타일 확인: 폰트 · 크기 · 줄 높이(%) · 변수 연결
const localStyles = await figma.getLocalTextStylesAsync();
const textStyles = { expected: TEXT_STYLES.length, matched: 0, mismatches: [], onlyInFigma: [] };
for (const exp of TEXT_STYLES) {
  const ts = localStyles.find((s) => s.name === exp.name);
  if (!ts) { textStyles.mismatches.push({ name: exp.name, problem: 'Figma에 없음' }); continue; }
  const problems = [];
  if (ts.fontName.family !== exp.family || ts.fontName.style !== exp.style) problems.push({ field: 'fontName', figma: ts.fontName.family + ' ' + ts.fontName.style, tokens: exp.family + ' ' + exp.style });
  if (ts.fontSize !== exp.fontSize) problems.push({ field: 'fontSize', figma: ts.fontSize, tokens: exp.fontSize });
  const lh = ts.lineHeight.unit === 'PERCENT' ? Math.round(ts.lineHeight.value * 100) / 100 + '%' : JSON.stringify(ts.lineHeight);
  if (lh !== exp.lineHeightPercent + '%') problems.push({ field: 'lineHeight', figma: lh, tokens: exp.lineHeightPercent + '%' });
  for (const [field, varName] of Object.entries(exp.bind)) {
    const b = ts.boundVariables?.[field];
    const got = b ? byId.get(b.id)?.name ?? '?' : null;
    if (got !== varName) problems.push({ field: 'bind:' + field, figma: got, tokens: varName });
  }
  if (problems.length) textStyles.mismatches.push({ name: exp.name, problems });
  else textStyles.matched++;
}
const wantedStyles = new Set(TEXT_STYLES.map((s) => s.name));
textStyles.onlyInFigma = localStyles.filter((s) => s.name.startsWith(TEXT_STYLE_PREFIX) && !wantedStyles.has(s.name)).map((s) => s.name);
return { report, fonts, textStyles };
`;

// ── 텍스트 스타일 동기화 코드 ──────────────────────────────────────────────
// 타이포 묶음(font.<용도>.<크기>.*)마다 같은 이름의 텍스트 스타일(font/<용도>/<크기>)을 만든다.
// 이름으로 찾아 있으면 갱신하고 없을 때만 만든다(중복 생성 없음). tokens/ 에 없는 font/* 스타일은 지우지 않고 orphans 로 알려준다.
// 크기 · 굵기 · 폰트는 Semantic 변수에 연결하고, 줄 높이는 %로 넣는다(배수 변수는 Figma 줄 높이에 연결할 수 없음).
const TEXT_STYLE_RUNTIME = `
const local = await figma.variables.getLocalVariableCollectionsAsync();
const col = local.find((c) => c.name === COLLECTION);
if (!col) throw new Error(COLLECTION + ' 컬렉션이 없습니다. 변수를 먼저 동기화하세요');
const vars = new Map((await figma.variables.getLocalVariablesAsync()).filter((v) => v.variableCollectionId === col.id).map((v) => [v.name, v]));
const existing = await figma.getLocalTextStylesAsync();
const created = [], updated = [], errors = [], ids = {};
for (const spec of TEXT_STYLES) {
  try {
    await figma.loadFontAsync({ family: spec.family, style: spec.style });
  } catch (e) { errors.push(spec.name + ': 폰트를 불러올 수 없음 ' + spec.family + ' ' + spec.style); continue; }
  let ts = existing.find((s) => s.name === spec.name);
  if (!ts) { ts = figma.createTextStyle(); ts.name = spec.name; created.push(spec.name); }
  else updated.push(spec.name);
  ts.description = spec.description;
  ts.fontName = { family: spec.family, style: spec.style };
  ts.fontSize = spec.fontSize;
  ts.lineHeight = { unit: 'PERCENT', value: spec.lineHeightPercent };
  for (const [field, varName] of Object.entries(spec.bind)) {
    const v = vars.get(varName);
    if (!v) { errors.push(spec.name + ': 변수 없음 ' + varName); continue; }
    ts.setBoundVariable(field, v);
  }
  ids[spec.name] = ts.id;
}
const wanted = new Set(TEXT_STYLES.map((s) => s.name));
const orphans = (await figma.getLocalTextStylesAsync()).filter((s) => s.name.startsWith(TEXT_STYLE_PREFIX) && !wanted.has(s.name)).map((s) => s.name);
return { created: created.length, updated: updated.length, createdNames: created, errors, orphans, ids };
`;

// 비교용 기대값: 색상은 #RRGGBB 문자열로 줄인다
const toHex = ({ r, g, b, a }) =>
  '#' +
  [r, g, b, ...(a !== undefined && a < 1 ? [a] : [])]
    .map((x) =>
      Math.round(x * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase();
// 비교용 기대값을 짧게: [이름, 타입, scope, 모드별 값]. 코드 이름은 이름에서 같은 규칙으로 만든다(아래에서 확인).
const compactExpected = (c) => ({
  collection: c.collection,
  variables: c.variables.map(({ name, resolvedType, scopes, codeSyntax, values }) => {
    if (codeSyntax !== cssVar(name.split('/').join('.')))
      throw new Error(`코드 이름 규칙과 다릅니다: ${name} → ${codeSyntax}`);
    return [
      name,
      resolvedType,
      scopes,
      Object.fromEntries(
        Object.entries(values).map(([mode, v]) => [
          mode,
          resolvedType === 'COLOR' && !v.alias ? toHex(v) : v,
        ]),
      ),
    ];
  }),
});

// ── 파일 쓰기 ──────────────────────────────────────────────────────────────
const primitives = buildPrimitives();
const primitiveTypes = new Map(primitives.variables.map((v) => [v.name, v.resolvedType]));
const semantic = buildSemantic(primitiveTypes);

// 텍스트 스타일 데이터: 의미 타이포 묶음 → 원색 값까지 따라가서 폰트 · 크기 · 줄 높이를 정한다
const TEXT_STYLE_PREFIX = 'font/';
const WEIGHT_STYLE = { 400: 'Regular', 500: 'Medium', 700: 'Bold' };
const primitiveValue = new Map(primitives.variables.map((v) => [v.name, v.values.Value]));
const semanticByName = new Map(semantic.variables.map((v) => [v.name, v]));
const resolve = (name) => {
  const alias = semanticByName.get(name)?.values[SEMANTIC.defaultMode]?.alias;
  if (!alias || !primitiveValue.has(alias))
    throw new Error(`타이포 묶음 값을 찾을 수 없음: ${name}`);
  return primitiveValue.get(alias);
};
const bundles = [
  ...new Set(
    semantic.variables
      .filter((v) => /^font\.[^.]+\.[^.]+\./.test(v.token))
      .map((v) => v.token.split('.').slice(0, 3).join('/')),
  ),
];
const textStyles = bundles.map((name) => {
  const weight = resolve(`${name}/weight`);
  const style = WEIGHT_STYLE[weight];
  if (!style) throw new Error(`굵기 ${weight}의 Figma 스타일 이름이 없습니다 (${name})`);
  return {
    name,
    description: `CSS: var(--${CSS_PREFIX}-${name.split('/').join('-')}-{size,weight,line-height,family})`,
    family: resolve(`${name}/family`),
    style,
    fontSize: resolve(`${name}/size`),
    lineHeightPercent: Math.round(resolve(`${name}/line-height`) * 100 * 100) / 100,
    bind: { fontSize: `${name}/size`, fontWeight: `${name}/weight`, fontFamily: `${name}/family` },
  };
});
const fontCheck = {
  families: primitives.variables
    .filter((v) => v.token.startsWith('font-family.'))
    .map((v) => ({ name: v.name, family: v.values.Value })),
  weights: primitives.variables
    .filter((v) => v.token.startsWith('font-weight.'))
    .map((v) => ({ name: v.name, weight: v.values.Value })),
};

const syncScript = (payload, part, fullNames) =>
  `// 생성 파일: scripts/figma/build-variables.mjs — 직접 고치지 마세요\n` +
  `const PAYLOAD = ${JSON.stringify({ ...payload, variables: part })};\n` +
  `const FULL_NAMES = ${JSON.stringify(fullNames)};\n` +
  SYNC_RUNTIME;

const primNames = primitives.variables.map((v) => v.name);
const steps = [
  [
    '1-primitives-color.js',
    primitives,
    primitives.variables.filter((v) => v.token.startsWith('color.')),
  ],
  [
    '2-primitives-dimension-typography.js',
    primitives,
    primitives.variables.filter((v) => !v.token.startsWith('color.')),
  ],
  ['3-semantic.js', semantic, semantic.variables],
];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [file, payload, part] of steps) {
  const names = payload === primitives ? primNames : semantic.variables.map((v) => v.name);
  writeFileSync(join(OUT, file), syncScript(payload, part, names));
}
const header = `// 생성 파일: scripts/figma/build-variables.mjs — 직접 고치지 마세요\n`;
writeFileSync(
  join(OUT, '4-text-styles.js'),
  header +
    `const COLLECTION = ${JSON.stringify(SEMANTIC.name)};\n` +
    `const TEXT_STYLE_PREFIX = ${JSON.stringify(TEXT_STYLE_PREFIX)};\n` +
    `const TEXT_STYLES = ${JSON.stringify(textStyles)};\n` +
    TEXT_STYLE_RUNTIME,
);
writeFileSync(
  join(OUT, '5-verify.js'),
  header +
    `const CSS_PREFIX = ${JSON.stringify(CSS_PREFIX)};\n` +
    `const EXPECTED = ${JSON.stringify([primitives, semantic].map(compactExpected))};\n` +
    `const FONT_CHECK = ${JSON.stringify(fontCheck)};\n` +
    `const TEXT_STYLE_PREFIX = ${JSON.stringify(TEXT_STYLE_PREFIX)};\n` +
    `const TEXT_STYLES = ${JSON.stringify(textStyles)};\n` +
    VERIFY_RUNTIME,
);

console.log('Figma 변수 동기화 코드 생성 완료 → scripts/figma/out/');
for (const [file, , part] of steps) console.log(`  ${file}  (${part.length}개)`);
console.log(`  4-text-styles.js  (${textStyles.length}개)`);
console.log(`  5-verify.js`);
console.log(
  `Primitives ${primitives.variables.length}개 · Semantic ${semantic.variables.length}개 (모드: ${semantic.modes.join(', ')})`,
);
