// Figma(use_figma)에서 실행할 코드. 이름으로 찾아 있으면 갱신하고, 없을 때만 만든다.
// 변수와 텍스트 스타일은 읽기만 한다.

const HEAD = `
figma.skipInvisibleInstanceChildren = false; // 숨긴 아이콘 안쪽의 색도 다룬다
let pg = figma.root.children.find((p) => p.name === PAGE);
if (!pg) { pg = figma.createPage(); pg.name = PAGE; }
await figma.setCurrentPageAsync(pg);
const cols = await figma.variables.getLocalVariableCollectionsAsync(), all = await figma.variables.getLocalVariablesAsync();
const sem = cols.find((c) => c.name === 'Semantic');
const vars = new Map(all.filter((v) => v.variableCollectionId === sem.id).map((v) => [v.name, v]));
const V = (n) => { const v = vars.get(n); if (!v) throw new Error('변수 없음: ' + n); return v; };
// 변수의 실제 색을 함께 넣는다. 임시 색(검은색)을 넣으면 다시 실행할 때 그 색이 화면에 남는다
let MODE = sem.defaultModeId; // 다크 화면을 그릴 때만 Dark로 바꾼다
const modeId = (n) => { const m = sem.modes.find((x) => x.name === n); if (!m) throw new Error('변수 모드 없음: ' + n); return m.modeId; };
const value = (v) => { const x = v.valuesByMode[MODE] ?? v.valuesByMode[cols.find((c) => c.id === v.variableCollectionId).defaultModeId]; return x.type === 'VARIABLE_ALIAS' ? value(all.find((t) => t.id === x.id)) : x; };
const paint = (n) => { const { r, g, b } = value(V(n)); return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r, g, b } }, 'color', V(n)); };
const bind = (node, o) => { for (const [f, n] of Object.entries(o)) node.setBoundVariable(f, V(n)); };
const styles = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const s of styles.values()) await figma.loadFontAsync(s.fontName);
`;

export const ICONS = `${HEAD}
const out = {};
let x = 0;
for (const [name, { from, fill, d: paths }] of Object.entries(ICON)) {
  let c = pg.children.find((n) => n.type === 'COMPONENT' && n.name === 'icon/' + name);
  if (!c) {
    const svg = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="' + (fill ? '#000' : 'none') + '" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths.map((d) => '<path d="' + d + '"/>').join('') + '</svg>');
    c = figma.createComponent();
    c.name = 'icon/' + name; c.resize(24, 24); c.fills = [];
    const shapes = svg.findAll((n) => n.type === 'VECTOR').map((v) => { const o = v.outlineStroke(); c.appendChild(o); if (!fill) return [o]; v.strokes = []; c.appendChild(v); return [o, v]; }).flat();
    const shape = figma.flatten(shapes, c);
    shape.name = 'shape';
    shape.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    svg.remove();
  }
  c.x = x; c.y = 0; x += 64;
  const shape = c.children[0];
  shape.fills = [paint('color/text/default')];
  c.description = 'Lucide ' + from + (fill ? ' (채움)' : '') + ' (https://lucide.dev/icons/' + from + ')';
  out[name] = [c.id, shape.x, shape.y, shape.width, shape.height].map((n) => (typeof n === 'number' ? +n.toFixed(2) : n));
}
let t = pg.children.find((n) => n.type === 'TEXT' && n.name === 'license');
if (!t) { t = figma.createText(); t.name = 'license'; }
await t.setTextStyleIdAsync(styles.get('font/body/sm').id);
t.characters = LICENSE; t.fills = [paint('color/text/subtle')]; t.x = 0; t.y = 64;
return out;
`;

