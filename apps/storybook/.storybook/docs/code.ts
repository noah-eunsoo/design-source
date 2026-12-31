// 코드 예시 만들기: props.json 의 기본값과 같은 prop은 빼고, import 줄을 붙인다.
import { isValidElement, type ComponentType } from 'react';
import { UI_PACKAGE, type PropSpec } from './source';

export const pascal = (s: string) =>
  s.replace(/(^|[-_])(\w)/g, (_, __, c: string) => c.toUpperCase());

export const importLine = (name: string) => `import { ${pascal(name)} } from '${UI_PACKAGE.name}';`;

/** 코드에 쓴 아이콘의 import 줄까지 붙인다: icon={<Plus />} → lucide-react 의 Plus */
export const importsFor = (name: string, code: string) => {
  const icons = [...new Set([...code.matchAll(/=\{<([A-Z]\w*)/g)].map((m) => m[1]))];
  return [
    ...(icons.length ? [`import { ${icons.join(', ')} } from 'lucide-react';`] : []),
    importLine(name),
  ].join('\n');
};

/** 기본값과 같은 prop 속성(문자열 · 불리언)을 JSX 코드에서 지운다 */
export function stripDefaults(code: string, props: PropSpec[]): string {
  let out = code;
  for (const p of props) {
    if (p.default == null || p.required) continue;
    if (typeof p.default === 'string')
      out = out.replace(new RegExp(`\\s+${p.name}="${p.default}"`, 'g'), '');
    if (p.default === false) out = out.replace(new RegExp(`\\s+${p.name}={false}`, 'g'), '');
  }
  return out;
}

/** Storybook dynamic source 변환: import 줄 + 기본값 제거 */
export function withImport(code: string, name: string, props: PropSpec[]): string {
  // Storybook 이 변환을 두 번 부르는 경우가 있어, 이미 붙인 import 줄은 다시 붙이지 않는다
  const body = code.replace(/^(import .*\n+)+/, '');
  return `${importsFor(name, body)}\n\n${stripDefaults(body, props)}`;
}

/** prop 객체 → JSX 한 줄 (전체 예시 표의 칸마다) */
export function jsxOf(name: string, args: Record<string, unknown>, props: PropSpec[]): string {
  const attrs: string[] = [];
  const known = new Map(props.map((p) => [p.name, p]));
  for (const [key, value] of Object.entries(args)) {
    const spec = known.get(key);
    if (value === undefined || typeof value === 'function') continue;
    if (spec && !spec.required && spec.default === value) continue;
    if (isValidElement(value)) {
      const { displayName, name: own } = value.type as ComponentType;
      attrs.push(`${key}={<${displayName ?? own} />}`);
    } else if (value === true) attrs.push(key);
    else if (typeof value === 'string') attrs.push(`${key}="${value}"`);
    else if (typeof value === 'number' || typeof value === 'boolean')
      attrs.push(`${key}={${String(value)}}`);
  }
  return `<${pascal(name)}${attrs.length ? ` ${attrs.join(' ')}` : ''} />`;
}
