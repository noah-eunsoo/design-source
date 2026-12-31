// 이름을 찾을 파일 목록. 정해 둔 목록이 아니라 저장소 전체라서 새 파일도 빠지지 않는다.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRepo } from './names.mjs';

export const ROOT = join(import.meta.dirname, '..', '..');

/** 지금 이름의 기준은 루트 package.json 의 repository 한 곳이다 */
export const currentRepo = () =>
  parseRepo(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).repository.url);

/** git이 관리하는(그리고 새로 만든) 글 파일. package-lock.json 은 npm이 다시 만들므로 뺀다 */
export function projectFiles() {
  return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\0')
    .filter((file) => file && file !== 'package-lock.json')
    .filter((file) => {
      try {
        return !readFileSync(join(ROOT, file)).includes(0); // 이미지 등은 건너뛴다
      } catch {
        return false; // 지운 파일
      }
    });
}