export const COMPONENT = `${HEAD}
const iconPage = figma.root.children.find((p) => p.name === 'Icons');
await iconPage.loadAsync();
const icon = (n) => iconPage.children.find((c) => c.type === 'COMPONENT' && c.name === 'icon/' + n);
const part = (parent, name, make) => { let n = parent.children.find((c) => c.name === name); if (!n) { n = make(); n.name = name; parent.appendChild(n); } return n; };
const auto = () => figma.createAutoLayout('HORIZONTAL');
const setIcon = (n, size, color) => { bind(n, { width: size, height: size }); for (const s of n.findAll((c) => c.name === 'shape')) s.fills = [paint(color)]; };
let set = pg.children.find((n) => n.type === 'COMPONENT_SET' && n.name === B.name);
const nodes = [], fresh = [];
for (const variant of B.variants) for (const size of B.sizes) for (const state of B.states) {
  const name = 'variant=' + variant + ', size=' + size + ', state=' + state;
  const S = B.size[size], [bg, fg, bd] = B.color[variant][state];
  let c = set && set.children.find((n) => n.name === name);
  if (!c) { c = figma.createComponent(); c.name = name; fresh.push(c); }
  c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
  c.primaryAxisSizingMode = B.iconOnly ? 'FIXED' : 'AUTO'; c.counterAxisSizingMode = 'FIXED'; c.clipsContent = false;
  // 코드처럼 테두리 두께와 상관없이 너비가 같다: 테두리는 자리를 차지하지 않고, content가 기본 테두리만큼 여백을 갖는다
  c.strokeAlign = 'INSIDE'; c.strokesIncludedInLayout = false;
  c.fills = bg ? [paint(bg)] : [];
  // 테두리가 '없음'이면 투명하게 둔다. 빼면 너비가 코드보다 2px 줄고, 변수를 연결하면 투명도가 풀린다
  c.strokes = [bd ? paint(bd) : { type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0 }];
  bind(c, { height: S.height, ...(B.iconOnly ? { width: S.height } : { paddingLeft: S.padding, paddingRight: S.padding }), strokeWeight: B.border[variant][size], topLeftRadius: S.radius, topRightRadius: S.radius, bottomLeftRadius: S.radius, bottomRightRadius: S.radius });
  if (B.iconOnly) {
    const i = part(c, 'icon', () => icon('plus').createInstance());
    setIcon(i, S.icon, fg); i.opacity = state === 'loading' ? 0 : 1;
  } else {
  const content = part(c, 'content', auto);
  content.counterAxisAlignItems = 'CENTER'; content.fills = [];
  content.clipsContent = false; // 줄 높이가 글자보다 낮아 g · y의 아래쪽이 잘린다 (코드의 .label과 같은 이유)
  content.opacity = state === 'loading' ? 0 : 1;
  bind(content, { itemSpacing: S.gap, paddingLeft: S.border, paddingRight: S.border });
  const a = part(content, 'icon-start', () => icon('plus').createInstance());
  const label = part(content, 'label', () => figma.createText());
  const z = part(content, 'icon-end', () => icon('arrow-right').createInstance());
  await label.setTextStyleIdAsync(styles.get(S.font).id);
  if (fresh.includes(c)) { label.characters = B.label; a.visible = false; z.visible = false; }
  label.fills = [paint(fg)];
  setIcon(a, S.icon, fg); setIcon(z, S.icon, fg);
  }
  if (state === 'loading') {
    const s = part(c, 'spinner', () => icon('loader-circle').createInstance());
    s.layoutPositioning = 'ABSOLUTE'; setIcon(s, S.icon, fg);
    s.constraints = { horizontal: 'CENTER', vertical: 'CENTER' };
    s.x = (c.width - s.width) / 2; s.y = (c.height - s.height) / 2;
  }
  const old = c.children.find((n) => n.name === 'focus-ring');
  if (old && !B.ring.states.includes(state)) old.remove();
  if (B.ring.states.includes(state)) {
    // 바깥 → 안쪽 순서의 띠 · 선 · 띠. 테두리만 있는 프레임을 겹쳐서 버튼을 덮지 않는다
    // 위치와 모서리는 Figma에서 변수로 연결할 수 없어 변수 값을 읽어 계산한다
    const num = (n) => V(n).resolveForConsumer(c).value;
    let parent = c, d = B.ring.bands.reduce((sum, [w]) => sum + num(w), 0), at = -d;
    for (const [i, [width, color]] of B.ring.bands.entries()) {
      const r = part(parent, ['focus-ring', 'line', 'inner-gap'][i], () => figma.createFrame());
      if (parent === c) r.layoutPositioning = 'ABSOLUTE';
      r.fills = []; r.clipsContent = false; r.strokes = [paint(color)]; r.strokeAlign = 'INSIDE';
      bind(r, { strokeWeight: width });
      r.resize(c.width + d * 2, c.height + d * 2); r.x = at; r.y = at; r.cornerRadius = num(S.radius) + d;
      r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      parent = r; at = num(width); d -= num(width);
    }
  }
  nodes.push(c);
}
// 자리는 8번(화면)이 목록 카드의 이름표에 맞춰 정한다
if (!set) { set = figma.combineAsVariants(nodes, pg); set.name = B.name; set.fills = []; set.strokes = []; }
else for (const c of fresh) set.appendChild(c);
set.description = B.description;
const defs = () => Object.keys(set.componentPropertyDefinitions);
const ensure = (name, type, value) => defs().find((k) => k.split('#')[0] === name) ?? set.addComponentProperty(name, type, value);
if (B.iconOnly) {
  const swap = ensure('icon', 'INSTANCE_SWAP', icon('plus').id);
  for (const c of nodes) c.children.find((n) => n.name === 'icon').componentPropertyReferences = { mainComponent: swap };
} else {
const P = {
  label: ensure('label', 'TEXT', B.label),
  showStart: ensure('showIconStart', 'BOOLEAN', false), start: ensure('iconStart', 'INSTANCE_SWAP', icon('plus').id),
  showEnd: ensure('showIconEnd', 'BOOLEAN', false), end: ensure('iconEnd', 'INSTANCE_SWAP', icon('arrow-right').id),
};
for (const c of nodes) {
  const k = c.children.find((n) => n.name === 'content'), g = (n) => k.children.find((x) => x.name === n);
  g('label').componentPropertyReferences = { characters: P.label };
  g('icon-start').componentPropertyReferences = { visible: P.showStart, mainComponent: P.start };
  g('icon-end').componentPropertyReferences = { visible: P.showEnd, mainComponent: P.end };
}
}
return { set: set.id, variants: set.children.length, created: fresh.length, properties: defs(), default: set.defaultVariant.name };
`;

