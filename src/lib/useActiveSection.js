import { useEffect, useState } from 'react';

/**
 * Id of the section currently in the reading zone (upper-middle of the
 * viewport). Drives the active state in the sidebar nav.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(',');

  useEffect(() => {
    const els = key.split(',').map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;

    // A short last section can never reach the reading zone; at the very
    // bottom of the page, count it as the one being read.
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const last = els[els.length - 1].id;

    const io = new IntersectionObserver(
      (entries) => {
        if (atBottom()) return setActive(last);
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    els.forEach((el) => io.observe(el));

    const onScroll = () => atBottom() && setActive(last);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [key]);

  return active;
}
