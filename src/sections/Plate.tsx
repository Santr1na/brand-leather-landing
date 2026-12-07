import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Media } from '../components/ui/Media';
import { brand } from '../config/brand';
import { media } from '../data/media';
import { cx } from '../lib/cx';
import s from './Plate.module.css';

/** Имиджевый разворот: минимум текста, крупная предметная фотография. */
export function Plate() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yWide = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const yTall = useTransform(scrollYProgress, [0, 1], ['10%', '-10%']);

  return (
    <section id="plate" ref={ref} className={cx(s.section, 'theme-black')} data-theme="dark" aria-label="Имиджевый разворот">
      <div className={s.spread}>
        <figure className={s.wide} data-reveal="fade">
          <motion.div className={s.parallax} style={reduce ? undefined : { y: yWide }}>
            <Media name={media.editorial.wide.name} alt="Табачная сумка-тоут крупным планом на чёрном фоне" ratio="16 / 10" sizes="(max-width: 767px) 100vw, 70vw" />
          </motion.div>
        </figure>

        <div className={s.word} aria-hidden="true">
          <span>Поверхность,</span>
          <span>шов,</span>
          <span>свет.</span>
        </div>

        <figure className={s.tall} data-reveal="">
          <motion.div style={reduce ? undefined : { y: yTall }}>
            <Media name={media.editorial.tall.name} alt="Макро: светлая нить на чёрной коже" ratio="4 / 5" sizes="(max-width: 767px) 64vw, 26vw" />
          </motion.div>
        </figure>
      </div>

      <div className={cx('container mono-s', s.meta)}>
        <span>Plate 01—02</span>
        <span className={s.metaMid}>Leather / Surface / Stitch</span>
        <span>
          {brand.name} — {brand.collection.year}
        </span>
      </div>
    </section>
  );
}
