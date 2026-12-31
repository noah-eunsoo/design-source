// md 원본 하나를 화면에 그린다
import { isValidElement, type ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { REPO_URL } from '../../storybook/.storybook/docs/source';
import { hrefOf, prefixOf, slug } from './site';
import styles from './docs.module.css';

const textOf = (node: ReactNode): string => {
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
};

type Props = { file: string; md: string; root: string };

export function Doc({ file, md, root }: Props) {
  const prefix = prefixOf(file);
  // 여러 문서가 한 페이지에 있으면 제목을 한 단계 내려, 페이지 제목(h1)이 하나가 되게 한다
  const heading = (level: number) =>
    function Heading({ children }: { children?: ReactNode }) {
      const Tag = `h${prefix ? level + 1 : level}` as 'h1';
      const own = prefix && level === 1 ? '' : slug(textOf(children));
      return <Tag id={[prefix, own].filter(Boolean).join('-')}>{children}</Tag>;
    };
  const components: Components = {
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    a: ({ href = '', children }) => <a href={hrefOf(file, href, root, REPO_URL)}>{children}</a>,
    // 좁은 화면에서는 표와 코드만 가로로 움직인다. 키보드로도 움직일 수 있게 포커스를 받는다
    table: ({ children }) => (
      <div className={styles.scroll} role="group" aria-label="표" tabIndex={0}>
        <table>{children}</table>
      </div>
    ),
    // md 표의 빈 제목 칸은 제목이 아니라 빈칸으로 둔다. 스크린리더가 이름 없는 제목으로 읽지 않게 한다
    th: ({ children }) => (textOf(children) ? <th>{children}</th> : <td />),
    pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
  };
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
      {md}
    </Markdown>
  );
}
