import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Code,
  Component,
  GitBranch,
  Lightbulb,
  Menu,
  Moon,
  Palette,
  PanelsTopLeft,
  PenTool,
  Rocket,
  Sun,
  SwatchBook,
  X,
} from 'lucide-react';
import { IconButton, Tooltip } from '@noah-eunsoo/react-ui';
import { REPO_URL } from '../../storybook/.storybook/docs/source';
import { Logo } from './Logo';
import { SideNav } from './SideNav';
import { storybookUrl, type Page } from './site';
import styles from './docs.module.css';

/** 위쪽 메뉴: [아이콘, 이름, 주소, 지금 페이지가 여기에 속하는지] */
const MENU = [
  [Lightbulb, '특징', 'features/', (page: Page) => page.id === 'features'],
  [Rocket, '시작하기', 'start/', (page: Page) => ['start', 'copy-install'].includes(page.id)],
  [SwatchBook, '파운데이션', 'colors/', (page: Page) => page.section === 'foundations'],
  [Component, '컴포넌트', 'components/', (page: Page) => page.section === 'components'],
  [Palette, '테마', 'theme/', (page: Page) => page.id === 'theme'],
  [BookOpen, '규칙', 'common/', (page: Page) => page.section === 'rules'],
  [GitBranch, '기여하기', 'contribute/', (page: Page) => page.id === 'contribute'],
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);
  const label = dark ? '라이트로 보기' : '다크로 보기';
  return (
    <Tooltip content={label} placement="bottom">
      <IconButton
        variant="ghost"
        label={label}
        icon={dark ? <Sun /> : <Moon />}
        onClick={() => {
          setDark(!dark);
          // 직접 바꿨을 때만 기억한다. 저절로 저장하면 나중에 기본값을 바꿔도 적용되지 않는다
          localStorage.setItem('ds-docs-mode', dark ? 'light' : 'dark');
        }}
      />
    </Tooltip>
  );
}

export function Header({ page, root, figma }: { page: Page; root: string; figma?: string }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = [
    [PanelsTopLeft, 'Storybook', storybookUrl(root)],
    ...(figma ? [[PenTool, 'Figma', figma] as const] : []),
    [Code, 'GitHub', REPO_URL],
  ] as const;
  const outside = links.map(([Icon, name, href]) => (
    <a key={name} href={href}>
      <Icon aria-hidden="true" />
      {name}
    </a>
  ));
  const main = MENU.map(([Icon, name, path, has]) => (
    <a
      key={name}
      href={`${root}${path}`}
      aria-current={page.path === path ? 'page' : has(page) ? 'true' : undefined}
    >
      <Icon aria-hidden="true" />
      {name}
    </a>
  ));
  return (
    <header
      className={styles.header}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open || event.defaultPrevented) return;
        setOpen(false);
        menuButton.current?.focus();
      }}
    >
      <div className={styles.bar}>
        <a className={styles.brand} href={root}>
          <Logo size={30} />
          Design Source
        </a>
        <nav className={styles.menu} aria-label="주요 메뉴">
          {main}
        </nav>
        <div className={styles.links}>{outside}</div>
        <ThemeToggle />
        <span className={styles.menuButton}>
          <IconButton
            ref={menuButton}
            variant="ghost"
            label={open ? '메뉴 닫기' : '메뉴 열기'}
            icon={open ? <X /> : <Menu />}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          />
        </span>
      </div>
      <div id="mobile-menu" className={styles.mobileMenu} hidden={!open}>
        <nav aria-label="전체 메뉴">{main}</nav>
        {page.section === 'home' ? null : <SideNav page={page} root={root} />}
        <div>{outside}</div>
      </div>
    </header>
  );
}
