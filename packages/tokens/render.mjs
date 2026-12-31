// 토큰 결과물의 내용을 만든다. build.mjs 는 파일로 쓰고, check.mjs 는 커밋된 파일과 비교한다.
// - registry/tokens/tokens.css : 레지스트리로 배포하는 CSS 변수 (git에 커밋, npm run tokens:check 로 일치 확인).
//   npm 패키지에는 collect.mjs 가 dist/ 로 복사해 넣는다
// - packages/tokens/dist/tokens.json : 토큰 목록 (npm 패키지와 Storybook이 쓴다, git 제외).
//   다크에서 값이 정해진 토큰에는 dark: { value, ref } 가 있다
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import StyleDictionary from 'style-dictionary';
import { checkModes } from './modes.mjs';
import { dark, light } from './style-dictionary.config.js';

const ROOT = join(import.meta.dirname, '..', '..');
export const CSS_FILE = join(ROOT, 'registry/tokens/tokens.css');
export const JSON_FILE = join(import.meta.dirname, 'dist/tokens.json');

const readSemantic = (name) =>
  JSON.parse(readFileSync(join(ROOT, 'tokens/semantic', name), 'utf8'));

export async function render() {
  const problems = checkModes(readSemantic('color.light.json'), readSemantic('color.dark.json'));
  if (problems.length)
    throw new Error(`tokens/semantic/color.dark.json 을 고치세요.\n${problems.join('\n')}`);

  const format = async (config, platform) => {
    const sd = new StyleDictionary(config, { verbosity: 'silent' });
    const [{ output }] = await sd.formatPlatform(platform);
    return output;
  };
  const lightCss = await format(light, 'css');
  // color-scheme: 스크롤바와 브라우저 기본 입력창도 어둡게 한다
  const darkCss = (await format(dark, 'css')).replace('{\n', '{\n  color-scheme: dark;\n');

  const darkByPath = new Map(JSON.parse(await format(dark, 'json')).map((t) => [t.path, t]));
  const list = JSON.parse(await format(light, 'json')).map((token) => {
    const inDark = darkByPath.get(token.path);
    return inDark ? { ...token, dark: { value: inDark.value, ref: inDark.ref } } : token;
  });

  return {
    css: `${lightCss.trimEnd()}\n\n${darkCss.trim()}\n`,
    json: `${JSON.stringify(list, null, 2)}\n`,
  };
}
