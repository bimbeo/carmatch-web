import { useEffect } from 'react';

// A deep link can resolve before the lazy page containing its target mounts.
export function useSectionAnchor(id: string) {
  useEffect(() => {
    if (window.location.hash !== '#' + id) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === '#' + id) {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [id]);
}
