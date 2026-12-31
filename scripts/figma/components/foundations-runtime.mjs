// Figma 안에서 실행되는 코드. build-foundations.mjs 가 본문만 꺼내 13-foundations.js 에 넣는다
//
// 그림의 재료: { d, k } 틀(d: v · h), { x, s, c } 글자(텍스트 스타일 · 색 변수),
//   { chip } 색 견본, { pair } 대비 견본, { bar } 너비 막대, { box } 모서리 · 테두리 견본, { icon } 아이콘 인스턴스
// want 는 토큰의 값이다. 다 그린 뒤 변수에서 다시 읽은 값과 비교한다
/* global figma, SCREENS */
export async function run() {
  const PAGE = 'Foundations';
  let pg = figma.root.children.find((p) => p.name === PAGE);
  if (!pg) {
    pg = figma.createPage();
    pg.name = PAGE;
    figma.root.insertChild(
      figma.root.children.findIndex((p) => p.name === 'Icons'),
      pg,
    );
  }
  await figma.setCurrentPageAsync(pg);
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const all = await figma.variables.getLocalVariablesAsync();
  const sem = cols.find((c) => c.name === 'Semantic');
  const byName = new Map(all.map((v) => [v.name, v]));
  const byId = new Map(all.map((v) => [v.id, v]));
  const V = (name) => {
    const v = byName.get(name);
    if (!v) throw new Error('변수 없음: ' + name);
    return v;
  };
  const modeId = (name) => sem.modes.find((m) => m.name === name).modeId;
  let MODE = modeId('Light');
  const value = (v) => {
    const own =
      v.valuesByMode[MODE] ??
      v.valuesByMode[cols.find((c) => c.id === v.variableCollectionId).defaultModeId];
    return own.type === 'VARIABLE_ALIAS' ? value(byId.get(own.id)) : own;
  };
  // 변수의 실제 색을 함께 넣는다. 임시 색을 넣으면 다시 실행할 때 그 색이 화면에 남는다
  const paint = (name) => {
    const { r, g, b } = value(V(name));
    return figma.variables.setBoundVariableForPaint(
      { type: 'SOLID', color: { r, g, b } },
      'color',
      V(name),
    );
  };
  const bind = (node, fields) => {
    for (const [field, name] of Object.entries(fields)) node.setBoundVariable(field, V(name));
  };
  const corners = (node, name) =>
    bind(node, {
      topLeftRadius: name,
      topRightRadius: name,
      bottomLeftRadius: name,
      bottomRightRadius: name,
    });
  const styles = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const s of styles.values()) await figma.loadFontAsync(s.fontName);
  const icons = figma.root.children.find((p) => p.name === 'Icons');
  await icons.loadAsync();

  const checks = [];
  const rect = (parent, name, w, h) => {
    const n = figma.createRectangle();
    parent.appendChild(n);
    n.name = name;
    n.resize(w, h);
    return n;
  };
  const textNode = async (parent, o) => {
    const n = figma.createText();
    parent.appendChild(n);
    await n.setTextStyleIdAsync(styles.get('font/' + o.s).id);
    n.characters = o.x;
    n.fills = [paint('color/' + o.c)];
    if (o.w) {
      n.textAutoResize = 'HEIGHT';
      if (o.w === 'fill') n.layoutSizingHorizontal = 'FILL';
      else n.resize(o.w, n.height);
    }
    return n;
  };
  const draw = async (o, parent) => {
    if (o.x !== undefined) return textNode(parent, o);
    if (o.chip) {
      const n = rect(parent, o.chip, o.W, o.H);
      n.fills = [paint(o.chip)];
      n.strokes = [paint('color/border/default')];
      corners(n, 'radius/control');
      checks.push([n, o.chip, o.want]);
      return n;
    }
    if (o.bar) {
      const n = rect(parent, o.bar, 16, 16);
      n.fills = [paint('color/primary')];
      bind(n, { width: o.bar });
      checks.push([n, o.bar, o.want, n.width]);
      return n;
    }
    if (o.box) {
      const n = rect(parent, o.box, 96, 64);
      n.fills = [paint('color/background/hover')];
      n.strokes = [paint('color/border/strong')];
      n.strokeAlign = 'INSIDE';
      if (o.kind === 'radius') corners(n, o.box);
      else bind(n, { strokeWeight: o.box });
      checks.push([n, o.box, o.want]);
      return n;
    }
    if (o.icon) {
      const n = icons.children.find((c) => c.name === o.icon).createInstance();
      parent.appendChild(n);
      return n;
    }
    const before = MODE;
    const n = figma.createAutoLayout(o.d === 'h' ? 'HORIZONTAL' : 'VERTICAL');
    parent.appendChild(n);
    if (o.mode) {
      n.setExplicitVariableModeForCollection(sem, modeId(o.mode));
      MODE = modeId(o.mode);
    }
    n.clipsContent = false;
    if (o.pair) {
      const [fg, bg] = o.pair;
      n.name = '견본';
      n.fills = [paint(bg)];
      n.paddingLeft = n.paddingRight = 8;
      n.paddingTop = n.paddingBottom = 4;
      corners(n, 'radius/mark');
      if (o.border) {
        n.strokes = [paint(fg)];
        bind(n, { strokeWeight: 'border-width/strong' });
      }
      const label = await textNode(n, { x: '가나 Aa', s: 'body/sm', c: 'text/default' });
      if (!o.border) label.fills = [paint(fg)];
      MODE = before;
      return n;
    }
    n.name = o.n ?? '묶음';
    n.fills = o.bg ? [paint('color/' + o.bg)] : [];
    if (o.a) n.counterAxisAlignItems = 'CENTER';
    if (o.g) bind(n, { itemSpacing: 'spacing/gap/' + o.g });
    if (o.wrap) {
      n.layoutWrap = 'WRAP';
      bind(n, { counterAxisSpacing: 'spacing/gap/' + o.g });
    }
    if (o.p) {
      const p = 'spacing/inset/' + o.p;
      bind(n, { paddingLeft: p, paddingRight: p, paddingTop: p, paddingBottom: p });
    }
    if (o.bd) {
      n.strokes = [paint('color/' + o.bd)];
      bind(n, { strokeWeight: 'border-width/default' });
    }
    if (o.r) corners(n, 'radius/' + o.r);
    if (typeof o.w === 'number') {
      n.resize(o.w, n.height);
      n.layoutSizingHorizontal = 'FIXED';
      n.layoutSizingVertical = 'HUG';
    } else if (o.w === 'fill') n.layoutSizingHorizontal = 'FILL';
    if (o.X !== undefined) [n.x, n.y] = [o.X, 0];
    for (const child of o.k) await draw(child, n);
    MODE = before;
    return n;
  };

  const screens = [];
  for (const screen of SCREENS) {
    // 다시 실행하면 같은 이름의 화면을 새로 그린 것으로 바꾼다
    const old = pg.children.filter((c) => c.type === 'FRAME' && c.name === screen.n);
    const n = await draw(screen, pg);
    for (const o of old) o.remove();
    screens.push([n.id, n.name, Math.round(n.width), Math.round(n.height)]);
  }
  const hex = ({ r, g, b }) =>
    '#' +
    [r, g, b]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const bad = [];
  for (const [node, name, want, width] of checks) {
    const got = V(name).resolveForConsumer(node).value;
    const same = typeof got === 'number' ? got === parseFloat(want) : hex(got) === want;
    if (!same || (width !== undefined && width !== parseFloat(want)))
      bad.push([name, typeof got === 'number' ? got : hex(got), want, width]);
  }
  return { page: pg.id, screens, ok: checks.length - bad.length, bad };
}
