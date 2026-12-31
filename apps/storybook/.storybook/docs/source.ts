// 문서 페이지가 쓰는 원본 데이터: components/<name>/ 의 md · props.json, 패키지의 package.json
// Storybook용으로 따로 쓰지 않고 저장소의 파일을 그대로 읽는다 (단일 원본).
import { repository } from '../../../../package.json';

export type PropSpec = {
  name: string;
  type: 'enum' | 'boolean' | 'string' | 'slot' | 'event';
  values?: string[];
  default?: unknown;
  targets: 'figma' | 'code' | 'both';
  required?: boolean;
  description?: string;
};
export type PropsJson = { component: string; props: PropSpec[] };

export const DOC_KINDS = ['usage', 'design', 'a11y', 'spec'] as const;
export type DocKind = (typeof DOC_KINDS)[number];
export const DOC_TITLES: Record<DocKind, string> = {
  usage: '사용법',
  design: '디자인',
  a11y: '접근성',
  spec: '명세',
};

const mdFiles = import.meta.glob<string>('../../../../components/*/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const propsFiles = import.meta.glob<PropsJson>('../../../../components/*/*.props.json', {
  import: 'default',
  eager: true,
});

const fileOf = (path: string) => path.split('/components/')[1] ?? '';

export function docsOf(name: string): Partial<Record<DocKind, string>> {
  const out: Partial<Record<DocKind, string>> = {};
  for (const [path, text] of Object.entries(mdFiles)) {
    const [dir, file] = fileOf(path).split('/');
    const kind = file?.replace(/\.md$/, '') as DocKind;
    if (dir === name && DOC_KINDS.includes(kind)) out[kind] = text;
  }
  return out;
}

export function propsOf(name: string): PropsJson | undefined {
  return Object.entries(propsFiles).find(
    ([path]) => fileOf(path) === `${name}/${name}.props.json`,
  )?.[1];
}

/** 저장소 주소의 기준은 루트 package.json 이다 (docs/moving.md) */
export const REPO_URL = repository.url.replace(/^git\+|\.git$/g, '');

type Manifest = {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};
const manifests = import.meta.glob<Manifest>('../../../../components/*/react/package.json', {
  import: 'default',
  eager: true,
});

/** 컴포넌트의 npm 패키지 (components/<name>/react/package.json) */
export function packageOf(name: string): Manifest | undefined {
  return Object.entries(manifests).find(
    ([path]) => fileOf(path) === `${name}/react/package.json`,
  )?.[1];
}
/** 서비스가 직접 설치해야 하는 우리 패키지(토큰)까지 한 줄로 */
export const installCommand = (pkg: Manifest) =>
  `npm install ${[pkg.name, ...Object.keys(pkg.peerDependencies ?? {}).filter((d) => d.startsWith('@noah-eunsoo/'))].join(' ')}`;
export const githubTree = (name: string) => `${REPO_URL}/tree/main/components/${name}`;
export const githubBlob = (path: string) => `${REPO_URL}/blob/main/${path}`;

/** md 머리 정보(frontmatter) 읽기 */
export function frontmatter(md: string): Record<string, string> {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m?.[1]) return {};
  const out: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([\w-]+):\s*(.*?)\s*(#.*)?$/);
    if (kv?.[1]) out[kv[1]] = (kv[2] ?? '').replace(/^['"]|['"]$/g, '');
  }
  return out;
}

/**
 * md 원문을 문서 페이지용으로 바꾼다 (파일은 고치지 않는다).
 * - frontmatter 제거 (머리말에서 따로 씀)
 * - 제목 한 단계 내림: # → ##  (페이지 목차가 ## · ### 를 읽는다)
 * - 상대 링크 → GitHub 주소 (Storybook 안에서는 저장소 파일을 열 수 없으므로)
 */
export function prepareMarkdown(md: string, name: string): string {
  const body = md.replace(/^---\n[\s\S]*?\n---\n/, '');
  let inFence = false;
  return body
    .split('\n')
    .map((line) => {
      if (/^```/.test(line)) inFence = !inFence;
      if (inFence) return line;
      const demoted = line.replace(/^(#{1,5}) /, '#$1 ');
      return demoted.replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, href: string) => {
        const [path, hash] = href.split('#');
        const resolved = decodeURI(
          new URL(path ?? '', `https://x/components/${name}/`).pathname.slice(1),
        );
        // 같은 컴포넌트의 다른 문서(usage · design · a11y · spec)는 이 페이지 안의 위치로
        const sibling = resolved.match(new RegExp(`^components/${name}/(\\w+)\\.md$`))?.[1];
        if (sibling && (DOC_KINDS as readonly string[]).includes(sibling))
          return `](#${hash ? slug(sibling, decodeURI(hash)) : sibling})`;
        return `](${githubBlob(resolved)}${hash ? `#${hash}` : ''})`;
      });
    })
    .join('\n');
}

/** 목차 링크용 제목 id. 한글을 남기고, 문서 종류를 붙여 문서끼리 겹치지 않게 한다 (예: a11y-체크리스트) */
export const slug = (kind: string, text: string) =>
  `${kind}-${text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')}`;

/** spec.md 의 "## 목적" 첫 문단 */
export function purposeOf(spec: string | undefined): string | undefined {
  const m = spec?.match(/## 목적\s*\n+([\s\S]*?)(\n## |\n<!--|$)/);
  return m?.[1]?.trim();
}
