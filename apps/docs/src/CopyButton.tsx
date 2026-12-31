import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { IconButton } from '@noah-eunsoo/react-ui';
import styles from './docs.module.css';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [message, setMessage] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('복사했습니다');
    } catch {
      setMessage('복사하지 못했습니다. 직접 골라 복사해 주세요');
    }
    setTimeout(() => setMessage(''), 2000);
  };
  return (
    <>
      <IconButton
        size="sm"
        variant="ghost"
        label={label}
        icon={message === '복사했습니다' ? <Check /> : <Copy />}
        onClick={copy}
      />
      <span className={styles.srOnly} role="status">
        {message}
      </span>
    </>
  );
}
