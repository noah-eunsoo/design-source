// 소유자 · 저장소 이름 바꾸기 규칙. 파일을 읽지 않는 순수 함수라 테스트로 확인할 수 있다 (rename.test.mjs)

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** "owner/repo" 또는 저장소 주소를 나눈다 */
export function parseRepo(text) {
  const m = /^(?:git\+)?(?:https:\/\/github\.com\/)?([A-Za-z0-9-]+)\/([\w.-]+?)(?:\.git)?$/.exec(
    text ?? '',
  );
  if (!m) throw new Error(`저장소는 <소유자>/<이름> 으로 적습니다: ${text}`);
  return { owner: m[1], repo: m[2] };
}

/** 문제가 있으면 이유를, 없으면 null 을 돌려준다 */
export function checkTarget(owner, target) {
  if (owner !== target.owner)
    return `GitHub Packages는 패키지 소유자와 저장소 소유자가 같아야 합니다: ${owner} ≠ ${target.owner}`;
  if (owner !== owner.toLowerCase())
    return `패키지 이름에는 소문자만 쓸 수 있습니다: ${owner} → ${owner.toLowerCase()}`;
  return null;
}

function pattern(from) {
  // 앞뒤가 이름의 일부면 다른 이름이다 (예: 소유자2, 저장소-pilot)
  const end = '(?![\\w-])';
  return new RegExp(
    `(?<![\\w-])(@?)${escape(from.owner)}(?:(/)${escape(from.repo)}${end})?${end}`,
    'g',
  );
}

/**
 * 글 안의 이름을 한 번에 바꾼다.
 * - @소유자/패키지 → 소유자만 바꾼다. 패키지 이름(react-button, design-source 등)은 그대로다.
 * - 소유자/저장소   → 저장소까지 바꾼다.
 * scopeOnly: 변경 이력(CHANGELOG)처럼 옛 저장소 링크를 남겨야 하는 파일
 */
export function renameText(text, from, to, { scopeOnly = false } = {}) {
  let count = 0;
  const result = text.replace(pattern(from), (match, at, slash) => {
    if (at) {
      count++;
      return `@${to.owner}${slash ? `/${from.repo}` : ''}`;
    }
    if (scopeOnly) return match;
    count++;
    return slash ? `${to.owner}/${to.repo}` : to.owner;
  });
  return { text: result, count };
}

export const isHistory = (file) => /(^|\/)CHANGELOG\.md$/.test(file);