export const SCREENS = `${HEAD}
const sets = {};
for (const name of NEED) { const p = figma.root.children.find((x) => x.name === name); await p.loadAsync(); sets[name] = p.children.find((n) => n.type === 'COMPONENT_SET' && n.name === name); }
const key = (set, n) => Object.keys(set.componentPropertyDefinitions).find((k) => k.split('#')[0] === n);
const T = (x, w = 'fill', s = 'body/sm') => ({ x, s, c: 'text/default', w });
const iconPage = figma.root.children.find((p) => p.name === 'Icons');
await iconPage.loadAsync();
// 같은 줄의 카드 높이는 다 그린 뒤에 맞춘다. 글자 너비가 정해지기 전에 맞추면 줄이 길게 늘어난다
const even = [];
const level = () => {
  const top = (n) => Math.round(n.absoluteBoundingBox.y), want = even.map((n) => Math.max(...even.filter((m) => top(m) === top(n)).map((m) => m.height)));
  even.forEach((n, i) => { n.resize(n.width, want[i]); n.layoutSizingVertical = 'FIXED'; });
  even.length = 0;
};
const draw = async (o, parent) => {
  let n;
  if (typeof o === 'string') o = T(o);
  if (o.both) o = { d: 'h', g: 'lg', w: 'fill', n: '라이트 · 다크', k: ['Light', 'Dark'].map((mode) => ({ ...o.both, n: o.both.n + ' · ' + mode, mode })) };
  if (o.b) {
    const set = sets[o.m ?? 'Button'];
    n = set.defaultVariant.createInstance(); parent.appendChild(n);
    // 이미 들어 있는 아이콘으로 다시 지정하면 아이콘의 색과 투명도가 풀린다. 다를 때만 바꾼다
    if (o.m) { const k = key(set, 'icon'), id = iconPage.children.find((c) => c.name === 'icon/' + o.ico).id; n.setProperties({ ...o.b, ...(n.componentProperties[k].value === id ? {} : { [k]: id }) }); }
    else n.setProperties({ ...o.b, [key(set, 'label')]: o.l, ...(o.i === 'start' ? { [key(set, 'showIconStart')]: true } : {}), ...(o.i === 'end' ? { [key(set, 'showIconEnd')]: true } : {}) });
    if (o.rad) { const v = all.find((x) => x.name === o.rad); if (!v) throw new Error('변수 없음: ' + o.rad); for (const c of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(c, v); }
  } else if (o.ic) {
    n = iconPage.children.find((c) => c.name === 'icon/' + o.ic).createInstance(); parent.appendChild(n);
    bind(n, { width: 'size/icon/md', height: 'size/icon/md' });
    for (const c of n.findAll((x) => x.name === 'shape')) c.fills = [paint('color/' + o.c)];
  } else if (o.x !== undefined) {
    n = figma.createText(); parent.appendChild(n);
    await n.setTextStyleIdAsync(styles.get('font/' + o.s).id);
    n.characters = o.x; n.fills = [paint('color/' + o.c)]; n.name = o.x.slice(0, 24);
    if (o.w) { n.textAutoResize = 'HEIGHT'; if (o.w !== 'fill') n.resize(o.w, n.height); }
  } else {
    if (o.X !== undefined) {
      n = parent.children.find((c) => c.type === 'FRAME' && c.name === o.n);
      if (n) for (const c of [...n.children]) c.remove();
    }
    if (!n) { n = figma.createAutoLayout(); parent.appendChild(n); }
    n.layoutMode = o.d === 'v' ? 'VERTICAL' : 'HORIZONTAL';
    if (o.mode) { n.setExplicitVariableModeForCollection(sem, modeId(o.mode)); MODE = modeId(o.mode); }
    n.name = o.n ?? 'group'; n.fills = o.bg ? [paint('color/' + o.bg)] : []; n.clipsContent = !!o.clip;
    if (o.a) n.counterAxisAlignItems = 'CENTER';
    if (o.j) n.primaryAxisAlignItems = 'CENTER';
    if (o.g) bind(n, { itemSpacing: 'spacing/gap/' + o.g });
    if (o.p) { const p = 'spacing/inset/' + o.p; bind(n, { paddingLeft: p, paddingRight: p, paddingTop: p, paddingBottom: p }); }
    if (o.bd) { n.strokes = [paint('color/' + o.bd)]; bind(n, { strokeWeight: 'border-width/default' }); }
    if (o.r) { const r = 'radius/' + o.r; bind(n, { topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r }); }
    if (typeof o.w === 'number') { n.resize(o.w, n.height); n.layoutSizingHorizontal = 'FIXED'; n.layoutSizingVertical = 'HUG'; }
    if (typeof o.h === 'number') { n.resize(n.width, o.h); n.layoutSizingVertical = 'FIXED'; }
    if (o.X !== undefined) { n.x = o.X; n.y = o.Y; }
    for (const k of o.k) await draw(k, n);
    if (o.mode) MODE = sem.defaultModeId;
  }
  if (o.w === 'fill') n.layoutSizingHorizontal = 'FILL';
  if (o.h === 'line') even.push(n);
  return n;
};
// 컴포넌트 묶음을 목록 카드 위에 올리고, 버튼을 이름표의 칸에 맞춘다. 버튼은 옮기기만 해서 인스턴스에 영향이 없다
const place = (sheet, set) => {
  const at = (n) => n.absoluteBoundingBox;
  const head = sheet.findOne((n) => n.name === '머리글'), col = (s) => at(head.children.find((n) => n.name === s));
  const line = (v) => at(sheet.findOne((n) => n.name === v.variant + ' · ' + v.size));
  const items = set.children.map((c) => [c, col(c.variantProperties.state), line(c.variantProperties)]);
  const X = Math.min(...items.map((i) => i[1].x)) - 8, Y = Math.min(...items.map((i) => i[2].y));
  pg.appendChild(set); // 카드보다 위에 보이게
  set.x = X; set.y = Y;
  set.resizeWithoutConstraints(at(head).x + at(head).width - X, Math.max(...items.map((i) => i[2].y + i[2].height)) - Y);
  for (const [c, x, y] of items) { c.x = x.x - X; c.y = y.y - Y + (y.height - c.height) / 2; }
  return [set.id, set.x, set.y, set.width, set.height, set.defaultVariant.name];
};
const out = [];
for (const s of TREES) { const n = await draw(s, pg); level(); if (s.list) out.push(place(n, sets[s.list])); out.push([n.name, n.id, n.x, n.y, Math.round(n.width), Math.round(n.height)]); }
return out;
`;

