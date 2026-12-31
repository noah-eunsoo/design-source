// 원 하나는 원본, 잎 모양 세 개는 거기서 나오는 Figma · React · 문서를 뜻한다. 색은 고른 브랜드 색을 따른다.
// 브라우저 탭의 아이콘은 public/favicon.svg 에 같은 모양으로 있다
import { useId } from 'react';

export function Logo({ size }: { size: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop style={{ stopColor: 'var(--site-logo-1)' }} />
          <stop offset=".5" style={{ stopColor: 'var(--site-logo-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--site-logo-3)' }} />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        <path d="M2 9a7 7 0 0 1 7-7h5.2c.44 0 .8.36.8.8V8a7 7 0 0 1-7 7H2.8a.8.8 0 0 1-.8-.8z" />
        <circle cx="23.5" cy="8.5" r="6.5" />
        <path d="M2 17.8c0-.44.36-.8.8-.8H8a7 7 0 0 1 7 7v5.2a.8.8 0 0 1-.8.8H9a7 7 0 0 1-7-7z" />
        <path d="M17 24a7 7 0 0 1 7-7h5.2c.44 0 .8.36.8.8V23a7 7 0 0 1-7 7h-5.2a.8.8 0 0 1-.8-.8z" />
      </g>
    </svg>
  );
}
