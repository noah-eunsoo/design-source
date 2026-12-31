// 배포할 파일을 dist/ 로 모은다. 원본은 registry/ 한 곳이다
import { join } from 'node:path';
import { collectTokens } from '../../scripts/packages/component-build.mjs';

collectTokens(join(import.meta.dirname, '..', '..'), join(import.meta.dirname, 'dist'));
