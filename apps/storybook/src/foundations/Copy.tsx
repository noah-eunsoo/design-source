// 이름을 누르면 코드에서 쓸 값을 복사한다. 알림은 페이지에 하나만 둔다
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import styles from './Foundations.module.css';

const CopyContext = createContext<(text: string) => void>(() => {});

export function CopyArea({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => setMessage(`복사했습니다: ${text.split('\n')[0]}`),
      () => setMessage('복사하지 못했습니다'),
    );
  return (
    <CopyContext.Provider value={copy}>
      {children}
      <div role="status" className={styles.toast}>
        {message ? <span>{message}</span> : null}
      </div>
    </CopyContext.Provider>
  );
}

export function CopyName({ children, text }: { children: string; text: string }) {
  const copy = useContext(CopyContext);
  return (
    <button
      type="button"
      className={styles.copy}
      aria-label={`${children} 복사`}
      onClick={() => copy(text)}
    >
      {children}
    </button>
  );
}
