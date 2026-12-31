// 사이트의 페이지 목록과 md 다루기. 화면(React)과 빌드의 링크 검사(vite.config.ts)가 함께 쓴다.
// 문서는 저장소의 md 원본을 그대로 읽는다. 사이트용 사본을 만들지 않는다.

import { FOUNDATIONS, type FoundationId } from '../../storybook/src/foundations/pages';

/** 컴포넌트의 분류. 메뉴, 목록, Storybook 사이드바가 이 순서를 쓴다 */
export const GROUPS = ['버튼', '입력', '보여주기'] as const;
type Group = (typeof GROUPS)[number];

/**
 * section: 위쪽 메뉴의 어디에 속하는지. 왼쪽 메뉴에는 같은 section 의 페이지만 나온다
 * component: 컴포넌트 페이지면 components/ 의 폴더 이름. 문서 위에 실제 컴포넌트를 보여준다
 */
export type Page = {
  id: string;
  title: string;
  path: string;
  files: string[];
  section: 'home' | 'guide' | 'foundations' | 'rules' | 'components';
  component?: string;
  /** 파운데이션(색, 글자 등) 페이지면 그 이름 */
  foundation?: FoundationId;
  group?: Group;
};

const componentPage = (name: string, title: string, group: Group): Page => ({
  id: name,
  title,
  path: `${name}/`,
  files: ['usage', 'design', 'a11y', 'spec', 'development', 'publishing'].map(
    (doc) => `components/${name}/${doc}.md`,
  ),
  section: 'components',
  component: name,
  group,
});

const page = (id: string, title: string, section: Page['section'], files: string[]): Page => ({
  id,
  title,
  path: `${id}/`,
  files,
  section,
});

/** 페이지를 더하려면 여기에 적고, 같은 이름의 폴더에 index.html 을 둔다 */
export const PAGES: Page[] = [
  { ...page('home', '소개', 'home', []), path: '' },
  page('features', '특징', 'home', ['docs/features.md']), // 카드와 그림으로 그린다 (Features.tsx)
  page('start', '시작하기', 'guide', ['docs/getting-started.md']),
  page('copy-install', '개별 설치', 'guide', ['docs/copy-install.md']),
  page('theme', '테마', 'guide', ['docs/theming.md']),
  page('contribute', '기여하기', 'guide', ['docs/contributing.md']),
  page('common', '공통 규칙', 'rules', ['docs/guidelines/common.md']),
  page('props', '속성 규칙', 'rules', ['docs/guidelines/props.md']),
  page('development', '개발 규칙', 'rules', ['docs/guidelines/development.md']),
  page('publishing', '퍼블리싱 규칙', 'rules', ['docs/guidelines/publishing.md']),
  ...FOUNDATIONS.map(({ id, title }) => ({
    ...page(id, title, 'foundations', []),
    foundation: id,
  })),
  page('components', '모든 컴포넌트', 'components', []),
  componentPage('button', 'Button', '버튼'),
  componentPage('icon-button', 'IconButton', '버튼'),
  componentPage('label', 'Label', '입력'),
  componentPage('input', 'Input', '입력'),
  componentPage('textarea', 'Textarea', '입력'),
  componentPage('checkbox', 'Checkbox', '입력'),
  componentPage('radio', 'Radio', '입력'),
  componentPage('select', 'Select', '입력'),
  componentPage('accordion', 'Accordion', '보여주기'),
  componentPage('dialog', 'Dialog', '보여주기'),
  componentPage('tooltip', 'Tooltip', '보여주기'),
];

export const componentsIn = (group: Group) => PAGES.filter((item) => item.group === group);

/**
 * Storybook 주소. 배포할 때는 사이트 루트를 기준으로 한 경로(storybook/)를 환경 변수로 넘긴다
 * (루트 package.json 의 pages:build). root 는 지금 페이지에서 사이트 루트까지의 상대 경로다
 */
export const storybookUrl = (root: string) => {
  const url = import.meta.env.VITE_STORYBOOK_URL ?? 'http://localhost:6006/';
  return /^https?:/.test(url) ? url : `${root}${url}`;
};

/** 여러 문서를 한 페이지에 두면, 제목 주소 앞에 문서 이름을 붙여 겹치지 않게 한다 (예: a11y-포커스) */
export const prefixOf = (file: string) => {
  const page = PAGES.find(({ files }) => files.includes(file));
  return page && page.files.length > 1 ? (file.match(/([\w-]+)\.md$/)?.[1] ?? '') : '';
};

/** 서비스 개발자에게 필요 없는 작업용 내용을 화면에서만 뺀다. md 파일은 그대로 둔다 */
export function visible(md: string): string {
  return md
    .replace(/^---\n[\s\S]*?\n---\n/, '') // 머리 정보 (담당자 등)
    .replace(/^> 작업 순서.*\n(>\n)?/m, '')
    .replace(/^## 완료 기준 체크리스트\n[\s\S]*?(?=^## |$(?![\s\S]))/m, '');
}

/** GitHub과 같은 방법으로 제목 주소를 만든다. md 안의 링크가 GitHub과 사이트에서 모두 맞는다 */
export const slug = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

const withoutCode = (md: string) => md.replace(/^( *)```[\s\S]*?^\1```/gm, '');
export const plain = (text: string) =>
  text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');

export const headingsOf = (md: string) =>
  [...withoutCode(md).matchAll(/^(#{1,6}) (.+)$/gm)].map(([, marks = '', text = '']) => ({
    level: marks.length,
    text: plain(text),
    id: slug(plain(text)),
  }));

export const linksOf = (md: string) =>
  [...withoutCode(md).matchAll(/\]\(([^)\s]+)\)/g)].map(([, href = '']) => href);

/** md 안의 상대 링크가 가리키는 저장소 파일과 제목. 바깥 주소면 file 이 없다 */
export function resolveLink(from: string, href: string): { file?: string; hash?: string } {
  if (/^[a-z]+:/i.test(href)) return {};
  const [path = '', hash = ''] = href.split('#');
  const file = path
    ? decodeURIComponent(new URL(path, `https://x/${from}`).pathname.slice(1))
    : from;
  return { file, hash: decodeURIComponent(hash) };
}

/** 사이트에 있는 문서면 그 페이지로, 없으면 GitHub으로 */
export function hrefOf(from: string, href: string, root: string, repo: string): string {
  const { file, hash } = resolveLink(from, href);
  if (!file) return href;
  const page = PAGES.find(({ files }) => files.includes(file));
  if (!page) return `${repo}/blob/main/${file}${hash ? `#${hash}` : ''}`;
  const id = [prefixOf(file), hash].filter(Boolean).join('-');
  return `${root}${page.path}${id ? `#${id}` : ''}`;
}
