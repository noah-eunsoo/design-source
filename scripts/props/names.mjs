// 속성 이름 검사와 전체 목록. 뜻은 schemas/props-names.json, 규칙은 docs/guidelines/props.md

/** components: [폴더 이름, props.json][]. 문제 목록을 돌려준다. 빈 배열이면 통과 */
export function validateNames(components, names) {
  const problems = [];
  const known = new Map(names.map((n) => [n.name, n]));
  if (known.size !== names.length) problems.push('props-names.json: 같은 이름이 두 번 있습니다');
  const used = usage(components);
  for (const [name, uses] of used) {
    const where = uses.map((u) => u.component).join(', ');
    const entry = known.get(name);
    if (!entry) {
      problems.push(
        `${name} (${where}): 처음 쓰는 이름입니다. 같은 뜻의 이름이 있는지 docs/guidelines/props.md에서 찾고, 없으면 schemas/props-names.json에 뜻을 적으세요`,
      );
      continue;
    }
    const types = [...new Set(uses.map((u) => u.type))];
    if (types.length > 1)
      problems.push(`${name} (${where}): 같은 이름인데 타입이 다릅니다 (${types.join(', ')})`);
    // label은 IconButton에서만 코드에 있다. 어디선가 양쪽에 있으면 이름은 맞춘 것이다
    if (!uses.some((u) => u.targets === 'both') && !entry.only)
      problems.push(`${name} (${where}): 한쪽에만 있는 이유(only)가 없습니다`);
  }
  for (const name of known.keys())
    if (!used.has(name)) problems.push(`props-names.json: ${name}을(를) 쓰는 컴포넌트가 없습니다`);
  return problems;
}

/** 이름 → 쓰는 곳 */
function usage(components) {
  const used = new Map();
  for (const [component, { props }] of components)
    for (const p of props) used.set(p.name, [...(used.get(p.name) ?? []), { component, ...p }]);
  return used;
}

const TARGET = { both: '둘 다', figma: 'Figma', code: '코드' };

/** 묶음마다 표 하나 */
export function nameTables(components, names, { reactName, pascal }) {
  const used = usage(components);
  return [...new Set(names.map((n) => n.group))]
    .map((group) => {
      const rows = names
        .filter((n) => n.group === group)
        .map((n) => {
          const uses = used.get(n.name);
          const react = reactName(uses[0]);
          const targets = [...new Set(uses.map((u) => u.targets))];
          const main = targets.includes('both') ? 'both' : targets[0];
          // 대상이 다른 컴포넌트는 괄호로 표시한다
          const list = uses.map(
            (u) => pascal(u.component) + (u.targets === main ? '' : `(${TARGET[u.targets]}만)`),
          );
          const name = react === n.name ? `\`${n.name}\`` : `\`${n.name}\`(React: \`${react}\`)`;
          return `| ${name} | ${n.meaning} | ${TARGET[main]} | ${list.join(' · ')} | ${[n.only, n.html].filter(Boolean).join('. ') || '—'} |`;
        });
      return `### ${group}\n\n| 속성 | 뜻 | 있는 곳 | 컴포넌트 | 참고 |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}`;
    })
    .join('\n\n');
}
