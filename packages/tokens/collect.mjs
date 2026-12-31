// 배포할 파일을 dist/ 로 모은다 (tokens.css · tokens.json 은 Style Dictionary가 만든다). 원본은 registry/ 한 곳이다
import { cpSync, mkdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const dist = join(import.meta.dirname, 'dist');
mkdirSync(dist, { recursive: true });
for (const file of [
  'tokens/tokens.css',
  'fonts/fonts.css',
  'focus/focus.css',
  'theme/theme.example.css',
])
  cpSync(join(import.meta.dirname, '../../registry', file), join(dist, basename(file)));
