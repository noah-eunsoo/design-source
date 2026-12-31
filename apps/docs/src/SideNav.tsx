import { GROUPS, PAGES, componentsIn, type Page } from './site';
import styles from './docs.module.css';

/** 지금 페이지와 같은 section 의 페이지. 컴포넌트는 분류로 나눈다 */
export function SideNav({ page, root }: { page: Page; root: string }) {
  const link = ({ id, title, path }: Page) => (
    <a key={id} href={`${root}${path}`} aria-current={id === page.id ? 'page' : undefined}>
      {title}
    </a>
  );
  return (
    <nav className={styles.nav} aria-label="문서">
      {PAGES.filter(({ section, group }) => section === page.section && !group).map(link)}
      {page.section === 'components'
        ? GROUPS.map((group) => (
            <div key={group} role="group" aria-label={group}>
              <span aria-hidden="true">{group}</span>
              {componentsIn(group).map(link)}
            </div>
          ))
        : null}
    </nav>
  );
}
