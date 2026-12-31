import { useEffect, useState } from 'react';
import { Button } from '@noah-eunsoo/react-ui';
import { REPO_URL, docsOf, frontmatter } from '../../storybook/.storybook/docs/source';
import { ComponentDemo } from './ComponentDemo';
import { Doc } from './Doc';
import { PAGES, headingsOf, prefixOf, storybookUrl, visible, type Page } from './site';
import styles from './docs.module.css';

const sources = import.meta.glob<string>(
  [
    '../../../docs/getting-started.md',
    '../../../docs/theming.md',
    '../../../docs/contributing.md',
    '../../../docs/guidelines/common.md',
    '../../../components/*/*.md',
  ],
  { query: '?raw', import: 'default', eager: true },
);
const sourceOf = (file: string) => {
  const md = sources[`../../../${file}`];
  if (!md) throw new Error(`문서를 찾을 수 없습니다: ${file}`);
  return visible(md);
};

const figmaOf = (name: string) => frontmatter(docsOf(name).usage ?? '').figma;
const libraryFigma = figmaOf('button')?.split('?')[0];

function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('ds-docs-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return (
    <Button
      variant="secondary"
      size="sm"
      label={dark ? '라이트로 보기' : '다크로 보기'}
      onClick={() => setDark(!dark)}
    />
  );
}

export function App({ page }: { page: Page }) {
  const root = page.path ? '../' : './';
  const docs = page.files.map((file) => ({ file, md: sourceOf(file), prefix: prefixOf(file) }));
  const toc = docs.flatMap(({ md, prefix }) =>
    headingsOf(md)
      .filter(({ level }) => (prefix ? level <= 2 : level === 2))
      .map(({ level, text, id }) => ({
        text: level === 1 ? (text.split(' — ')[1] ?? text) : text,
        id: prefix ? [prefix, level === 1 ? '' : id].filter(Boolean).join('-') : id,
        strong: Boolean(prefix) && level === 1,
      })),
  );

  // 내용은 React가 나중에 그리므로, 주소에 #제목 이 있으면 그린 뒤에 옮긴다
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <a className={styles.skip} href="#content">
        본문으로 건너뛰기
      </a>
      <header className={styles.header}>
        <a className={styles.brand} href={root}>
          design-source
        </a>
        <div className={styles.links}>
          <a href={storybookUrl(root)}>Storybook</a>
          {libraryFigma ? <a href={libraryFigma}>Figma</a> : null}
          <a href={REPO_URL}>GitHub</a>
          <ThemeToggle />
        </div>
      </header>
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="문서">
          {PAGES.map(({ id, title, path }) => (
            <a key={id} href={`${root}${path}`} aria-current={id === page.id ? 'page' : undefined}>
              {title}
            </a>
          ))}
        </nav>
        <main id="content" className={styles.content} tabIndex={-1}>
          {page.component ? (
            <>
              <h1>{page.title}</h1>
              <p>
                <a href={figmaOf(page.component)}>Figma에서 보기</a> ·{' '}
                <a
                  href={`${storybookUrl(root)}?path=/docs/components-${page.title.toLowerCase()}--docs`}
                >
                  Storybook에서 보기
                </a>
              </p>
              <ComponentDemo name={page.component} />
            </>
          ) : null}
          {docs.map(({ file, md }) => (
            <article key={file}>
              <Doc file={file} md={md} root={root} />
            </article>
          ))}
        </main>
        <nav className={styles.toc} aria-label="이 페이지의 목차">
          {toc.map(({ id, text, strong }) => (
            <a key={id} href={`#${id}`} className={strong ? styles.tocGroup : undefined}>
              {text}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
