import { useCallback, useRef } from 'react';

/**
 * Ref for a page sidebar. Publishes its height as --kd-aside-h so the CSS can make it sticky:
 * a short sidebar stays under the header, a tall one scrolls with the page and then keeps its
 * end in view, so the column beside a long story or feed never turns blank.
 */
export function useStickyAside() {
  const observer = useRef<ResizeObserver | null>(null);
  return useCallback((el: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const publish = () => el.style.setProperty('--kd-aside-h', `${el.offsetHeight}px`);
    observer.current = new ResizeObserver(publish);
    observer.current.observe(el);
    publish();
  }, []);
}
