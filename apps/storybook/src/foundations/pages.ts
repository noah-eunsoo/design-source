// 파운데이션(Foundations)의 순서, 이름, 묶음. 가이드 사이트의 메뉴, Storybook, Figma 화면이 모두 이 목록을 쓴다.
// 가이드 사이트의 vite 설정과 Figma 스크립트도 읽으므로 React를 가져오지 않는다
export const FOUNDATIONS = [
  {
    id: 'colors',
    title: '색',
    lead: '컴포넌트는 용도별 색만 씁니다. 라이트와 다크는 이름이 같고 값만 다릅니다.',
    sections: ['용도별 색', '글자와 배경의 대비', '원색 팔레트'],
  },
  {
    id: 'typography',
    title: '글자',
    lead: '제목 · 본문 · 라벨로 나눕니다. 글꼴, 크기, 굵기, 줄 높이를 한 묶음으로 씁니다.',
    sections: ['용도별 글자', '원래 값'],
  },
  {
    id: 'spacing',
    title: '간격과 크기',
    lead: '안쪽 여백, 요소 사이 간격, 구역 사이 간격을 나눠서 씁니다.',
    sections: ['용도별 간격', '용도별 크기', '원래 값'],
  },
  {
    id: 'shape',
    title: '모서리와 테두리',
    lead: '모서리는 요소의 종류로, 테두리 두께는 역할로 고릅니다. 그림자는 쓰지 않습니다.',
    sections: ['용도별 모서리', '용도별 테두리 두께', '원래 값'],
  },
  {
    id: 'icons',
    title: '아이콘',
    lead: '아이콘은 Lucide만 씁니다. 코드와 Figma에서 같은 이름으로 찾을 수 있습니다.',
    sections: ['컴포넌트에 쓰는 아이콘'],
  },
] as const;

export type FoundationId = (typeof FOUNDATIONS)[number]['id'];

/* ── 묶음: [이름, 토큰 경로의 앞부분] ── */

/** 앞부분이 같은 토큰 가운데 color.primary 처럼 뒤에 점이 없는 것도 들어간다 (startsWith) */
export const COLOR_GROUPS = [
  ['주요 동작', 'color.primary'],
  ['위험한 동작', 'color.danger'],
  ['글자', 'color.text.'],
  ['배경', 'color.background.'],
  ['테두리', 'color.border.'],
  ['상태', 'color.status.'],
] as const;
export const PALETTE = ['gray', 'sky', 'navy', 'midnight', 'blue', 'red', 'green', 'yellow'];
export const TYPE_ROLES = [
  ['제목', 'heading'],
  ['본문', 'body'],
  ['버튼 · 입력창의 글자', 'label'],
] as const;
export const TYPE_STEPS = ['lg', 'md', 'sm'] as const;
export const SPACING_GROUPS = [
  ['안쪽 여백', 'spacing.inset'],
  ['요소 사이 간격', 'spacing.gap'],
  ['구역 사이 간격', 'spacing.layout'],
] as const;
export const SIZE_GROUPS = [
  ['컨트롤 높이', 'size.control'],
  ['아이콘', 'size.icon'],
  ['대화 상자', 'size.dialog'],
  ['툴팁', 'size.tooltip'],
] as const;
export const SAMPLE = '디자인 시스템 Design System';

// 명도 대비 확인 조합: text = 4.5:1, ui = 3:1, exempt = 기준 예외(비활성), decorative = 장식용
export type Kind = 'text' | 'ui' | 'exempt' | 'decorative';
const BACKGROUNDS = ['color.background.default', 'color.background.subtle'];
const on = (kind: Kind, fgs: string[], bgs: string[]) =>
  fgs.flatMap((fg) => bgs.map((bg) => ({ fg, bg, kind })));
export const PAIRS = [
  ...on(
    'text',
    [
      'color.text.default',
      'color.text.subtle',
      'color.status.danger',
      'color.status.success',
      'color.status.warning',
    ],
    BACKGROUNDS,
  ),
  ...on('text', ['color.text.on-primary'], ['color.primary', 'color.primary-hover']),
  ...on('text', ['color.text.on-pressed'], ['color.primary-pressed', 'color.background.pressed']),
  ...on('text', ['color.text.default'], ['color.background.hover']),
  ...on(
    'text',
    ['color.text.on-danger'],
    ['color.danger', 'color.danger-hover', 'color.danger-pressed'],
  ),
  ...on('text', ['color.text.aria-disabled'], [...BACKGROUNDS, 'color.background.disabled']),
  ...on('ui', ['color.border.focus'], ['color.border.focus-gap']),
  ...on('ui', ['color.border.strong'], ['color.background.hover']),
  ...on('ui', ['color.border.strong', 'color.border.focus'], BACKGROUNDS),
  ...on('exempt', ['color.text.disabled'], [...BACKGROUNDS, 'color.background.disabled']),
  ...on('decorative', ['color.border.default'], BACKGROUNDS),
];
export const REQUIRED: Record<Kind, number | null> = {
  text: 4.5,
  ui: 3,
  exempt: null,
  decorative: null,
};
export const KIND_LABEL: Record<Kind, string> = {
  text: '글자 4.5:1',
  ui: '테두리 3:1',
  exempt: '예외 (비활성)',
  decorative: '장식용',
};

/** docs/icons.md 의 표. 칸이 다섯 개인 첫 번째 표가 컴포넌트에 쓰는 아이콘이다 */
export const iconRowsOf = (md: string) =>
  md
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.replaceAll('`', '').trim()),
    )
    .filter((cells) => cells.length === 5)
    .map(([name = '', use = '', , component = '', figma = '']) => ({
      name,
      use,
      component,
      figma,
    }));
