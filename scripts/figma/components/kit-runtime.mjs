// kit.mjs의 데이터로 Figma에서 컴포넌트 → 화면 → 검사를 한 번에 실행하는 코드. 이름으로 찾아 있으면 갱신한다.
export const KIT = `
const COLOR = { Light: {}, Dark: {} };
for (const [n, l, d] of COLORS.split(' ').map((x) => x.split(','))) { COLOR.Light['color/' + n] = l; COLOR.Dark['color/' + n] = d; }
figma.skipInvisibleInstanceChildren = false;
const cols = await figma.variables.getLocalVariableCollectionsAsync(), all = await figma.variables.getLocalVariablesAsync();
const sem = cols.find((c) => c.name === 'Semantic'), byId = new Map(all.map((v) => [v.id, v]));
const vars = new Map(all.filter((v) => v.variableCollectionId === sem.id).map((v) => [v.name, v]));
const V = (n) => { const v = vars.get(n); if (!v) throw new Error('변수 없음: ' + n); return v; };
let MODE = sem.defaultModeId;
const modeId = (n) => sem.modes.find((m) => m.name === n).modeId;
const value = (v, mode = MODE) => { const x = v.valuesByMode[mode] ?? v.valuesByMode[cols.find((c) => c.id === v.variableCollectionId).defaultModeId]; return x.type === 'VARIABLE_ALIAS' ? value(byId.get(x.id), mode) : x; };
const paint = (n) => { const { r, g, b } = value(V('color/' + n)); return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r, g, b } }, 'color', V('color/' + n)); };
const bind = (n, o) => { for (const [f, v] of Object.entries(o)) n.setBoundVariable(f, V(v)); };
const styles = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const s of styles.values()) await figma.loadFontAsync(s.fontName);
const iconPage = figma.root.children.find((p) => p.name === 'Icons'); await iconPage.loadAsync();
const lucide = (n) => { const c = iconPage.children.find((x) => x.name === 'icon/' + n); if (!c) throw new Error('아이콘 없음: ' + n); return c; };
const sets = {};
const key = (set, n) => Object.keys(set.componentPropertyDefinitions).find((k) => k.split('#')[0] === n);
const corners = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const BANDS = [['border-width/focus-outer', 'border/focus-gap'], ['border-width/focus', 'border/focus'], ['border-width/focus-offset', 'border/focus-gap']];
const num = (n) => value(V(n));
let refs = [], rings = [];
const style = (n, o) => {
  n.layoutMode = o.d === 'v' ? 'VERTICAL' : 'HORIZONTAL';
  n.primaryAxisSizingMode = 'AUTO'; n.counterAxisSizingMode = 'AUTO';
  n.fills = o.bg ? [paint(o.bg)] : []; n.clipsContent = !!o.clip; n.strokesIncludedInLayout = !!o.bl;
  if (o.a) n.counterAxisAlignItems = 'CENTER';
  if (o.j) n.primaryAxisAlignItems = { between: 'SPACE_BETWEEN', end: 'MAX' }[o.j] ?? 'CENTER';
  if (o.g) bind(n, { itemSpacing: 'spacing/gap/' + o.g });
  const px = o.px ?? o.p, py = o.py ?? o.p;
  if (px) bind(n, { paddingLeft: 'spacing/inset/' + px, paddingRight: 'spacing/inset/' + px });
  if (py) bind(n, { paddingTop: 'spacing/inset/' + py, paddingBottom: 'spacing/inset/' + py });
  if (o.pt) bind(n, { paddingTop: 'spacing/inset/' + o.pt }); if (o.pb) bind(n, { paddingBottom: 'spacing/inset/' + o.pb });
  if (o.bd) { n.strokes = [paint(o.bd)]; n.strokeAlign = 'INSIDE'; bind(n, { strokeWeight: 'border-width/' + (o.bw ?? 'default') }); } else n.strokes = [];
  if (o.r) bind(n, corners('radius/' + o.r));
  if (o.op !== undefined) n.opacity = o.op;
};
const sized = (n, o) => {
  const W = typeof o.w === 'number', H = typeof o.h === 'number';
  if (W || H) n.resize(W ? o.w : n.width, H ? o.h : n.height);
  if (W) n.layoutSizingHorizontal = 'FIXED'; else if (!o.ww && o.w !== 'fill' && n.layoutMode && n.layoutMode !== 'NONE') n.layoutSizingHorizontal = 'HUG';
  if (H) n.layoutSizingVertical = 'FIXED'; else if (!o.hh && n.layoutMode && n.layoutMode !== 'NONE') n.layoutSizingVertical = 'HUG';
  if (o.ww) { n.layoutSizingHorizontal = 'FIXED'; bind(n, { width: 'size/' + o.ww }); }
  if (o.hh) { n.layoutSizingVertical = 'FIXED'; bind(n, { height: 'size/' + o.hh }); }
};
const draw = async (o, parent) => {
  let n;
  if (typeof o === 'string') o = { x: o, s: 'body/sm', c: 'text/default', w: 'fill' };
  if (o.both) o = { d: o.stack ? 'v' : 'h', g: 'lg', w: 'fill', n: '라이트 · 다크', k: ['Light', 'Dark'].map((mode) => ({ ...o.both, n: o.both.n + ' · ' + mode, mode })) };
  if (o.ring) { rings.push([parent, o.ring]); return; }
  if (o.b) {
    const name = o.m ?? 'Button', set = sets[name]; n = (set.defaultVariant ?? set).createInstance(); parent.appendChild(n);
    const more = {};
    if (o.l) more[key(set, 'label')] = o.l;
    if (o.i === 'start') more[key(set, 'showIconStart')] = true;
    for (const [k, v] of Object.entries(o.t ?? {})) more[key(set, k)] = v;
    if (o.ico) { const k = key(set, 'icon'), id = lucide(o.ico).id; if (n.componentProperties[k].value !== id) more[k] = id; }
    n.setProperties({ ...o.b, ...more });
    if (typeof o.w === 'number') n.resize(o.w, n.height);
  } else if (o.ic) {
    n = lucide(o.ic).createInstance(); parent.appendChild(n);
    if (typeof o.z === 'number') n.resize(o.z, o.z); else bind(n, { width: 'size/' + (o.z ?? 'icon/md'), height: 'size/' + (o.z ?? 'icon/md') });
    for (const c of n.findAll((x) => x.name === 'shape')) c.fills = [paint(o.c)];
    if (o.up) { const w = figma.createFrame(); w.fills = []; w.clipsContent = false; parent.appendChild(w); w.resize(n.width, n.height); w.appendChild(n); n.rotation = 180; n.x = n.width; n.y = n.height; w.name = o.n ?? o.ic; n = w; }
  } else if (o.x !== undefined) {
    n = figma.createText(); parent.appendChild(n);
    await n.setTextStyleIdAsync(styles.get('font/' + o.s).id);
    n.characters = o.x; n.fills = [paint(o.c)];
    if (o.w) { n.textAutoResize = 'HEIGHT'; if (typeof o.w === 'number') n.resize(o.w, n.height); }
  } else {
    n = figma.createAutoLayout(); parent.appendChild(n);
    if (o.mode) { n.setExplicitVariableModeForCollection(sem, modeId(o.mode)); MODE = modeId(o.mode); }
    style(n, o); sized(n, o);
    for (const k of o.k ?? []) await draw(k, n);
    if (o.mode) MODE = sem.defaultModeId;
  }
  n.name = o.n ?? (o.x !== undefined ? o.x.slice(0, 24) || '글자' : o.ic ?? n.name);
  if (o.op !== undefined) n.opacity = o.op;
  if (o.w === 'fill') n.layoutSizingHorizontal = 'FILL';
  if (o.t && o.x !== undefined) refs.push([n, 'characters', o.t]);
  if (o.v) refs.push([n, 'visible', o.v]);
  return n;
};
// 위치와 모서리는 변수로 연결할 수 없어 변수 값으로 계산한다
const drawRings = () => { for (const [c, radius] of rings) { let p = c, d = BANDS.reduce((s, [w]) => s + num(w), 0), at = -d; BANDS.forEach(([w, color], i) => {
  const r = figma.createFrame(); r.name = ['focus-ring', 'line', 'inner-gap'][i]; p.appendChild(r); if (p === c) r.layoutPositioning = 'ABSOLUTE';
  r.fills = []; r.clipsContent = false; r.strokes = [paint(color)]; r.strokeAlign = 'INSIDE'; bind(r, { strokeWeight: w });
  r.resize(c.width + d * 2, c.height + d * 2); r.x = at; r.y = at; r.cornerRadius = num('radius/' + radius) + d; r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  p = r; at = num(w); d -= num(w); }); } rings = []; };

const out = { sets: [], screens: [] }, at = (n) => n.absoluteBoundingBox;
const make = async ({ PAGE, AFTER, NEED, SETS, SCREENS }) => {
let pg = figma.root.children.find((p) => p.name === PAGE);
if (!pg) { pg = figma.createPage(); pg.name = PAGE; const g = figma.root.children.findIndex((p) => p.name === AFTER); if (g >= 0) figma.root.insertChild(g + 1, pg); }
await figma.setCurrentPageAsync(pg); // 새로 만드는 것은 지금 페이지에 생긴다
for (const [name, page] of NEED) if (!sets[name]) { const p = figma.root.children.find((x) => x.name === page); await p.loadAsync(); sets[name] = p.children.find((n) => n.name === name && /^COMPONENT/.test(n.type)); }
for (const S of SETS) {
  refs = [];
  let set = pg.children.find((n) => n.type === 'COMPONENT_SET' && n.name === S.name);
  const fresh = [], nodes = [];
  for (const { v, tree } of S.variants) {
    const name = Object.entries(v).map(([k, x]) => k + '=' + x).join(', ');
    let c = set && set.children.find((n) => n.name === name);
    if (!c) { c = figma.createComponent(); c.name = name; fresh.push(c); }
    for (const k of [...c.children]) k.remove();
    style(c, tree); sized(c, tree);
    for (const k of tree.k ?? []) await draw(k, c);
    if (tree.op !== undefined) c.opacity = tree.op;
    drawRings(); nodes.push(c);
  }
  if (!set) { set = figma.combineAsVariants(nodes, pg); set.name = S.name; set.fills = []; set.strokes = []; } else for (const c of fresh) set.appendChild(c);
  set.description = '저장소 components/' + PAGE + '에서 만든 컴포넌트. 직접 고치지 않고 문서와 props.json을 고친다.'; set.clipsContent = false;
  const P = {};
  // 기본 글자가 바뀌었으면 속성의 기본값도 바꾼다
  for (const [n, v] of Object.entries({ ...S.texts, ...S.flags })) { const k = key(set, n); if (k && set.componentPropertyDefinitions[k].defaultValue !== v) set.editComponentProperty(k, { defaultValue: v }); }
  for (const [n, v] of Object.entries(S.texts)) P[n] = key(set, n) ?? set.addComponentProperty(n, 'TEXT', v);
  for (const [n, v] of Object.entries(S.flags)) P[n] = key(set, n) ?? set.addComponentProperty(n, 'BOOLEAN', v);
  for (const [n, f, p] of refs) n.componentPropertyReferences = { ...(n.componentPropertyReferences ?? {}), [f]: P[p] };
  sets[S.name] = set; out.sets.push([S.name, set.id, set.children.length, fresh.length]);
}
for (const s of SCREENS) {
  let f = pg.children.find((c) => c.type === 'FRAME' && c.name === s.n); if (f) for (const c of [...f.children]) c.remove(); else { f = figma.createAutoLayout(); pg.appendChild(f); f.name = s.n; }
  style(f, s); sized(f, s); f.x = s.X; f.y = s.Y;
  for (const k of s.k) await draw(k, f);
  if (s.list) {
    const set = sets[s.list], head = f.findOne((n) => n.name === '머리글');
    const items = set.children.map((c) => { const q = Object.values(c.variantProperties); return [c, at(head.children.find((n) => n.name === q.at(-1))), at(f.findOne((n) => n.type === 'FRAME' && n.name === (q.slice(0, -1).join(' · ') || s.list)))]; });
    const X = Math.min(...items.map((i) => i[1].x)) - 8, Y = Math.min(...items.map((i) => i[2].y));
    pg.appendChild(set); set.x = X; set.y = Y; set.resizeWithoutConstraints(at(head).x + at(head).width - X, Math.max(...items.map((i) => i[2].y + i[2].height)) - Y);
    for (const [c, x, y] of items) { c.x = x.x - X; c.y = y.y - Y + (y.height - c.height) / 2; }
  }
  out.screens.push([PAGE + ' ' + f.name, f.id, Math.round(f.width), Math.round(f.height)]);
}
};

// ── 검사: 다시 읽어 데이터와 비교한다 ──
const bad = []; let ok = 0;
const eq = (where, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) ok++; else bad.push([where, got, want]); };
const bound = (n, f) => byId.get(n.boundVariables[f]?.id)?.name ?? null;
const ink = (p) => (p?.length ? byId.get(p[0].boundVariables?.color?.id)?.name ?? '직접 쓴 값' : null);
const col = (c) => (c ? 'color/' + c : null);
const same = (n, o, w) => {
  if (o.b) { const q = Object.fromEntries(Object.entries(n.componentProperties).map(([k, v]) => [k.split('#')[0], v.value])), t = { ...o.b, ...o.t }; eq(w + ' 인스턴스', Object.keys(t).map((k) => q[k]), Object.values(t)); return; }
  if (o.x !== undefined) { eq(w + ' 글자', [n.characters, styles.get('font/' + o.s).id === n.textStyleId, ink(n.fills)], [o.x, true, col(o.c)]); return; }
  if (o.ic) { if (o.up) { eq(w + ' 방향', Math.abs(Math.round(n.children[0].rotation)), 180); n = n.children[0]; } const z = typeof o.z === 'number' ? [null, o.z] : ['size/' + (o.z ?? 'icon/md'), num('size/' + (o.z ?? 'icon/md'))]; eq(w + ' 아이콘', [ink(n.findOne((x) => x.name === 'shape').fills), bound(n, 'width'), n.width], [ col(o.c), ...z]); return; }
  eq(w + ' 색', [ink(n.fills), ink(n.strokes), n.opacity], [col(o.bg), col(o.bd), o.op ?? 1]);
  if (o.bd) eq(w + ' 테두리', n.strokeTopWeight ?? n.strokeWeight, num('border-width/' + (o.bw ?? 'default'))), eq(w + ' 테두리 자리', n.strokesIncludedInLayout, !!o.bl);
  if (o.r) eq(w + ' 모서리', [bound(n, 'topLeftRadius'), n.topLeftRadius], ['radius/' + o.r, num('radius/' + o.r)]);
  if (o.hh) eq(w + ' 높이', [bound(n, 'height'), n.height], ['size/' + o.hh, num('size/' + o.hh)]);
  if (o.ww) eq(w + ' 너비', [bound(n, 'width'), n.width], ['size/' + o.ww, num('size/' + o.ww)]);
  if (o.g) eq(w + ' 간격', bound(n, 'itemSpacing'), 'spacing/gap/' + o.g);
  const px = o.px ?? o.p; if (px) eq(w + ' 여백', [bound(n, 'paddingLeft'), bound(n, 'paddingRight')], ['spacing/inset/' + px, 'spacing/inset/' + px]);
  if (o.pt || o.pb) eq(w + ' 위아래 여백', [bound(n, 'paddingTop'), bound(n, 'paddingBottom')], [o.pt, o.pb].map((p) => (p ? 'spacing/inset/' + p : null)));
  const kids = (o.k ?? []).filter((k) => !k.ring), got = n.children.filter((c) => c.name !== 'focus-ring');
  eq(w + ' 자식', got.length, kids.length); kids.forEach((k, i) => got[i] && same(got[i], k, w + '/' + (k.n ?? k.ic ?? i)));
  const r = (o.k ?? []).find((k) => k.ring), f = n.children.find((c) => c.name === 'focus-ring');
  eq(w + ' 라인', f ? [ink(f.strokes), ink(f.children[0].strokes), f.x, f.width - n.width, f.cornerRadius] : null, r ? ['color/border/focus-gap', 'color/border/focus', -4, 8, num('radius/' + r.ring) + 4] : null);
};
// 칠해진 실제 색이 그 자리의 모드(라이트 · 다크)에서 저장소의 토큰 값과 같은지 본다
const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const painted = (n, w) => {
  const mode = sem.modes.find((m) => m.modeId === (n.resolvedVariableModes[sem.id] ?? sem.defaultModeId)).name;
  for (const f of ['fills', 'strokes']) for (const p of f in n && Array.isArray(n[f]) ? n[f] : []) if (p.type === 'SOLID' && p.visible !== false) { const v = byId.get(p.boundVariables?.color?.id)?.name; eq(w + '/' + n.name + ' 칠', hex(p.color), COLOR[mode][v] ?? '변수 필요'); }
  for (const c of n.children ?? []) painted(c, w);
};
const inst = (n) => (n.type === 'INSTANCE' ? [n] : (n.children ?? []).flatMap(inst));
const want = (o) => (typeof o === 'string' ? [] : o.both ? [...want(o.both), ...want(o.both)] : o.b ? [o] : (o.k ?? []).flatMap(want));
const check = async ({ PAGE, SETS, SCREENS }) => {
const pg = figma.root.children.find((p) => p.name === PAGE);
for (const S of SETS) {
  const set = sets[S.name]; eq(S.name + ' 수', set.children.length, S.variants.length);
  eq(S.name + ' 속성', Object.keys(set.componentPropertyDefinitions).map((k) => k.split('#')[0]).sort(), [...S.values.map(([k]) => k), ...Object.keys(S.texts), ...Object.keys(S.flags)].sort());
  for (const { v, tree } of S.variants) same(set.children.find((c) => c.name === Object.entries(v).map(([k, x]) => k + '=' + x).join(', ')), tree, S.name + ' ' + Object.values(v).join(' '));
}
for (const n of pg.children) if (/^(FRAME|COMPONENT_SET)$/.test(n.type)) painted(n, n.name);
for (const s of SCREENS) {
  const f = pg.children.find((c) => c.type === 'FRAME' && c.name === s.n), got = [];
  for (const i of inst(f)) { const m = await i.getMainComponentAsync(); if (!m.name.startsWith('icon/')) got.push([i, m]); }
  const need = want(s); eq(s.n + ' 인스턴스 수', got.length, need.length);
  need.forEach((o, i) => { if (!got[i]) return; const [n, m] = got[i], q = Object.fromEntries(Object.entries(n.componentProperties).map(([k, v]) => [k.split('#')[0], v.value])); eq(s.n + ' 인스턴스 ' + i, [m.parent.name, ...Object.entries({ ...o.b, ...o.t }).map(([k]) => q[k])], [o.m ?? 'Button', ...Object.values({ ...o.b, ...o.t })]); });
}
};
for (const J of JOBS) {
  for (const S of J.SETS) S.variants = product(S.values).map((v) => ({ v, tree: DRAW[S.name](v) }));
  // 컴포넌트가 둘이면 목록과 비교를 아래로 이어 놓는다
  J.SCREENS = [...J.SETS.flatMap((S, i) => [listOf(S), comparisonOf(S)].map((s) => (i ? { ...s, n: s.n + ' · ' + S.name, Y: 1600 * i } : s))), usageScreenOf(J.PAGE, J.USAGE)];
  await make(J); await check(J);
}
return { ...out, ok, bad: bad.length, first: bad.slice(0, 8) };
`;
