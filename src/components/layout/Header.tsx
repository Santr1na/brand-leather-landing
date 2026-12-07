import { useCallback, useState } from 'react';
import { brand } from '../../config/brand';
import { nav, sections } from '../../data/content';
import { usePageScroll } from '../../hooks/usePageScroll';
import { cx } from '../../lib/cx';
import { Button } from '../ui/Button';
import { Logo } from '../ui/Typo';
import { MobileMenu } from './MobileMenu';
import s from './Header.module.css';

const ids = sections.map((x) => x.id);
const numOf = (id: string) => sections.find((x) => x.id === id)?.num ?? '';

export function Header() {
  const { active, theme } = usePageScroll(ids);
  const [open, setOpen] = useState(false);
  const current = sections.find((x) => x.id === active) ?? sections[0];
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header className={cx(s.header, theme === 'dark' ? 'theme-dark' : 'theme-light')} data-site-header="">
        <div className={s.strip}>
          <span className="mono-s">
            {brand.name} / {brand.descriptor}
          </span>
          <span className={cx('mono-s', s.now)}>
            <span className={s.dot} aria-hidden="true" />
            <span className={s.nowNum}>{current.num}</span> — {current.label}
          </span>
          <span className="mono-s">{brand.collection.label}</span>
          <span className="mono-s">RU</span>
        </div>

        <div className={s.bar}>
          <a href="#top" className={s.logo} aria-label={`${brand.name} — в начало страницы`}>
            <Logo />
          </a>

          <nav className={s.nav} aria-label="Основная навигация">
            <ul>
              {nav.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={s.link} aria-current={active === item.id ? 'location' : undefined}>
                    <span className={cx('mono-s', s.linkNum)}>{numOf(item.id)}</span>
                    <span className="u-link">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={s.actions}>
            <span className={cx('mono-s', s.mobileNow)} aria-hidden="true">
              {current.num} / {current.label}
            </span>
            <Button href="#contacts" className={s.cta} arrow="down">
              Связаться
            </Button>
            <button
              type="button"
              className={s.burger}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <span className="mono">Меню</span>
              <span className={s.burgerIcon} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
        <div className={s.progress} aria-hidden="true" />
      </header>
      <MobileMenu open={open} onClose={close} active={active} />
    </>
  );
}
