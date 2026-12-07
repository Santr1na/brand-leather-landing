import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Arrow } from './Icon';
import s from './Button.module.css';

type Variant = 'solid' | 'outline' | 'line';
type ArrowDir = 'right' | 'up-right' | 'down' | 'up' | 'none';

interface Common {
  variant?: Variant;
  arrow?: ArrowDir;
  children: ReactNode;
  className?: string;
  wide?: boolean;
}

type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

/** Прямоугольная кнопка: подпись моноширинным шрифтом + стрелка. */
export function Button(props: AsLink | AsButton) {
  const { variant = 'solid', arrow = 'right', children, className, wide, ...rest } = props;
  const cls = cx(s.btn, s[variant], wide && s.wide, className);
  const inner = (
    <>
      <span className={s.label}>{children}</span>
      {arrow !== 'none' && (
        <span className={s.icon} data-dir={arrow}>
          <Arrow dir={arrow} />
        </span>
      )}
    </>
  );
  if ('href' in rest && rest.href !== undefined) {
    const external = /^(https?:|mailto:|tel:)/.test(rest.href);
    return (
      <a className={cls} {...(external && !rest.href.startsWith('mailto') ? { target: '_blank', rel: 'noopener noreferrer' } : null)} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
}
