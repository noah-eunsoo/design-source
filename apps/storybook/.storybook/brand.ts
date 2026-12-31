// Storybook 화면(사이드바, 도구 막대, 문서 페이지)의 이름과 색. 가이드 사이트와 맞춘다.
// 이 화면은 토큰 CSS를 불러오지 않아서, 색을 tokens/ 의 원본에서 읽는다
import { create } from 'storybook/theming/create';
import primitive from '../../../tokens/primitive/color.json';

const { white, gray, sky, navy } = primitive.color;

export const brandTheme = create({
  base: 'light',
  brandTitle:
    '<span style="display:flex;align-items:center;gap:8px"><img src="./favicon.svg" alt="" width="24" height="24">design-source</span>',
  brandUrl: './',
  brandTarget: '_self',
  fontBase: '"Noto Sans KR", system-ui, sans-serif',
  colorPrimary: sky['400'].$value,
  colorSecondary: navy['600'].$value,
  appBg: gray['50'].$value,
  appContentBg: white.$value,
  appPreviewBg: white.$value,
  appBorderColor: navy['100'].$value,
  appBorderRadius: 8,
  textColor: navy['900'].$value,
  textMutedColor: gray['600'].$value,
  barBg: white.$value,
  barTextColor: gray['600'].$value,
  barHoverColor: navy['600'].$value,
  barSelectedColor: navy['600'].$value,
  inputBg: white.$value,
  inputBorder: navy['900'].$value,
  inputTextColor: navy['900'].$value,
  inputBorderRadius: 6,
});
