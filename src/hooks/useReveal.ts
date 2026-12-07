import { useEffect } from 'react';

const SELECTOR = '[data-reveal]:not([data-visible]), [data-lines]:not([data-visible])';

/**
 * Глобальное появление контента при прокрутке.
 * Элементы с [data-reveal] или [data-lines] получают [data-visible],
 * когда попадают в зону видимости. Новые элементы подхватываются
 * автоматически (MutationObserver).
 */
export function useReveal() {
  useEffect(() => {
    const showAll = () =>
      document.querySelectorAll(SELECTOR).forEach((el) => el.setAttribute('data-visible', ''));

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      showAll();
      const mo = new MutationObserver(showAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-visible', '');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    );

    let queued = 0;
    const scan = () => {
      queued = 0;
      document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    };
    scan();
    const mo = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
    };
  }, []);
}
