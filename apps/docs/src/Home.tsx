import { ArrowRight, BookOpen, Layers, Palette } from 'lucide-react';
import { INSTALL_COMMAND } from '../../storybook/.storybook/docs/source';
import { ComponentList } from './ComponentList';
import { CopyButton } from './CopyButton';
import { Logo } from './Logo';
import { ThemePlayground } from './ThemePlayground';
import { PAGES } from './site';
import styles from './docs.module.css';

const FEATURES = [
  [
    Layers,
    '하나의 원본',
    '타입과 CSS 변수는 원본에서 생성하고, React 코드는 AI가 명세를 읽고 작성합니다.',
  ],
  [Palette, '쉬운 테마', 'CSS 변수만 바꾸면 라이트와 다크에 함께 적용됩니다.'],
  [
    BookOpen,
    '이유까지 적은 문서',
    '컴포넌트마다 규칙과 이유를 남겨, 사람과 AI가 먼저 읽고 고칩니다.',
  ],
] as const;

export function Home({ root }: { root: string }) {
  const count = PAGES.filter(({ component }) => component).length;
  return (
    <main id="content" className={styles.home} tabIndex={-1}>
      <div className={styles.glow} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={styles.hero}>
        <Logo size={72} />
        <h1>사람과 AI가 함께 만드는 하나의 디자인</h1>
        <p>사용자의 의견을 반영하고, 어느 서비스에서나 같은 경험을 지킵니다.</p>
        <div className={styles.heroLinks}>
          <a href={`${root}components/`}>컴포넌트 보기</a>
          <a className={styles.heroMain} href={`${root}start/`}>
            시작하기
          </a>
        </div>
        <div className={styles.command}>
          <code>{INSTALL_COMMAND}</code>
          <CopyButton text={INSTALL_COMMAND} label="설치 명령 복사" />
        </div>
      </div>
      <ul className={styles.features}>
        {FEATURES.map(([Icon, title, text]) => (
          <li key={title}>
            <Icon aria-hidden="true" />
            <strong>{title}</strong>
            {text}
          </li>
        ))}
      </ul>
      <a className={styles.more} href={`${root}features/`}>
        특징 보기
        <ArrowRight aria-hidden="true" />
      </a>
      <section className={styles.section}>
        <h2>색을 고르면 바로 바뀝니다</h2>
        <p>버튼뿐 아니라 이 사이트의 배경과 로고도 함께 바뀝니다.</p>
        <ThemePlayground />
      </section>
      <section className={styles.section}>
        <h2>컴포넌트</h2>
        <p>{count}개를 패키지 하나로 설치합니다.</p>
        <ComponentList root={root} level={3} />
      </section>
    </main>
  );
}
