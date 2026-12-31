import { useEffect, useState } from 'react';
import { Code, PanelsTopLeft, PenTool } from 'lucide-react';
import {
  DOC_TITLES,
  UI_PACKAGE,
  docsOf,
  frontmatter,
  githubTree,
  purposeOf,
  type DocKind,
} from '../../storybook/.storybook/docs/source';
import { FoundationPage } from '../../storybook/src/foundations/Foundations';
import { FOUNDATIONS } from '../../storybook/src/foundations/pages';
import { BRANDS, brandOverrides, currentBrand } from './brands';
import { ComponentDemo } from './ComponentDemo';
import { ComponentList } from './ComponentList';
import { Doc } from './Doc';
import { Features } from './Features';
import { Header } from './Header';
import { Home } from './Home';
import { Logo } from './Logo';
import { SideNav } from './SideNav';
import { headingsOf, plain, prefixOf, slug, storybookUrl, visible, type Page } from './site';
import styles from './docs.module.css';

const sources = import.meta.glob<string>(
  [
    '../../../docs/getting-started.md',
    '../../../docs/copy-install.md',
    '../../../docs/theming.md',
    '../../../docs/contributing.md',
    '../../../docs/guidelines/*.md',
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

const readHash = () => decodeURIComponent(location.hash.slice(1));
/** 주소의 #제목. 내용은 React가 나중에 그리므로, 그린 뒤에 그 제목으로 옮긴다 */
function useHash(): string {
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const update = () => setHash(readHash());
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, [hash]);
  return hash;
}

/** 컴포넌트 페이지의 맨 위: 이름, 하는 일, 불러오기, 링크, 실제 컴포넌트 */
function ComponentIntro({ page, name, root }: { page: Page; name: string; root: string }) {
  return (
    <>
      <h1>{page.title}</h1>
      <p className={styles.lead}>{plain(purposeOf(docsOf(name).spec)?.split('\n')[0] ?? '')}</p>
      <dl className={styles.meta}>
        <dt>불러오기</dt>
        <dd>
          <code>{`import { ${page.title} } from '${UI_PACKAGE.name}';`}</code>
        </dd>
        <dt>보기</dt>
        <dd>
          <a href={figmaOf(name)}>
            <PenTool aria-hidden="true" />
            Figma
          </a>
          <a href={`${storybookUrl(root)}?path=/docs/components-${page.title.toLowerCase()}--docs`}>
            <PanelsTopLeft aria-hidden="true" />
            Storybook
          </a>
          <a href={githubTree(name)}>
            <Code aria-hidden="true" />
            GitHub
          </a>
        </dd>
      </dl>
      <ComponentDemo name={name} />
    </>
  );
}

/** 첫 화면에서 다른 색을 골랐으면, 보이는 값이 기본값이 아니라고 알린다 */
function ColorNote({ root }: { root: string }) {
  const name = BRANDS.find(([id]) => id === currentBrand() && id !== 'sky')?.[1];
  return (
    <p>
      {name ? `지금은 첫 화면에서 고른 ${name} 색이 적용된 값입니다. ` : null}
      서비스의 색으로 바꾸는 방법은 <a href={`${root}theme/`}>테마</a>에 있습니다.
    </p>
  );
}

/** 토큰으로 만들지 않은 규칙은 값 대신 문서로 안내한다 */
function ShapeNote({ root }: { root: string }) {
  const rules = `${root}common/`;
  return (
    <p>
      <a href={`${rules}#그림자`}>그림자</a>, <a href={`${rules}#쌓임-순서`}>쌓임 순서(z-index)</a>,{' '}
      <a href={`${rules}#모션`}>모션</a>은 토큰 없이 공통 규칙으로 정합니다.
    </p>
  );
}

export function App({ page }: { page: Page }) {
  const root = page.path ? '../' : './';
  const hash = useHash();
  const files = page.section === 'home' ? [] : page.files;
  const docs = files.map((file) => ({ file, md: sourceOf(file), prefix: prefixOf(file) }));
  // 문서가 여러 개면 탭으로 하나씩 보여준다. 탭은 주소(#usage-…)로 고르므로 링크로 바로 열 수 있다
  const doc = docs.find(({ prefix }) => prefix && hash.split('-')[0] === prefix) ?? docs[0];
  const toc = doc
    ? headingsOf(doc.md)
        .filter(({ level }) => level === 2)
        .map(({ text, id }) => ({ text, id: [doc.prefix, id].filter(Boolean).join('-') }))
    : (FOUNDATIONS.find(({ id }) => id === page.foundation)?.sections ?? []).map((text) => ({
        text,
        id: slug(text),
      }));

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#content">
        본문으로 건너뛰기
      </a>
      <Header page={page} root={root} figma={libraryFigma} />
      {page.id === 'features' ? (
        <Features />
      ) : page.section === 'home' ? (
        <Home root={root} />
      ) : (
        <div className={styles.layout}>
          <div className={styles.side}>
            <SideNav page={page} root={root} />
          </div>
          <main id="content" className={styles.content} tabIndex={-1}>
            {page.component ? (
              <>
                <ComponentIntro page={page} name={page.component} root={root} />
                <nav className={styles.tabs} aria-label={`${page.title} 문서`}>
                  {docs.map(({ prefix }) => (
                    <a
                      key={prefix}
                      href={`#${prefix}`}
                      aria-current={prefix === doc?.prefix ? 'true' : undefined}
                    >
                      {DOC_TITLES[prefix as DocKind]}
                    </a>
                  ))}
                </nav>
              </>
            ) : null}
            {page.foundation ? (
              <FoundationPage
                id={page.foundation}
                slug={slug}
                overrides={brandOverrides(currentBrand())}
              >
                {page.foundation === 'colors' ? <ColorNote root={root} /> : null}
                {page.foundation === 'shape' ? <ShapeNote root={root} /> : null}
              </FoundationPage>
            ) : null}
            {page.id === 'components' ? (
              <>
                <h1>{page.title}</h1>
                <ComponentList root={root} level={2} />
              </>
            ) : null}
            {doc ? (
              <article key={doc.file}>
                <Doc file={doc.file} md={doc.md} root={root} />
              </article>
            ) : null}
          </main>
          {toc.length ? (
            <nav className={styles.toc} aria-label="이 페이지의 목차">
              {toc.map(({ id, text }) => (
                <a key={id} href={`#${id}`}>
                  {text}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      )}
      <footer className={styles.footer}>
        <Logo size={20} />
        Design Source
        <span>
          {UI_PACKAGE.name} {UI_PACKAGE.version}
        </span>
      </footer>
    </div>
  );
}