export const VERIFY = `
figma.skipInvisibleInstanceChildren = false;
const pg = figma.root.children.find((p) => p.name === B.name);
await figma.setCurrentPageAsync(pg);
const byId = new Map((await figma.variables.getLocalVariablesAsync()).map((v) => [v.id, v.name]));
const styleName = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.id, s.name]));
const set = pg.children.find((n) => n.type === 'COMPONENT_SET' && n.name === B.name);
const bad = [], checks = {};
const eq = (group, where, got, want) => { const c = (checks[group] ??= [0, 0]); c[1]++; if (JSON.stringify(got) === JSON.stringify(want)) c[0]++; else bad.push([group, where, got, want]); };
const bound = (n, f) => { const b = n.boundVariables[f]; return b ? byId.get(b.id) : null; };
const ink = (p) => (p && p.length && p[0].opacity !== 0 ? byId.get(p[0].boundVariables?.color?.id) ?? '직접 쓴 값' : null);
const defs = Object.entries(set.componentPropertyDefinitions).map(([k, d]) => [k.split('#')[0], d]);
for (const [n, want] of Object.entries(PROPS)) { const d = defs.find(([k]) => k === n)?.[1]; eq('속성', n, d && [d.type, d.type === 'INSTANCE_SWAP' ? null : d.defaultValue, d.variantOptions ? [...d.variantOptions].sort() : null], want); }
eq('속성', '목록', defs.map(([k]) => k).sort(), Object.keys(PROPS).sort());
eq('Variant 수', B.name, set.children.length, B.variants.length * B.sizes.length * B.states.length);
for (const v of B.variants) for (const s of B.sizes) for (const t of B.states) {
  const w = [v, s, t].join(' ');
  const c = set.children.find((n) => n.name === 'variant=' + v + ', size=' + s + ', state=' + t);
  if (!c) { bad.push(['Variant 수', w, null, '있어야 함']); continue; }
  const S = B.size[s], [bg, fg, bd] = B.color[v][t], k = c.children.find((n) => n.name === (B.iconOnly ? 'icon' : 'content')), g = (n) => k.children.find((x) => x.name === n);
  eq('색', w + ' 배경', ink(c.fills), bg); eq('색', w + ' 테두리', ink(c.strokes), bd); if (!B.iconOnly) eq('색', w + ' 글자', ink(g('label').fills), fg);
  const spin = c.children.find((n) => n.name === 'spinner'), ring = c.children.find((n) => n.name === 'focus-ring'), border = B.border[v][s];
  for (const i of [...(B.iconOnly ? [k] : [g('icon-start'), g('icon-end')]), ...(spin ? [spin] : [])]) { eq('색', w + ' ' + i.name, ink(i.children[0]?.fills), fg); eq('크기', w + ' ' + i.name, [bound(i, 'width'), bound(i, 'height'), i.width], [S.icon, S.icon, VALUE[S.icon]]); }
  eq('크기', w + ' 높이', [bound(c, 'height'), c.height], [S.height, VALUE[S.height]]);
  if (B.iconOnly) {
    eq('너비', w, [bound(c, 'width'), c.width], [S.height, VALUE[S.height]]);
    for (const i of [k, ...(spin ? [spin] : [])]) eq('가운데', w + ' ' + i.name, [i.x + i.width / 2, i.y + i.height / 2], [c.width / 2, c.height / 2]);
  } else {
  eq('여백과 간격', w + ' 여백', [bound(c, 'paddingLeft'), bound(c, 'paddingRight'), c.paddingLeft], [S.padding, S.padding, VALUE[S.padding]]);
  eq('여백과 간격', w + ' 간격', [bound(k, 'itemSpacing'), k.itemSpacing], [S.gap, VALUE[S.gap]]);
  eq('여백과 간격', w + ' 테두리 자리', [bound(k, 'paddingLeft'), bound(k, 'paddingRight'), c.strokesIncludedInLayout], [S.border, S.border, false]);
  eq('너비', w, c.width, set.children.find((n) => n.name === 'variant=' + B.variants[0] + ', size=' + s + ', state=' + t).width);
  }
  eq('모서리와 테두리', w, [bound(c, 'topLeftRadius'), bound(c, 'bottomRightRadius'), c.topLeftRadius, bound(c, 'strokeTopWeight') ?? bound(c, 'strokeWeight'), c.strokeTopWeight], [S.radius, S.radius, VALUE[S.radius], border, VALUE[border]]);
  if (!B.iconOnly) eq('텍스트 스타일', w, styleName.get(g('label').textStyleId), S.font);
  eq('레이어', w, [!!spin, !!ring, k.opacity, B.iconOnly ? false : k.clipsContent], [t === 'loading', B.ring.states.includes(t), t === 'loading' ? 0 : 1, false]);
  if (ring) {
    let r = ring, d = B.ring.bands.reduce((sum, [x]) => sum + VALUE[x], 0), at = -d;
    for (const [width, color] of B.ring.bands) {
      eq('라인', w + ' ' + r?.name, r && [ink(r.strokes), bound(r, 'strokeTopWeight') ?? bound(r, 'strokeWeight'), r.strokeTopWeight, r.x, r.y, r.width - c.width, r.height - c.height, r.cornerRadius], [color, width, VALUE[width], at, at, d * 2, d * 2, VALUE[S.radius] + d]);
      r = r?.children[0]; at = VALUE[width]; d -= VALUE[width];
    }
  }
}
// 칠해진 색: 연결된 변수 이름만 보면 화면의 색이 틀려도 통과한다. 실제 색을 저장소 토큰 값과 비교한다
const rgb = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const sem = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === 'Semantic');
const modeOf = (n) => sem.modes.find((m) => m.modeId === (n.resolvedVariableModes[sem.id] ?? sem.defaultModeId)).name;
const painted = (n, where) => {
  for (const f of ['fills', 'strokes']) for (const p of (f in n && Array.isArray(n[f]) ? n[f] : [])) {
    if (p.type !== 'SOLID' || p.visible === false || p.opacity === 0) continue;
    const name = byId.get(p.boundVariables?.color?.id);
    eq('칠해진 색', where + ' / ' + n.name + ' ' + f, [name ?? '변수 없음', rgb(p.color)], [name ?? '변수 필요', COLOR[modeOf(n)][name]]);
  }
  for (const c of n.children ?? []) painted(c, where);
};
for (const c of set.children) painted(c, c.name);
// 목록: 버튼이 이름표의 칸에 있는지 본다
const sheet = pg.children.find((n) => n.type === 'FRAME' && n.name === '컴포넌트');
for (const c of sheet ? set.children : []) {
  const q = c.variantProperties, a = c.absoluteBoundingBox, r = sheet.findOne((n) => n.name === q.variant + ' · ' + q.size).absoluteBoundingBox;
  const h = sheet.findOne((n) => n.name === '머리글').children.find((n) => n.name === q.state).absoluteBoundingBox;
  eq('목록 자리', c.name, [Math.round(a.x - h.x), Math.round(a.y + a.height / 2 - r.y - r.height / 2)], [0, 0]);
}
for (const name of new Set(SCREEN_TEXT.map((s) => s[0]))) { const p = figma.root.children.find((x) => x.name === name); await p.loadAsync(); for (const f of p.children) if (f.type === 'FRAME') painted(f, f.name); }
const texts = (n) => (n.type === 'INSTANCE' ? [] : n.type === 'TEXT' ? [n.characters] : (n.children ?? []).flatMap(texts));
const hash = (s) => { let a = 2166136261; for (let i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16); };
// 화면의 버튼이 라이브러리 컴포넌트의 인스턴스이고 속성이 문서와 같은지 본다
const inst = (n) => (n.type === 'INSTANCE' ? [n] : (n.children ?? []).flatMap(inst));
for (const [pageName, frame, count, want, btns] of SCREEN_TEXT) {
  const p = figma.root.children.find((x) => x.name === pageName); await p.loadAsync();
  const f = p.children.find((x) => x.name === frame), t = f ? texts(f) : [];
  eq('화면 글자', frame, [t.length, hash(t.join('\\n'))], [count, want]);
  const got = [];
  for (const i of f ? inst(f) : []) { const m = await i.getMainComponentAsync(), q = Object.fromEntries(Object.entries(i.componentProperties).map(([k, v]) => [k.split('#')[0], v.value])); if (m.parent?.name === 'IconButton') { got.push([q.variant, q.size, q.state, (await figma.getNodeByIdAsync(q.icon)).name, bound(i, 'topLeftRadius')].join('|'));
    // 아이콘을 바꿔도 색 · 투명도 · 크기가 variant의 것이어야 한다
    const k = i.children.find((c) => c.name !== 'spinner' && c.name !== 'focus-ring'), sp = i.children.find((c) => c.name === 'spinner'), fg = B.color?.[q.variant]?.[q.state]?.[1];
    if (B.iconOnly) eq('화면 아이콘', frame + ' ' + [q.variant, q.size, q.state].join(' '), [ink(k.children[0].fills), k.opacity, k.width, sp ? ink(sp.children[0].fills) : null], [fg, q.state === 'loading' ? 0 : 1, VALUE[B.size[q.size].icon], q.state === 'loading' ? fg : null]);
    continue; }
 got.push(m.parent?.name === 'Button' ? [q.variant, q.size, q.state, q.label, q.showIconStart, q.showIconEnd, i.layoutSizingHorizontal === 'FILL', bound(i, 'topLeftRadius')].join('|') : m.name); }
  eq('화면 버튼 수', frame, got.length, btns.length);
  btns.forEach((b, i) => eq('화면 버튼', frame + ' ' + i, got[i], b));
}
return { checks, bad: bad.length, first: bad.slice(0, 12) };
`;

