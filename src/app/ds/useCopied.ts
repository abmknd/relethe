import { useEffect, useState } from 'react';
import { copyText } from './copyText';

/** Copy, and whether it was copied in the last moment and a half. */
export function useCopied(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);
  return [copied, (text) => void copyText(text).then(setCopied)];
}
