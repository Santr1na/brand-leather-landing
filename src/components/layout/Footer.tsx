import { brand } from '../../config/brand';
import { nav, sections } from '../../data/content';
import { cx } from '../../lib/cx';
import { Button } from '../ui/Button';
import { Arrow } from '../ui/Icon';
import { Lines, Logo, SectionIndex } from '../ui/Typo';
import s from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();
  const { telegram, vk, email, location } = brand.contacts;

  return (
    <footer id="contacts" className={cx(s.footer, 'theme-light')} data-theme="light" aria-labelledby="contacts-title">
      <div className="container">
        <SectionIndex num="07" label="Контакты" aside="Contact / Delivery" />

        <div className={cx('grid', s.top)}>
          <Lines as="h2" id="contacts-title" className={s.title} lines={['Обсудим', 'вашу вещь.']} />
          <div className={s.cta} data-reveal="">
            <p className={s.ctaText}>Вопросы о наличии, размерах и индивидуальном заказе — в Telegram или на почту.</p>
            <Button href={telegram.url} arrow="up-right">
              Написать в Telegram
            </Button>
            <Button href={`mailto:${email}`} variant="outline" arrow="up-right">
              {email}
            </Button>
          </div>
        </div>

        <div className={cx('grid', s.cols)}>
          <div className={s.col} data-reveal="">
            <h3 className="mono-s muted">Связь</h3>
            <ul>
              <li>
                <span className="mono-s muted">TG</span>
                <a className="u-link" href={telegram.url} target="_blank" rel="noopener noreferrer">
                  {telegram.label}
                </a>
              </li>
              <li>
                <span className="mono-s muted">VK</span>
                <a className="u-link" href={vk.url} target="_blank" rel="noopener noreferrer">
                  {vk.label}
                </a>
              </li>
              <li>
                <span className="mono-s muted">@</span>
                <a className="u-link" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
              <li>
                <span className="mono-s muted">Loc</span>
                <span>{location}</span>
              </li>
            </ul>
          </div>

          <div className={s.col} data-reveal="" style={{ ['--reveal-delay' as string]: '0.06s' }}>
            <h3 className="mono-s muted">Доставка</h3>
            {brand.delivery.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>

          <nav className={s.col} aria-label="Навигация в подвале" data-reveal="" style={{ ['--reveal-delay' as string]: '0.12s' }}>
            <h3 className="mono-s muted">Навигация</h3>
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <span className="mono-s muted">{sections.find((x) => x.id === n.id)?.num}</span>
                  <a className="u-link" href={`#${n.id}`}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={s.col} data-reveal="" style={{ ['--reveal-delay' as string]: '0.18s' }}>
            <h3 className="mono-s muted">Информация</h3>
            <ul>
              <li>
                <a className="u-link" href={brand.legal.privacyUrl}>
                  Политика конфиденциальности
                </a>
              </li>
              <li>
                <span className="muted">{brand.legal.entity}</span>
              </li>
            </ul>
            {brand.demoNotice && <p className={cx('mono-s', s.demo)}>Каталог, цены и контакты на сайте — демонстрационные.</p>}
          </div>
        </div>
      </div>

      {/* Логотип на всю ширину: SVG подгоняет любое название под ширину экрана */}
      <div className={s.word} aria-hidden="true">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
          <text x="0" y="178" textLength="1000" lengthAdjust="spacingAndGlyphs">
            {brand.name}
          </text>
        </svg>
      </div>

      <div className={cx('container', s.bottom)}>
        <Logo />
        <span className="mono-s muted">
          © {year} {brand.name} / {brand.descriptor}
        </span>
        <a href="#top" className={cx('mono-s', s.up)}>
          Наверх <Arrow dir="up" size={11} />
        </a>
      </div>
    </footer>
  );
}
