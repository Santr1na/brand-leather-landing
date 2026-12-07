import type { CSSProperties } from 'react';
import { Media } from '../components/ui/Media';
import { SectionIndex } from '../components/ui/Typo';
import { brand } from '../config/brand';
import { about } from '../data/content';
import { media } from '../data/media';
import { cx } from '../lib/cx';
import s from './About.module.css';

export function About() {
  return (
    <section id="about" className={cx(s.section, 'theme-dark')} data-theme="dark" aria-labelledby="about-title">
      <div className="container">
        <SectionIndex num="03" label="О бренде" aside="About / Approach" />

        <h2 id="about-title" className={s.statement} data-reveal="">
          {brand.name} — {about.statementBefore}{' '}
          <span className={s.inline} aria-hidden="true">
            <Media name={media.workshop.tall.name} alt="" ratio="auto" sizes="200px" position="50% 30%" />
          </span>{' '}
          {about.statementAfter}
        </h2>

        <div className={cx('grid', s.rowA)}>
          <figure className={s.wide} data-reveal="">
            <Media
              name={media.workshop.wide.name}
              alt="Рабочий стол: кожа, бумажные лекала, металлическая линейка и нить"
              ratio="3 / 2"
              sizes="(max-width: 767px) 100vw, 58vw"
            />
            <figcaption className={cx('mono-s muted', s.caption)}>
              <span>FIG. 03 — Мастерская</span>
              <span>Материал / Лекала / Инструмент</span>
            </figcaption>
          </figure>

          <div className={s.text}>
            {about.paragraphs.map((t, i) => (
              <p key={i} data-reveal="" style={{ '--reveal-delay': `${i * 0.08}s` } as CSSProperties} className={i === 0 ? s.first : undefined}>
                {t}
              </p>
            ))}
          </div>
        </div>

        <div className={cx('grid', s.rowB)}>
          <ol className={s.theses}>
            {about.theses.map((t, i) => (
              <li key={t.num} data-reveal="" style={{ '--reveal-delay': `${i * 0.08}s` } as CSSProperties}>
                <span className={cx('mono', s.tNum)}>{t.num}</span>
                <h3 className={s.tTitle}>{t.title}</h3>
                <p className="muted">{t.text}</p>
              </li>
            ))}
          </ol>
          <figure className={s.tall} data-reveal="">
            <Media name={media.workshop.tall.name} alt="Образцы кожи пяти оттенков, скреплённые веером" ratio="4 / 5" sizes="(max-width: 767px) 62vw, 25vw" />
            <figcaption className={cx('mono-s muted', s.caption)}>
              <span>FIG. 04 — Палитра</span>
              <span>05 оттенков</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
