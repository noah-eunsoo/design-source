// 토큰 값은 packages/tokens/dist/tokens.json(npm run tokens), 설명은 tokens/semantic/ 의 원본에서 읽는다
import tokenList from '@noah-eunsoo/tokens/tokens.json';
import borderWidth from '../../../../tokens/semantic/border-width.json';
import color from '../../../../tokens/semantic/color.light.json';
import radius from '../../../../tokens/semantic/radius.json';
import size from '../../../../tokens/semantic/size.json';
import spacing from '../../../../tokens/semantic/spacing.json';

export type Theme = 'light' | 'dark';
export type Token = {
  path: string;
  cssVar: string;
  type: string;
  value: string | number;
  ref?: string;
  /** 다크에서 값이 정해진 토큰만 */
  dark?: { value: string; ref?: string };
};
/** 서비스 테마가 덮어쓴 값. CSS 변수 이름 → 값 */
export type Overrides = Record<Theme, Record<string, string>>;

export const tokens = tokenList as Token[];
const byPath = new Map(tokens.map((t) => [t.path, t]));
export const get = (path: string): Token => {
  const token = byPath.get(path);
  if (!token) throw new Error(`토큰 없음: ${path}`);
  return token;
};
const group = (prefix: string) => tokens.filter((t) => t.path.startsWith(`${prefix}.`));
// 의미 토큰은 모두 원색을 참조한다(ref 있음). 원색은 값만 가진다
export const primitives = (prefix: string) => group(prefix).filter((t) => !t.ref);
export const semantics = (prefix: string) => group(prefix).filter((t) => t.ref);

/** 참조하는 원색의 이름. 테마가 덮어쓴 값이면 참조가 없다 */
export const refOf = (token: Token, theme: Theme, overrides?: Overrides) =>
  isOverridden(token, overrides)
    ? ''
    : ((theme === 'dark' ? token.dark?.ref : undefined) ?? token.ref ?? '').replace(/[{}]/g, '');

const isOverridden = ({ cssVar }: Token, overrides?: Overrides) =>
  Boolean(overrides && (overrides.light[cssVar] ?? overrides.dark[cssVar]));

/** 그 모드에서 실제로 쓰이는 값. 테마가 라이트에서 덮어쓴 값은 다크에도 적용된다 */
export const valueIn = (token: Token, theme: Theme, overrides?: Overrides) => {
  const own = overrides?.[theme][token.cssVar] ?? overrides?.light[token.cssVar];
  return own ?? String((theme === 'dark' ? token.dark?.value : undefined) ?? token.value);
};

type Node = { $description?: string; [key: string]: unknown };
const SOURCES: Node[] = [borderWidth, color, radius, size, spacing];
/** 토큰 원본에 적힌 설명. 없으면 빈 문자열 */
export function descriptionOf(path: string): string {
  for (const source of SOURCES) {
    let node: Node | undefined = source;
    for (const key of path.split('.')) node = node?.[key] as Node | undefined;
    if (node?.$description) return node.$description;
  }
  return '';
}
