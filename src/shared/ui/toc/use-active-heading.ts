import { useEffect, useState } from 'react';

const readLine = 120;

const byId = (id: string) => document.getElementById(id);

export function useActiveHeading(
  ids: readonly string[],
  locate: (id: string) => Element | null = byId,
) {
  const [active, setActive] = useState(ids[0] ?? '');
  const key = ids.join('\n');

  useEffect(() => {
    const list = key ? key.split('\n') : [];
    const update = () => {
      let current = list[0] ?? '';
      for (const id of list) {
        const element = locate(id);
        if (element && element.getBoundingClientRect().top <= readLine) {
          current = id;
        }
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [key, locate]);

  return active;
}
