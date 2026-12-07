import type { CSSProperties } from 'react';
import { Button } from '../components/ui/Button';
import { Media } from '../components/ui/Media';
import { brand } from '../config/brand';
import { media } from '../data/media';
import { products } from '../data/products';
import { cx } from '../lib/cx';
import s from './Hero.module.css';

export function Hero() {
  return (
    <section id="top" className={cx(s.hero, 'theme-dark')} data-theme="dark" aria-labelledby="hero-title">
      <div className={s.marks}>
        <span className="mono">{brand.collection.label}</span>
        <span className={cx('mono', s.markMid)}>{brand.descriptor}</span>
        <span className={cx('mono', s.markEnd)}>
          Objects 001—{String(products.length).padStart(3, '0')}
        </span>
      </div>

      <figure className={s.photo}>
        <Media
          name={media.hero.main.name}
          alt="Сумка через плечо из тёмно-коричневой кожи на тёмном фоне"
          priority
          sizes="(max-width: 767px) 100vw, 42vw"
          className={s.photoMedia}
          position="50% 40%"
        />
        <figcaption className={cx('mono-s', s.caption)}>
          <span>FIG. 01</span>
          <span>OBJECT 008 / Сумка через плечо</span>
        </figcaption>
        <span className={s.cross} aria-hidden="true" />
      </figure>

      <h1 id="hero-title" className={s.title}>
        {brand.tagline.map((word, i) => (
          <span className={cx(s.row, s[`row${i + 1}`])} key={word}>
            <span className={s.rowInner} style={{ '--i': i } as CSSProperties}>
              {word}
            </span>
          </span>
        ))}
      </h1>

      <div className={s.bottom}>
        <Media
          name={media.hero.detail.name}
          alt="Макро: стежки на тёмной коже"
          ratio="1 / 1"
          sizes="168px"
          priority
          className={s.detail}
        />
        <div className={s.copy}>
          <p className={s.lead}>{brand.lead}</p>
          <p className={cx(s.intro, 'muted')}>{brand.intro}</p>
          <div className={s.ctas}>
            <Button href="#catalog" arrow="down" variant="solid">
              Смотреть коллекцию
            </Button>
            <Button href="#order" variant="line" arrow="right" className={s.secondary}>
              Индивидуальный заказ
            </Button>
          </div>
        </div>
        <div className={cx('mono-s', s.scroll)} aria-hidden="true">
          <span className={s.scrollLine} />
          Scroll
        </div>
      </div>
    </section>
  );
}
