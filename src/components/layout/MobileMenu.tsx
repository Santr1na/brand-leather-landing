import { AnimatePresence, motion } from 'motion/react';
import { useRef } from 'react';
import { brand } from '../../config/brand';
import { nav, sections } from '../../data/content';
import { useFocusTrap, useScrollLock } from '../../hooks/useDialog';
import { cx, scrollToId } from '../../lib/cx';
import { Button } from '../ui/Button';
import { Close } from '../ui/Icon';
import { Logo } from '../ui/Typo';
import s from './MobileMenu.module.css';

const ease = [0.16, 1, 0.3, 1] as const;

export function MobileMenu({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useFocusTrap(ref, open, onClose);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onClose();
    // ждём снятия блокировки прокрутки
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id)));
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          className={cx(s.menu, 'theme-dark')}
          role="dialog"
          aria-modal="true"
          aria-label="Меню"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.7, ease }}
        >
          <div className={s.top}>
            <a href="#top" onClick={go('top')} aria-label={`${brand.name} — в начало`}>
              <Logo />
            </a>
            <button type="button" className={s.close} onClick={onClose} data-autofocus="">
              <span className="mono">Закрыть</span>
              <Close size={14} />
            </button>
          </div>

          <nav aria-label="Мобильная навигация" className={s.nav}>
            <ol>
              {nav.map((item, i) => {
                const num = sections.find((x) => x.id === item.id)?.num;
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 32 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.8, ease, delay: 0.18 + i * 0.05 }}
                  >
                    <a href={`#${item.id}`} onClick={go(item.id)} className={s.link} aria-current={active === item.id ? 'location' : undefined}>
                      <span className={cx('mono', s.num)}>{num}</span>
                      <span className={s.label}>{item.label}</span>
                    </a>
                  </motion.li>
                );
              })}
            </ol>
          </nav>

          <motion.div
            className={s.bottom}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <ul className={s.contacts}>
              <li>
                <span className="mono-s muted">Telegram</span>
                <a className="u-link" href={brand.contacts.telegram.url} target="_blank" rel="noopener noreferrer">
                  {brand.contacts.telegram.label}
                </a>
              </li>
              <li>
                <span className="mono-s muted">VK</span>
                <a className="u-link" href={brand.contacts.vk.url} target="_blank" rel="noopener noreferrer">
                  {brand.contacts.vk.label}
                </a>
              </li>
              <li>
                <span className="mono-s muted">Почта</span>
                <a className="u-link" href={`mailto:${brand.contacts.email}`}>
                  {brand.contacts.email}
                </a>
              </li>
            </ul>
            <Button href="#order" onClick={go('order')} wide>
              Обсудить заказ
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
