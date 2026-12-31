// 화면을 데이터로 적는다. runtime.mjs의 SCREENS가 Figma에서 그린다.
// s 텍스트 스타일 · c 글자색 · d 방향 · g 간격 · p 안쪽 여백 · bg 배경 · bd 테두리 · r 모서리 · n 이름
// w 너비(숫자 | 'fill') · h 높이(숫자 | 'line' 같은 줄에서 가장 큰 높이) · a 세로 가운데 · j 가로 가운데 · clip 넘치면 자름 · mode 변수 모드(Light | Dark)
export const text = (x, o) => ({ x, ...o });
export const box = (o, k) => ({ ...o, k });
export const button = (props, label, icon, fill) => ({
  b: props,
  l: label,
  ...(icon ? { i: icon } : {}),
  ...(fill ? { w: 'fill' } : {}),
});
/** IconButton. ico: Icons 페이지의 아이콘 이름 */
export const iconButton = (props, ico = 'plus') => ({ b: props, m: 'IconButton', ico });
/** Icons 페이지의 아이콘 */
export const icon = (name, c) => ({ ic: name, c });

// ── 모든 화면이 함께 쓰는 틀 ─────────────────────────────────────────────
// 옅은 회색 바탕 → 화면 제목과 설명 → 구역 제목 → 흰 카드. 새 컴포넌트의 화면도 이 틀로 만든다
export const WIDTH = 1812;
const COLUMN = 577; // 카드를 3열로 놓았을 때의 너비: (WIDTH - 바탕 여백 24 × 2 - 간격 16 × 2) / 3
/** 화면을 놓는 가로 위치. 왼쪽부터 0, 1, 2 … */
export const screenX = (i) => i * (WIDTH + 120);

/** 구역 제목 */
export const heading = (x) => text(x, { s: 'heading/sm', c: 'text/default' });
/** 표 머리글과 설명에 쓰는 회색 글자 */
export const caption = (x, w) => text(x, { s: 'body/sm', c: 'text/subtle', w });
export const line = () => box({ d: 'h', w: 'fill', h: 1, bg: 'border/default', n: '선' }, []);

/** 페이지 위의 화면 하나 */
export const screen = (n, X, title, about, k) => ({
  n,
  X,
  Y: 0,
  d: 'v',
  g: 'xl',
  p: 'xl',
  w: WIDTH,
  bg: 'background/subtle',
  r: 'container',
  k: [
    box({ d: 'v', g: 'xs', w: 'fill', n: '제목' }, [
      text(title, { s: 'heading/lg', c: 'text/default' }),
      caption(about, 'fill'),
    ]),
    ...k,
  ],
});

export const card = (n, k, o) =>
  box(
    {
      d: 'v',
      p: 'xl',
      w: 'fill',
      bg: 'background/default',
      bd: 'border/default',
      r: 'container',
      n,
      ...o,
    },
    k,
  );

/** 제목 → 미리보기 → 그 밖의 내용 순서의 예시 카드. mode를 주면 미리보기만 그 모드로 그린다 */
export const example = (title, shown, rest = [], { mark, mode } = {}) =>
  card(
    title,
    [
      box({ d: 'h', g: 'xs', a: 1, n: '이름' }, [
        ...(mark ? [mark] : []),
        text(title, { s: 'label/lg', c: 'text/default' }),
      ]),
      box(
        {
          d: 'h',
          g: 'md',
          p: 'lg',
          a: 1,
          j: 1,
          w: 'fill',
          h: 112,
          bg: mode ? 'background/default' : 'background/subtle',
          r: 'control',
          n: '미리보기',
          ...(mode && { mode }),
        },
        shown,
      ),
      ...rest,
    ],
    { g: 'md', h: 'line' },
  );

/** 카드를 3열로 놓는다. 한 줄을 다 채우지 못하면 카드 너비를 그대로 두고 오른쪽을 비운다 */
export const rows = (cards, columns = 3) =>
  cards.flatMap((_, i) => {
    if (i % columns) return [];
    const some = cards.slice(i, i + columns);
    const w = some.length < columns ? COLUMN : 'fill';
    return [
      box(
        { d: 'h', g: 'lg', w: 'fill', n: '줄' },
        some.map((c) => ({ ...c, w })),
      ),
    ];
  });

/** 구역: 제목과 카드. 카드가 적은 구역은 이웃 구역과 한 줄에 놓는다 ([제목, 카드들]의 목록) */
export const groups = (list) => {
  const packed = [];
  for (const group of list) {
    const last = packed.at(-1);
    const count = last?.reduce((sum, [, cards]) => sum + cards.length, 0);
    if (last && count + group[1].length <= 3) last.push(group);
    else packed.push([group]);
  }
  const draw = ([title, cards], w, columns) =>
    box({ d: 'v', g: 'lg', w, n: title }, [heading(title), ...rows(cards, columns)]);
  return packed.map((some) =>
    some.length === 1
      ? draw(some[0], 'fill', 3)
      : box({ d: 'h', g: 'lg', w: 'fill', n: '구역' }, [
          ...some.map((g) => draw(g, g[1].length === 1 ? COLUMN : 'fill', g[1].length)),
        ]),
  );
};

/** 예시 옆에 적는 짧은 주석 */
export const note = (title, x) =>
  box({ d: 'v', g: 'xs', w: 'fill', n: '주석' }, [
    text(title, { s: 'label/sm', c: 'text/subtle', w: 'fill' }),
    text(x, { s: 'body/sm', c: 'text/default', w: 'fill' }),
  ]);
/** 같은 카드를 라이트와 다크로 절반씩 나란히 둔다. 버튼은 같은 컴포넌트이고 변수 모드만 다르다 */
export const bothModes = (tree) => ({ both: tree });
const kids = (n) => (n.both ? [n.both, n.both] : (n.k ?? []));

/** 화면에 나오는 글자를 순서대로 모은다 (비교용) */
export const texts = (n) => (n.x !== undefined ? [n.x] : kids(n).flatMap(texts));

/** 화면에 나오는 버튼과 아이콘을 순서대로 모은다 (비교용) */
export const buttons = (n) => (n.b || n.ic ? [n] : kids(n).flatMap(buttons));

/** 가장 많이 쓰는 본문 글자는 문자열로 줄인다 */
export const compact = (n) =>
  n.s === 'body/sm' && n.c === 'text/default' && n.w === 'fill'
    ? n.x
    : n.both
      ? { ...n, both: compact(n.both) }
      : n.k
        ? { ...n, k: n.k.map(compact) }
        : n;
