import { useCallback, useEffect, useRef } from 'react';

const BOTTOM_THRESHOLD_PX = 48;

/**
 * Follows streaming content, but stops as soon as the user scrolls up to read
 * and resumes when they return to the bottom.
 */
export function useStickToBottom(content: string, active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const onScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    stickRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < BOTTOM_THRESHOLD_PX;
  }, []);

  const reset = useCallback(() => {
    stickRef.current = true;
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (active && stickRef.current && el) el.scrollTop = el.scrollHeight;
  }, [content, active]);

  return { ref, onScroll, reset };
}
