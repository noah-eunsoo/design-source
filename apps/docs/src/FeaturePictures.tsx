// 특징 카드의 작은 도식. 왼쪽이 문제, 오른쪽이 해결이다.
// 옆에 같은 뜻의 글이 있어 스크린리더에는 숨긴다. 색은 CSS가 정한다: 선(기본), .fill(면), .mark(강조)
import type { ReactNode } from 'react';
import styles from './features.module.css';

const Picture = ({ children }: { children: ReactNode }) => (
  <svg className={styles.picture} viewBox="0 0 120 72" aria-hidden="true">
    {children}
  </svg>
);
const Box = ({
  x,
  y,
  w = 28,
  h = 20,
  on,
}: Record<'x' | 'y', number> & Partial<Record<'w' | 'h', number>> & { on?: boolean }) => (
  <rect x={x} y={y} width={w} height={h} rx="4" className={on ? styles.mark : styles.fill} />
);
const Doc = ({ x, y, lines = 3 }: { x: number; y: number; lines?: number }) => (
  <>
    <rect x={x} y={y} width="24" height="32" rx="3" className={styles.fill} />
    {Array.from({ length: lines }, (_, i) => (
      <path key={i} d={`M${x + 6} ${y + 9 + i * 7}h${i === lines - 1 ? 7 : 12}`} />
    ))}
  </>
);
const Check = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r="9" className={styles.mark} />
    <path d={`M${x - 4} ${y}l3 3 5-6`} className={styles.onMark} />
  </>
);
const Question = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x - 4} ${y - 4}a4 4 0 1 1 5.5 4.5Q${x} ${y + 1.5} ${x} ${y + 4}`} />
    <path d={`M${x} ${y + 8.5}v.01`} />
  </>
);
const Person = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y - 9} r="7" className={styles.fill} />
    <path d={`M${x - 13} ${y + 14}a13 13 0 0 1 26 0z`} className={styles.fill} />
  </>
);
const ArrowHead = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => (
  <path d="M-4 -4L0 0L-4 4" transform={`translate(${x} ${y}) rotate(${turn})`} />
);

/** 원고의 특징 순서와 같다 */
export const PICTURES: [problem: ReactNode, solution: ReactNode][] = [
  [
    // 단일 원본: 따로 바뀌는 문서 셋 → 하나에 이어진 셋
    <Picture key="p">
      <g transform="rotate(-9 20 36)">
        <Doc x={8} y={20} />
      </g>
      <Doc x={48} y={12} lines={2} />
      <g transform="rotate(10 100 40)">
        <Doc x={88} y={24} />
      </g>
      <Question x={60} y={57} />
    </Picture>,
    <Picture key="s">
      <path d="M40 36H62M62 14V58M62 14H82M62 36H82M62 58H82" />
      <rect x="12" y="18" width="28" height="36" rx="4" className={styles.mark} />
      <path d="M19 28h14M19 36h14M19 44h8" className={styles.onMark} />
      <Box x={82} y={6} h={16} />
      <Box x={82} y={28} h={16} />
      <Box x={82} y={50} h={16} />
    </Picture>,
  ],
  [
    // 시안과 코드의 일치: 크기와 높이가 다른 둘 → 똑같은 둘
    <Picture key="p">
      <Box x={8} y={14} w={36} h={28} />
      <path d="M16 28h20" />
      <Box x={80} y={30} w={28} h={20} />
      <path d="M87 40h9" />
      <path d="M55 32h14M55 40h14M67 26L57 46" />
    </Picture>,
    <Picture key="s">
      <Box x={8} y={22} w={36} h={28} on />
      <path d="M16 36h20" className={styles.onMark} />
      <Box x={76} y={22} w={36} h={28} on />
      <path d="M84 36h20" className={styles.onMark} />
      <path d="M53 32h14M53 40h14" />
    </Picture>,
  ],
  [
    // 한 번 설치: 끊어진 복사본 → 패키지에서 함께 전해짐
    <Picture key="p">
      <path d="M38 36H50M50 36L80 14M50 36H80M50 36L80 58" className={styles.broken} />
      <Box x={10} y={26} />
      <Box x={82} y={4} h={16} />
      <Box x={82} y={28} h={16} />
      <Box x={82} y={52} h={16} />
      <path d="M58 30l10 12M68 30l-10 12" />
    </Picture>,
    <Picture key="s">
      <path d="M40 36L78 12M40 36H78M40 36L78 60" />
      <ArrowHead x={78} y={12} turn={-32} />
      <ArrowHead x={78} y={36} />
      <ArrowHead x={78} y={60} turn={32} />
      <path d="M10 27l15-8 15 8v18l-15 8-15-8z" className={styles.mark} />
      <path d="M10 27l15 8 15-8M25 35v18" className={styles.onMark} />
      <Box x={84} y={4} h={16} on />
      <Box x={84} y={28} h={16} on />
      <Box x={84} y={52} h={16} on />
    </Picture>,
  ],
  [
    // 예외는 복사: 옵션으로 가득 찬 컴포넌트 → 단순한 원본과 다른 이름의 복사본
    <Picture key="p">
      <rect x="28" y="4" width="64" height="64" rx="6" className={styles.fill} />
      {[14, 25, 36, 47, 58].map((y, i) => (
        <g key={y}>
          <path d={`M36 ${y}h48`} />
          <circle cx={[46, 72, 58, 78, 50][i]} cy={y} r="3.5" className={styles.fill} />
        </g>
      ))}
    </Picture>,
    <Picture key="s">
      <Box x={10} y={22} w={36} h={28} />
      <path d="M50 36H68" />
      <ArrowHead x={68} y={36} />
      <Box x={74} y={22} w={36} h={28} on />
      <path d="M83 36h18M92 27v18" className={styles.onMark} />
    </Picture>,
  ],
  [
    // 역기여: 한 서비스에만 남은 개선 → 원본으로 돌아가는 개선
    <Picture key="p">
      <Box x={8} y={22} h={28} />
      <Box x={46} y={22} h={28} />
      <Box x={84} y={22} h={28} />
      <path d="M60 28l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z" />
    </Picture>,
    <Picture key="s">
      <Box x={8} y={40} h={24} />
      <Box x={46} y={40} h={24} />
      <Box x={84} y={40} h={24} />
      <path d="M98 40V18H80" />
      <ArrowHead x={80} y={18} turn={180} />
      <Box x={44} y={4} w={32} h={28} on />
      <path
        d="M60 10l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"
        className={styles.onMark}
      />
    </Picture>,
  ],
  [
    // 접근성: 마지막에만 점검 → 명세부터 확인
    <Picture key="p">
      <path d="M12 36H92" />
      {[16, 42, 68].map((x) => (
        <circle key={x} cx={x} cy="36" r="5" className={styles.fill} />
      ))}
      <circle cx="98" cy="36" r="11" className={styles.fill} />
      <path d="M98 30v7M98 41.5v.01" />
    </Picture>,
    <Picture key="s">
      <path d="M36 36H50M80 36H92" />
      <Doc x={12} y={20} />
      <rect x="50" y="24" width="30" height="24" rx="4" className={styles.fill} />
      <path d="M57 32h.01M65 32h.01M73 32h.01M58 40h14" />
      <Check x={101} y={36} />
    </Picture>,
  ],
  [
    // 읽고 고치기: 이유를 모르는 코드 → 규칙, 이유, 구현 방법을 읽고 고치는 코드
    <Picture key="p">
      <rect x="26" y="12" width="68" height="48" rx="5" className={styles.fill} />
      <path d="M44 28l-8 8 8 8M76 28l8 8-8 8" />
      <Question x={60} y={34} />
    </Picture>,
    <Picture key="s">
      <rect x="8" y="8" width="40" height="56" rx="4" className={styles.mark} />
      <path
        d="M16 20h.01M22 20h18M16 36h.01M22 36h18M16 52h.01M22 52h12"
        className={styles.onMark}
      />
      <path d="M52 36H64" />
      <ArrowHead x={64} y={36} />
      <rect x="70" y="16" width="44" height="40" rx="5" className={styles.fill} />
      <path d="M84 29l-7 7 7 7M100 29l7 7-7 7" />
    </Picture>,
  ],
  [
    // 사람은 결정: 빠르게 쌓이는 결과 → 사람이 보고 결정
    <Picture key="p">
      <Box x={12} y={10} w={36} h={24} />
      <Box x={22} y={20} w={36} h={24} />
      <Box x={32} y={30} w={36} h={24} />
      <Question x={92} y={34} />
    </Picture>,
    <Picture key="s">
      <Box x={6} y={22} w={34} h={28} />
      <path d="M44 36H54" />
      <ArrowHead x={54} y={36} />
      <Person x={74} y={38} />
      <Check x={104} y={36} />
    </Picture>,
  ],
];
