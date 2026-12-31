// 고를 수 있는 브랜드 색의 이름과, brands.css 에서 읽은 값
import type { Overrides } from '../../storybook/src/foundations/tokens';
import brandsCss from './brands.css?raw';

export const BRANDS = [
  ['sky', '하늘'],
  ['emerald', '에메랄드'],
  ['violet', '보라'],
  ['pink', '분홍'],
] as const;

export const currentBrand = () => document.documentElement.dataset.brand ?? 'sky';

/** brands.css 에서 서비스가 복사해 쓸 부분(--ds-*)만 꺼낸다. 하늘색은 기본값이라 없다 */
export function brandLines(brand: string): Record<'light' | 'dark', string[]> | undefined {
  if (brand === 'sky') return undefined;
  const block = (selector: string) => {
    const start = brandsCss.indexOf(`${selector} {`);
    if (start < 0) throw new Error(`brands.css 에 ${selector} 가 없습니다`);
    return brandsCss
      .slice(start, brandsCss.indexOf('}', start))
      .split('\n')
      .filter((line) => line.trim().startsWith('--ds-'));
  };
  const root = `:root[data-brand='${brand}']`;
  return { light: block(root), dark: block(`${root}[data-theme='dark']`) };
}

export function brandOverrides(brand: string): Overrides | undefined {
  const lines = brandLines(brand);
  if (!lines) return undefined;
  const values = (list: string[]) =>
    Object.fromEntries(
      list.map((line) => {
        const [name = '', value = ''] = line.replace(';', '').split(':');
        return [name.trim(), value.trim()];
      }),
    );
  return { light: values(lines.light), dark: values(lines.dark) };
}
