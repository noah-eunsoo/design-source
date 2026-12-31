// 문서 페이지의 바탕. 위쪽 라이트 · 다크 버튼에 맞춰 글과 배경까지 함께 바꾼다.
import { createContext, useContext, useEffect, useState, type ComponentProps } from 'react';
import { DocsContainer as Base, Source } from '@storybook/addon-docs/blocks';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { brandThemeOf } from '../brand';
import { PageTheme } from '../theme';

const DarkContext = createContext(false);

/** 모드에 맞는 코드 상자 */
export function Code(props: ComponentProps<typeof Source>) {
  return <Source {...props} dark={useContext(DarkContext)} />;
}

type Props = ComponentProps<typeof Base>;

/** 문서를 연 순간의 모드. Storybook은 바뀐 값만 주소에 적는다 */
const initial = () =>
  /theme:dark/.test(new URLSearchParams(window.location.search).get('globals') ?? '')
    ? 'dark'
    : 'light';

export function DocsContainer({ children, ...props }: Props) {
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    const channel = addons.getChannel();
    const update = ({ globals }: { globals: { theme?: string } }) =>
      setTheme(globals.theme ?? 'light');
    channel.on(GLOBALS_UPDATED, update);
    return () => channel.off(GLOBALS_UPDATED, update);
  }, []);
  return (
    <PageTheme theme={theme}>
      <Base {...props} theme={brandThemeOf(theme)}>
        <DarkContext value={theme === 'dark'}>{children}</DarkContext>
      </Base>
    </PageTheme>
  );
}
