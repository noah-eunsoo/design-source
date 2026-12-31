// 컴포넌트 문서(md)에서 Figma에 쓸 데이터를 읽는다. 찾는 내용이 없으면 실패한다.
import { readFileSync } from 'node:fs';

const cache = new Map();
export const read = (file) => {
  if (!cache.has(file)) cache.set(file, readFileSync(file, 'utf8'));
  return cache.get(file);
};

/** 마크다운 표시를 지우고 글자만 남긴다 */
export const plain = (text) => text.replace(/\*\*|`/g, '').trim();

/** 제목 아래의 첫 번째 표를 칸의 배열로 읽는다 (제목 행 포함) */
export function table(file, heading) {
  const lines = read(file).split('\n');
  const start = lines.findIndex((l) => /^#+ /.test(l) && plain(l.replace(/^#+ /, '')) === heading);
  if (start < 0) throw new Error(`${file}: 제목 "${heading}"이 없습니다`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#+ /.test(l));
  const rows = (end < 0 ? rest : rest.slice(0, end)).filter((l) => l.startsWith('|'));
  if (rows.length < 3) throw new Error(`${file} "${heading}": 표가 없습니다`);
  return rows
    .filter((_, i) => i !== 1)
    .map((r) =>
      r
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim()),
    );
}

/** 문서의 코드 블록을 순서대로 읽는다: [언어, 내용, 바로 위의 제목] */
export function codeBlocks(file) {
  const found = [];
  let heading = '';
  for (const m of read(file).matchAll(/^```(\w+)\n([\s\S]*?)\n```$|^#+ (.*)$/gm)) {
    if (m[3]) heading = plain(m[3]);
    else found.push([m[1], m[2], heading]);
  }
  if (!found.length) throw new Error(`${file}: 코드 예시가 없습니다`);
  return found;
}

/**
 * md 원문을 Figma Specs에 넣을 모양으로 바꾼다. 글자는 바꾸지 않는다.
 * - 맨 위 정보(frontmatter)는 Specs가 제목으로 잘못 읽어서 코드 블록으로 감싼다
 * - 표의 정렬용 빈칸만 줄인다
 */
export const toSpec = (file) =>
  read(file)
    .replace(/^---\n([\s\S]*?)\n---\n/, '```yaml\n$1\n```\n')
    .split('\n')
    .map((l) => (l.startsWith('|') ? l.replace(/ {2,}/g, ' ').replace(/-{4,}/g, '---') : l))
    .join('\n');

/** 비교용: Specs가 다르게 적지만 뜻이 같은 것(빈 줄, 표의 빈칸, 이스케이프 기호 \)만 맞춘다. runtime.mjs에서도 같은 함수를 쓴다 */
export const normalize = (md) =>
  md
    .replace(/\\([<>~*_`|#[\]])/g, '$1')
    .split('\n')
    .map((l) =>
      l.startsWith('|') ? l.replace(/\s*\|\s*/g, '|').replace(/-{3,}/g, '---') : l.trimEnd(),
    )
    .filter((l) => l !== '')
    .join('\n');
