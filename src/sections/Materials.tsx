import { AnimatePresence, motion } from 'motion/react';
import { useState, type CSSProperties } from 'react';
import { PlusMinus } from '../components/ui/Icon';
import { Media } from '../components/ui/Media';
import { Lines, SectionIndex } from '../components/ui/Typo';
import { materials } from '../data/content';
import { media } from '../data/media';
import { cx } from '../lib/cx';
import s from './Materials.module.css';

export function Materials() {
  const [active, setActive] = useState(0);
  const item = materials.items[active];

  return (
    <section id="materials" className={cx(s.section, 'theme-light')} data-theme="light" aria-labelledby="materials-title">
      <div className="container">
        <SectionIndex num="04" label="Материалы и детали" aside="Anatomy / 05 zones" />

        <div className={cx('grid', s.head)}>
          <Lines as="h2" id="materials-title" className={s.title} lines={['Анатомия', 'изделия']} />
          <p className={s.intro} data-reveal="">
            {materials.intro}
          </p>
        </div>

        <div className={cx('grid', s.body)}>
          {/* Desktop: общий кадр, который меняется вместе с выбранной зоной */}
          <div className={s.viewer} aria-hidden="true">
            <div className={s.frame}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  className={s.layer}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Media name={media.materials[active].name} alt="" sizes="50vw" />
                </motion.div>
              </AnimatePresence>
              <span className={cx(s.tick, s.tl)} />
              <span className={cx(s.tick, s.tr)} />
              <span className={cx(s.tick, s.bl)} />
              <span className={cx(s.tick, s.br)} />
              <div className={cx('mono-s', s.frameTop)}>
                <span>{item.code}</span>
                <span>{item.en}</span>
              </div>
              <div className={cx('mono-s', s.frameBottom)}>
                <span>Macro</span>
                <span>
                  {String(active + 1).padStart(2, '0')} / {String(materials.items.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <ol className={s.list}>
            {materials.items.map((m, i) => {
              const open = i === active;
              return (
                <li key={m.code} className={s.item} data-open={open || undefined} data-reveal="" style={{ '--reveal-delay': `${i * 0.06}s` } as CSSProperties}>
                  <button
                    type="button"
                    className={s.trigger}
                    aria-expanded={open}
                    aria-controls={`mat-panel-${i}`}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => window.matchMedia('(hover: hover) and (min-width: 1024px)').matches && setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    <span className={cx('mono', s.num)}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={s.name}>{m.title}</span>
                    <span className={cx('mono-s muted', s.code)}>
                      {m.code} / {m.en}
                    </span>
                    <span className={s.pm} aria-hidden="true">
                      <PlusMinus open={open} />
                    </span>
                  </button>
                  <div id={`mat-panel-${i}`} className={s.panel} role="region" aria-label={m.title}>
                    <div className={s.panelInner}>
                      <Media name={media.materials[i].name} alt={`Макро: ${m.title.toLowerCase()}`} ratio="4 / 3" sizes="100vw" className={s.inlineMedia} />
                      <p>{m.text}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className={cx('mono-s muted', s.footnote)} data-reveal="fade">
          * {materials.footnote}
        </p>
      </div>
    </section>
  );
}
