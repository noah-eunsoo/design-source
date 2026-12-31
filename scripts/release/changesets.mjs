// 변경 기록이 필요한지 판단하는 규칙. 파일을 읽지 않는 순수 함수다 (changeset-check.test.mjs)
//
// Changesets의 기본 검사(changeset status)는 패키지 폴더 안의 변경만 본다. 우리 패키지에는 폴더 밖의 원본
// (components/<이름>/의 문서, tokens/, 테마 템플릿)도 들어가므로 원본의 위치까지 보고 판단한다.

const TOKEN_SOURCES = /^(packages\/tokens|tokens|registry\/(tokens|fonts|theme))\//;
const NOT_SHIPPED = /(^|\/)(CHANGELOG\.md|stories\/.*|check\.mjs)$/;

/** 바뀐 파일 → 내용이 바뀌는 패키지. packages: [{ name(패키지 이름), dir }] */
export function affectedPackages(files, packages) {
  const affected = new Map();
  const add = (pkg, file) => {
    if (!affected.has(pkg.name)) affected.set(pkg.name, []);
    affected.get(pkg.name).push(file);
  };
  for (const file of files) {
    if (NOT_SHIPPED.test(file)) continue;
    for (const pkg of packages) {
      const component = /^components\/[^/]+(?=\/)/.exec(pkg.dir)?.[0];
      const inside = file.startsWith(`${pkg.dir}/`);
      // 컴포넌트 폴더 바로 아래의 원본 문서와 props.json 은 그 컴포넌트의 모든 패키지에 들어간다
      const source =
        component &&
        file.startsWith(`${component}/`) &&
        !file.slice(component.length + 1).includes('/');
      const tokens = pkg.dir === 'packages/tokens' && TOKEN_SOURCES.test(file);
      const build = component && file === 'scripts/packages/component-build.mjs';
      if (inside || source || tokens || build) add(pkg, file);
    }
  }
  return affected;
}

/** 변경 기록의 머리 부분을 읽는다: { '패키지 이름': 'major' | 'minor' | 'patch' } */
export function parseChangeset(text) {
  const head = /^---\n([\s\S]*?)---/.exec(text)?.[1] ?? '';
  return Object.fromEntries(
    [...head.matchAll(/^['"]?([^'":\n]+)['"]?:\s*(major|minor|patch)\s*$/gm)].map((m) => [
      m[1],
      m[2],
    ]),
  );
}

/**
 * 문제 목록을 돌려준다.
 * added: 이 변경에서 새로 쓴 변경 기록의 내용들
 * released: 이 변경에서 버전을 올린 패키지 (Actions가 만든 버전 PR)
 * removedTokens: 없어진 CSS 변수 이름
 */
export function checkChangesets({ files, packages, added, released = [], removedTokens = [] }) {
  const bumps = added.map(parseChangeset);
  // 내용이 없는 변경 기록(npx changeset --empty)은 "배포할 변경이 아님"을 뜻한다
  const declaredEmpty = bumps.some((bump) => Object.keys(bump).length === 0);
  const problems = [];
  const names = new Set(packages.map(({ name }) => name));
  for (const name of bumps.flatMap(Object.keys))
    if (!names.has(name)) problems.push(`변경 기록에 없는 패키지가 있습니다: ${name}`);

  for (const [name, changed] of affectedPackages(files, packages)) {
    if (released.includes(name) || declaredEmpty || bumps.some((bump) => name in bump)) continue;
    problems.push(`${name} 의 변경 기록이 없습니다 (바뀐 파일: ${changed.slice(0, 3).join(', ')})`);
  }
  const tokens = packages.find(({ dir }) => dir === 'packages/tokens')?.name;
  if (removedTokens.length && !bumps.some((bump) => bump[tokens] === 'major'))
    problems.push(
      `토큰 이름을 지우거나 바꾸면 ${tokens} 을(를) major로 올려야 합니다: ${removedTokens.join(', ')}`,
    );
  return problems;
}

export const tokenNames = (css) =>
  new Set([...css.matchAll(/^\s*(--ds-[\w-]+):/gm)].map((m) => m[1]));