// md 원문을 Figma Specs 문서로 넣는다. 이미 같으면 건드리지 않는다(댓글이 떨어지지 않게)
export const SPECS = `
if (!figma.spec) throw new Error('이 파일의 플랜에서 Figma Specs를 쓸 수 없습니다');
const pg = figma.root.children.find((p) => p.name === PAGE);
await figma.setCurrentPageAsync(pg);
const read = async (id) => { let out = [], offset = 0; for (;;) { const r = await figma.spec.getContent({ specNodeId: id, offset, maxLines: 500 }); out.push(r.markdown); if (!r.hasMore) return out.join('\\n'); offset += r.linesReturned; } };
const hash = (s) => { let a = 2166136261; for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619) >>> 0; return a.toString(16); };
const out = [];
for (const d of DOCS) {
  let n = pg.children.find((c) => c.type === 'SPEC_BLOCK' && c.name === d.name), did = '그대로';
  if (d.content && hash(normalize(d.content)) !== d.hash) throw new Error(d.name + ': 넣으려는 내용이 저장소 원문과 다릅니다');
  if (n && d.content && hash(normalize(await read(n.id))) !== d.hash) { await figma.spec.setContent({ specNodeId: n.id, content: d.content }); did = '갱신'; }
  if (!n && d.content) { n = await figma.getNodeByIdAsync((await figma.spec.createOnCanvasAsync({ title: d.name, content: d.content })).specNodeId); did = '새로 만듦'; }
  if (!n) { out.push([d.name, '없음']); continue; }
  if (d.content) { n.name = d.name; n.x = d.x; n.y = 0; }
  const got = normalize(await read(n.id));
  const want = d.content ? normalize(d.content).split('\\n') : [], diff = got.split('\\n').map((l, i) => [i, l, want[i]]).filter(([, l, w]) => d.content && l !== w).slice(0, 5);
  out.push([d.name, n.id, d.content ? did : '읽기', got.length, d.length, hash(got) === d.hash ? '같음' : '다름', diff]);
}
return out;
`;
