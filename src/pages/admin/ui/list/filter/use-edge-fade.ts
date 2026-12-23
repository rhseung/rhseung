import { useEffect, useRef } from 'react';

const fade = 32;

export function useEdgeFade(content: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const measure = () => {
      const { clientWidth, scrollLeft, scrollWidth } = element;
      const end = Math.max(0, scrollWidth - clientWidth - scrollLeft);
      element.style.setProperty('--fade-start', `${String(Math.min(fade, scrollLeft))}px`);
      element.style.setProperty('--fade-end', `${String(Math.min(fade, end))}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', measure);
    };
  }, [content]);
  return ref;
}
