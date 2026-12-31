// 브랜드 색을 고르면 사이트 전체의 색이 바뀐다. 색은 brands.css 에 있고, <html data-brand> 로 고른다
import { useEffect, useState } from 'react';
import { Pin, Plus } from 'lucide-react';
import { Button, Checkbox, IconButton, Input, Label, Radio, Select } from '@noah-eunsoo/react-ui';
import brandsCss from './brands.css?raw';
import { CopyButton } from './CopyButton';
import styles from './docs.module.css';

const BRANDS = [
  ['sky', '하늘'],
  ['emerald', '에메랄드'],
  ['violet', '보라'],
  ['pink', '분홍'],
] as const;

/** brands.css 에서 서비스가 복사해 쓸 부분(--ds-*)만 꺼낸다 */
function themeCssOf(brand: string): string {
  if (brand === 'sky')
    return '/* 하늘색은 기본값입니다.\n   다른 색을 고르면\n   바꿀 변수가 여기 나옵니다. */';
  const block = (selector: string) => {
    const start = brandsCss.indexOf(`${selector} {`);
    if (start < 0) throw new Error(`brands.css 에 ${selector} 가 없습니다`);
    return brandsCss
      .slice(start, brandsCss.indexOf('}', start))
      .split('\n')
      .filter((line) => line.trim().startsWith('--ds-'))
      .join('\n');
  };
  const root = `:root[data-brand='${brand}']`;
  return `:root {\n${block(root)}\n}\n[data-theme='dark'] {\n${block(`${root}[data-theme='dark']`)}\n}`;
}

export function ThemePlayground() {
  const [brand, setBrand] = useState(document.documentElement.dataset.brand ?? 'sky');
  useEffect(() => {
    if (brand === 'sky') delete document.documentElement.dataset.brand;
    else document.documentElement.dataset.brand = brand;
    localStorage.setItem('ds-docs-brand', brand);
  }, [brand]);
  const code = themeCssOf(brand);
  return (
    <div className={styles.playground}>
      <div className={styles.brandPanel}>
        <fieldset className={styles.swatches}>
          <legend>브랜드 색</legend>
          {BRANDS.map(([id, name]) => (
            <label key={id}>
              <input
                type="radio"
                name="brand"
                value={id}
                checked={brand === id}
                onChange={() => setBrand(id)}
                className={styles[id]}
              />
              {name}
            </label>
          ))}
        </fieldset>
        <div className={styles.codeHead}>
          theme.css
          <CopyButton text={code} label="theme.css 내용 복사" />
        </div>
        <pre tabIndex={0}>{code}</pre>
      </div>
      <div className={styles.samples}>
        <div className={styles.field}>
          <Label htmlFor="play-mail" label="이메일" required />
          <Input id="play-mail" type="email" placeholder="name@example.com" fullWidth />
        </div>
        <div className={styles.field}>
          <Label htmlFor="play-sort" label="정렬" />
          <Select id="play-sort" fullWidth>
            <option>최신순</option>
            <option>이름순</option>
          </Select>
        </div>
        <div className={styles.samplesRow}>
          <Checkbox label="메일" defaultChecked />
          <Checkbox label="문자" />
        </div>
        <div className={styles.samplesRow} role="group" aria-label="보기">
          <Radio label="목록" name="play-view" defaultChecked />
          <Radio label="카드" name="play-view" />
        </div>
        <div className={styles.samplesRow}>
          <Button label="저장" />
          <Button label="취소" variant="secondary" />
          <Button label="더 보기" variant="ghost" />
        </div>
        <div className={styles.samplesRow}>
          <IconButton label="추가" icon={<Plus />} />
          <IconButton label="고정" variant="secondary" icon={<Pin />} />
        </div>
      </div>
    </div>
  );
}
