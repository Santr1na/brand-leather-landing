import type { CSSProperties, ElementType, ReactNode } from 'react';
import { brand } from '../../config/brand';
import { cx } from '../../lib/cx';
import s from './Typo.module.css';

/** Заголовок, строки которого появляются из-под маски по очереди. */
export function Lines({
  as: Tag = 'h2',
  lines,
  className,
  step = 0.08,
  delay = 0,
  id,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  step?: number;
  delay?: number;
  id?: string;
}) {
  return (
    <Tag className={className} data-lines="" id={id}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          <span style={{ '--reveal-delay': `${delay + i * step}s` } as CSSProperties}>{line}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Индекс секции: «02 / Каталог ———— OBJECTS 008» */
export function SectionIndex({ num, label, aside, className }: { num: string; label: string; aside?: ReactNode; className?: string }) {
  return (
    <div className={cx(s.index, className)} data-reveal="fade">
      <span className="mono">
        <span className={s.num}>{num}</span> / {label}
      </span>
      <span className={s.rule} aria-hidden="true" />
      {aside && <span className="mono muted">{aside}</span>}
    </div>
  );
}

/** Словесный логотип из конфига бренда. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx(s.logo, className)}>
      <span className={s.logoMark} aria-hidden="true" />
      <span className={s.logoName}>{brand.name}</span>
    </span>
  );
}
