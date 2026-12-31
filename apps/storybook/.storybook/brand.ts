// Storybook 화면(사이드바, 도구 막대, 문서 페이지)의 이름과 색. 가이드 사이트와 맞춘다.
// 이 화면은 토큰 CSS를 불러오지 않아서, 색을 tokens/ 의 원본에서 읽는다
import { create } from 'storybook/theming/create';
import primitive from '../../../tokens/primitive/color.json';

const { white, gray, sky, navy, midnight } = primitive.color;

// 두 모드가 같이 쓰는 것
const shared = {
  brandTitle:
    '<span style="display:flex;align-items:center;gap:8px"><img src="./favicon.svg" alt="" width="24" height="24">Design Source</span>',
  brandUrl: './',
  brandTarget: '_self' as const,
  fontBase: '"Noto Sans KR Variable", "Noto Sans KR", system-ui, sans-serif',
  appBorderRadius: 12,
  inputBorderRadius: 12,
  colorPrimary: sky['400'].$value,
};

const light = create({
  ...shared,
  base: 'light',
  colorSecondary: navy['600'].$value,
  appBg: gray['50'].$value,
  appContentBg: white.$value,
  appPreviewBg: white.$value,
  appBorderColor: navy['100'].$value,
  appHoverBg: sky['100'].$value,
  textColor: navy['900'].$value,
  textMutedColor: gray['600'].$value,
  barBg: white.$value,
  barTextColor: gray['600'].$value,
  barHoverColor: navy['600'].$value,
  barSelectedColor: navy['600'].$value,
  inputBg: white.$value,
  inputBorder: navy['900'].$value,
  inputTextColor: navy['900'].$value,
});

const dark = create({
  ...shared,
  base: 'dark',
  colorSecondary: sky['400'].$value,
  appBg: midnight['800'].$value,
  appContentBg: midnight['900'].$value,
  appPreviewBg: midnight['900'].$value,
  appBorderColor: midnight['600'].$value,
  appHoverBg: midnight['700'].$value,
  textColor: gray['50'].$value,
  textInverseColor: navy['900'].$value,
  textMutedColor: gray['300'].$value,
  barBg: midnight['900'].$value,
  barTextColor: gray['300'].$value,
  barHoverColor: sky['400'].$value,
  barSelectedColor: sky['400'].$value,
  buttonBg: midnight['700'].$value,
  buttonBorder: midnight['600'].$value,
  booleanBg: midnight['800'].$value,
  booleanSelectedBg: midnight['600'].$value,
  inputBg: midnight['800'].$value,
  inputBorder: gray['50'].$value,
  inputTextColor: gray['50'].$value,
});

export const brandThemeOf = (theme: unknown) => (theme === 'dark' ? dark : light);

/** 메뉴에서 고른 항목. 다크의 하늘색 위에서는 흰 글자가 흐려서 두 모드 모두 남색을 쓴다 */
export const SELECTED_ITEM_CSS = `.sidebar-item[data-selected='true'] { background: ${navy['600'].$value} !important; color: ${white.$value} !important; }`;
