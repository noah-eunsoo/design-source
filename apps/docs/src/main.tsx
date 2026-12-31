// 서비스와 같은 방법으로 불러온다: 폰트 → 토큰 → 서비스 테마
import '@noah-eunsoo/react-ui/fonts.css';
import '@noah-eunsoo/react-ui/tokens.css';
import './brands.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { PAGES } from './site';

const page = PAGES.find(({ id }) => id === document.body.dataset.page);
if (!page) throw new Error('site.ts 의 PAGES 에 없는 페이지입니다');
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App page={page} />
  </StrictMode>,
);
