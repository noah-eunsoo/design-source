// 모든 컴포넌트가 함께 쓰는 문서 페이지 (preview.ts 의 docs.page)
//
// 컴포넌트 스토리 파일에서 이것만 지정하면 된다:
//   tags: ['autodocs'], parameters: { dsComponent: '<name>' }
//   첫 번째 스토리 = Playground (Controls 대상)
//   표로 펼칠 수 없는 컴포넌트는 parameters.dsExamples 에 대신 보여 줄 예시 목록을 적는다 (code.ts 의 DocsExample)
// 나머지(설치 명령, Figma 링크, 상태, md 문서, 전체 예시)는 components/<name>/ 의 파일에서 읽는다.
import type { ComponentType } from 'react';
import { Controls, Markdown, Primary, useOf } from '@storybook/addon-docs/blocks';
import { exampleCode, pascal, type DocsExample } from './code';
import { AllExamples } from './AllExamples';
import { Code } from './DocsContainer';
import {
  DOC_KINDS,
  DOC_TITLES,
  docsOf,
  frontmatter,
  INSTALL_COMMAND,
  UI_PACKAGE,
  githubBlob,
  githubTree,
  prepareMarkdown,
  propsOf,
  purposeOf,
  slug,
} from './source';
import styles from './docs.module.css';

const STATUS_LABEL: Record<string, string> = {
  draft: '초안',
  review: '검토 중',
  stable: '안정',
  deprecated: '사용 중단',
};

export function ComponentDocsPage() {
  const { csfFile, preparedMeta } = useOf('meta');
  const name = preparedMeta.parameters.dsComponent as string | undefined;
  if (!name) {
    return (
      <p>
        이 스토리 파일에 <code>parameters.dsComponent</code>가 없습니다. 문서 페이지 템플릿은
        docs/templates/component.stories.tsx를 참고하세요.
      </p>
    );
  }

  const docs = docsOf(name);
  const spec = propsOf(name);
  const meta = frontmatter(docs.spec ?? docs.usage ?? '');
  const figma = DOC_KINDS.map((k) => frontmatter(docs[k] ?? '').figma).find(Boolean);
  const status = meta.status ?? 'draft';
  const purpose = purposeOf(docs.spec);
  // 첫 번째 스토리(Playground)가 Controls · 코드 예시의 대상
  const playground = Object.values(csfFile.stories)[0]?.moduleExport;
  const component = preparedMeta.component as ComponentType<Record<string, unknown>> | undefined;
  const examples = preparedMeta.parameters.dsExamples as DocsExample[] | undefined;

  return (
    <div className={styles.page}>
      {/* ── 머리말 ─────────────────────────────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{pascal(name)}</h1>
          <span className={`${styles.badge} ${styles[`status_${status}`] ?? ''}`}>
            {STATUS_LABEL[status] ?? status}
          </span>
        </div>
        {purpose ? <Markdown>{purpose}</Markdown> : null}
        <div className={styles.links}>
          {figma ? (
            <a href={figma} target="_blank" rel="noreferrer">
              Figma 열기
            </a>
          ) : (
            <span className={styles.placeholder}>Figma 링크 준비 중 (md frontmatter의 figma)</span>
          )}
          <a href={githubTree(name)} target="_blank" rel="noreferrer">
            GitHub 명세 (components/{name})
          </a>
        </div>
        <h2 id="install">설치</h2>
        <Code code={INSTALL_COMMAND} language="bash" />
        <p className={styles.note}>
          버전 {UI_PACKAGE.version} (모든 컴포넌트가 같은 버전) · 함께 설치됨:{' '}
          {Object.keys(UI_PACKAGE.dependencies).join(', ')} · React{' '}
          {UI_PACKAGE.peerDependencies.react}
        </p>
        <p className={styles.note}>
          패키지를 그대로 쓰거나 감싸서 해결되지 않을 때만{' '}
          <a href={githubBlob('docs/copy-install.md')} target="_blank" rel="noreferrer">
            개별 설치 안내
          </a>
          를 보세요.
        </p>
      </header>

      {/* ── Playground: Controls를 바꾸면 코드도 바뀐다 ───────────────── */}
      <h2 id="playground">Playground</h2>
      <Primary />
      <Controls of={playground} />
      <Code of={playground} />

      {/* ── 전체 예시 ─────────────────────────────────────────────── */}
      <h2 id="all-examples">전체 예시</h2>
      {examples ? (
        <div className={styles.examples}>
          {examples.map((example) => (
            <section key={example.title}>
              <h3 id={slug('examples', example.title)}>{example.title}</h3>
              {example.render()}
              <Code code={exampleCode(example, preparedMeta.parameters) ?? ''} language="tsx" />
            </section>
          ))}
        </div>
      ) : component && spec ? (
        <AllExamples
          name={name}
          component={component}
          props={spec.props}
          baseArgs={(csfFile.meta.args ?? {}) as Record<string, unknown>}
          stateArgs={
            preparedMeta.parameters.dsStateArgs as
              Record<string, Record<string, unknown>> | undefined
          }
        />
      ) : (
        <p className={styles.placeholder}>props.json 또는 meta.component가 없습니다.</p>
      )}

      {/* ── md 문서 (components/<name>/*.md 를 그대로) ───────────────── */}
      {DOC_KINDS.map((kind) =>
        docs[kind] ? (
          <section key={kind} id={kind} className={styles.mdSection} data-doc={kind}>
            <p className={styles.mdSource}>
              {DOC_TITLES[kind]} · components/{name}/{kind}.md
            </p>
            <Markdown options={{ slugify: (text) => slug(kind, text) }}>
              {prepareMarkdown(docs[kind], name)}
            </Markdown>
          </section>
        ) : null,
      )}
    </div>
  );
}
