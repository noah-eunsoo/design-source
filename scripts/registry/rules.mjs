// 설치형(registry.json) 규칙. 복사본이 빠진 파일 없이 동작하고, 패키지 컴포넌트와 섞이지 않게 한다.
// - 항목은 컴포넌트뿐이다. 토큰 · 폰트 · 테마 템플릿은 npm 패키지로만 준다
// - 연결부의 src/ 를 빠짐없이 src/design-system/local/<이름>/ 으로 복사한다
// - 코어(core/)가 있으면 함께 복사한다. 연결부가 '../../core' 로 불러오므로 react/src/ 와 core/ 를 나란히 둔다
// - 의존성은 react-ui 와, 소스가 실제로 쓰는 것이다. 토큰은 react-ui 와 함께 설치된다
import { externalImports } from '../packages/rules.mjs';

/** ui: react-ui 의 package.json, components: 이름 → { 파일 경로(react/src/ 기준, 코어는 core/ 로 시작): 내용 } */
export function checkRegistry(items, components, ui) {
  return items.flatMap(
    ({ name, files = [], dependencies = [], registryDependencies = [], docs }) => {
      const sources = components[name];
      if (!sources) return [`${name}: 컴포넌트가 아닌 항목입니다. npm 패키지로 줍니다`];
      const problems = [];
      const isCore = (file) => file.startsWith('core/');
      const hasCore = Object.keys(sources).some(isCore);
      const expected = Object.keys(sources).map((file) => {
        const path = isCore(file) ? file : `react/src/${file}`;
        return [
          `components/${name}/${path}`,
          `~/src/design-system/local/${name}/${hasCore ? path : file}`,
        ];
      });
      const actual = new Map(files.map(({ path, target }) => [path, target]));
      for (const [path, target] of expected) {
        if (!actual.has(path)) problems.push(`${name}: 빠진 파일 ${path}`);
        else if (actual.get(path) !== target)
          problems.push(`${name}: ${path} 의 설치 위치가 ${target} 이 아닙니다`);
        actual.delete(path);
      }
      for (const path of actual.keys()) problems.push(`${name}: src/ 에 없는 파일 ${path}`);

      const used = new Set(Object.values(sources).flatMap(externalImports));
      const wanted = [
        `${ui.name}@^${ui.version}`,
        ...Object.entries(ui.dependencies)
          .filter(([dep]) => used.has(dep))
          .map(([dep, range]) => `${dep}@${range}`),
      ];
      if ([...wanted].sort().join() !== [...dependencies].sort().join())
        problems.push(`${name}: dependencies 는 ${wanted.join(', ')} 이어야 합니다`);
      if (registryDependencies.length)
        problems.push(`${name}: registryDependencies 를 쓰지 않습니다`);
      if (!docs?.includes('copy-install.md'))
        problems.push(`${name}: docs 에 docs/copy-install.md 안내가 있어야 합니다`);
      return problems;
    },
  );
}
