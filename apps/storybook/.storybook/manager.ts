import { GLOBALS_UPDATED, SET_GLOBALS, STORY_PREPARED } from 'storybook/internal/core-events';
import { addons, types } from 'storybook/manager-api';
import { brandThemeOf, SELECTED_ITEM_CSS } from './brand';

// 메뉴와 도구 막대도 라이트 · 다크 전환 버튼을 따른다
const applyTheme = ({ globals }: { globals: { theme?: unknown } }) =>
  addons.setConfig({ theme: brandThemeOf(globals.theme) });
applyTheme({ globals: {} });
document.head.append(
  Object.assign(document.createElement('style'), { textContent: SELECTED_ITEM_CSS }),
);

// 화면마다 쓸 탭만 남긴다. 표시만 숨기는 것이라 접근성 검사(axe)와 동작 테스트는 그대로 실행된다
const CODE = 'storybook/docs/panel';
const PLAYGROUND = ['addon-controls', CODE, 'storybook/actions/panel'];
const panelsOf = (title: string) => {
  if (title.endsWith('/Tests')) return undefined; // 개발용 화면은 모두 보인다
  return title.endsWith('/예시') ? [CODE] : PLAYGROUND;
};

// 파운데이션은 표를 읽는 화면이라 아래 탭 영역을 두지 않는다
addons.setConfig({
  layoutCustomisations: {
    showPanel: ({ storyId }, shown) => (storyId?.startsWith('foundations-') ? false : shown),
  },
});

addons.register('design-source', (api) => {
  api.on(SET_GLOBALS, applyTheme);
  api.on(GLOBALS_UPDATED, applyTheme);

  // 열려 있던 탭이 이 화면에 없으면 있는 탭을 연다. 돌아오면 원래 탭으로 되돌린다
  let previous: string | undefined;
  api.on(STORY_PREPARED, () => {
    const shown = panelsOf(api.getCurrentStoryData()?.title ?? '');
    const selected = api.getSelectedPanel();
    if (shown && !shown.includes(selected)) {
      previous = selected;
      api.setSelectedPanel(shown[0]);
    } else if (previous && shown?.includes(previous)) {
      api.setSelectedPanel(previous);
      previous = undefined;
    }
  });

  for (const [id, panel] of Object.entries(addons.getElements(types.PANEL))) {
    const original = panel.disabled;
    panel.disabled = (parameters) => {
      const shown = panelsOf(api.getCurrentStoryData()?.title ?? '');
      if (shown && !shown.includes(id)) return true;
      return typeof original === 'function' ? original(parameters) : Boolean(original);
    };
  }
});
