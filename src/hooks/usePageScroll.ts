import { useEffect, useState } from 'react';

export type HeaderTheme = 'light' | 'dark';

interface ScrollState {
  active: string;
  theme: HeaderTheme;
}

/**
 * Отслеживает текущую секцию (для индикатора в шапке), тему секции
 * под шапкой и прогресс прокрутки (CSS-переменная --progress на <html>).
 */
export function usePageScroll(ids: readonly string[]) {
  const [state, setState] = useState<ScrollState>({ active: ids[0], theme: 'dark' });

  useEffect(() => {
    let raf = 0;
    const root = document.documentElement;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const header = document.querySelector<HTMLElement>('[data-site-header]');
      const probe = (header?.offsetHeight ?? 64) + 1;
      let active = ids[0];
      let theme: HeaderTheme = 'light';

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= vh * 0.45) active = id;
        if (r.top <= probe && r.bottom > probe) theme = (el.dataset.theme as HeaderTheme) ?? 'light';
      }

      const max = root.scrollHeight - vh;
      root.style.setProperty('--progress', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));

      setState((prev) => (prev.active === active && prev.theme === theme ? prev : { active, theme }));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids]);

  return state;
}
