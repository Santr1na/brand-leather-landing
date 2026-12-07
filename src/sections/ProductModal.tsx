import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Arrow, Close } from '../components/ui/Icon';
import { Media } from '../components/ui/Media';
import { brand } from '../config/brand';
import { article, categoryById, formatPrice, productImage, products, type Product } from '../data/products';
import { useFocusTrap, useScrollLock } from '../hooks/useDialog';
import { cx } from '../lib/cx';
import s from './ProductModal.module.css';

const ease = [0.16, 1, 0.3, 1] as const;
const shotLabel = ['Общий план', 'Деталь', 'Тёмный фон'];

interface Props {
  product: Product | null;
  onClose: () => void;
  onNavigate: (p: Product) => void;
  onOrder: (p: Product) => void;
}

export function ProductModal({ product, onClose, onNavigate, onOrder }: Props) {
  return <AnimatePresence>{product && <Dialog key="dialog" product={product} onClose={onClose} onNavigate={onNavigate} onOrder={onOrder} />}</AnimatePresence>;
}

function Dialog({ product: p, onClose, onNavigate, onOrder }: Props & { product: Product }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(1);
  const idx = products.findIndex((x) => x.id === p.id);
  const prev = products[(idx - 1 + products.length) % products.length];
  const next = products[(idx + 1) % products.length];

  useScrollLock(true);
  useFocusTrap(ref, true, onClose);

  useEffect(() => setShot(1), [p.id]);

  const step = useCallback((d: number) => setShot((n) => ((n - 1 + d + p.shots) % p.shots) + 1), [p.shots]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step]);

  // свайп по галерее на сенсорных экранах
  const touch = useRef<number | null>(null);

  return (
    <motion.div className={s.root} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <div className={s.backdrop} onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={ref}
        className={cx(s.panel, 'theme-light')}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0, transition: { duration: 0.25 } }}
        transition={{ duration: 0.7, ease }}
      >
        <header className={s.top}>
          <span className="mono">
            Object / {p.id} <span className="muted">— {categoryById(p.category).label}</span>
          </span>
          <div className={s.topActions}>
            <button type="button" className={s.iconBtn} onClick={() => onNavigate(prev)} aria-label={`Предыдущее изделие: ${prev.name}`}>
              <Arrow dir="left" size={13} />
            </button>
            <span className="mono-s muted">
              {p.id} / {String(products.length).padStart(3, '0')}
            </span>
            <button type="button" className={s.iconBtn} onClick={() => onNavigate(next)} aria-label={`Следующее изделие: ${next.name}`}>
              <Arrow size={13} />
            </button>
            <button type="button" className={cx(s.iconBtn, s.close)} onClick={onClose} aria-label="Закрыть" data-autofocus="">
              <Close size={14} />
            </button>
          </div>
        </header>

        <div className={s.body}>
          <div className={s.gallery}>
            <div
              className={s.stage}
              onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touch.current == null) return;
                const dx = e.changedTouches[0].clientX - touch.current;
                if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
                touch.current = null;
              }}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={`${p.id}-${shot}`}
                  className={s.shot}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <Media
                    name={productImage(p, shot)}
                    alt={`${p.name} «${p.model}» — ${shotLabel[shot - 1]?.toLowerCase() ?? `кадр ${shot}`}`}
                    sizes="(max-width: 1023px) 100vw, 55vw"
                    className={s.stageMedia}
                    priority
                  />
                </motion.div>
              </AnimatePresence>
              <div className={cx('mono-s', s.stageMeta)}>
                <span>
                  FIG. {String(shot).padStart(2, '0')} — {shotLabel[shot - 1]}
                </span>
                <span>
                  {shot} / {p.shots}
                </span>
              </div>
              <button type="button" className={cx(s.stageNav, s.stagePrev)} onClick={() => step(-1)} aria-label="Предыдущий кадр">
                <Arrow dir="left" size={14} />
              </button>
              <button type="button" className={cx(s.stageNav, s.stageNext)} onClick={() => step(1)} aria-label="Следующий кадр">
                <Arrow size={14} />
              </button>
            </div>
            <div className={s.thumbs} role="tablist" aria-label="Кадры изделия">
              {Array.from({ length: p.shots }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  role="tab"
                  aria-selected={shot === n}
                  aria-label={shotLabel[n - 1] ?? `Кадр ${n}`}
                  className={s.thumb}
                  onClick={() => setShot(n)}
                >
                  <Media name={productImage(p, n)} alt="" ratio="4 / 5" sizes="96px" />
                </button>
              ))}
            </div>
          </div>

          <div className={s.info}>
            <div className={s.infoHead}>
              <h2 id="product-title" className={s.title}>
                {p.name}
              </h2>
              <p className={s.model}>«{p.model}»</p>
            </div>

            <div className={s.priceRow}>
              <span className={cx(s.price, p.price == null && s.onRequest)}>{formatPrice(p)}</span>
              <span className="mono-s muted">{article(p)}</span>
            </div>

            <p className={s.desc}>{p.description}</p>

            <dl className={s.specs}>
              <div>
                <dt className="mono-s muted">Артикул</dt>
                <dd>{article(p)}</dd>
              </div>
              {p.specs.map((sp) => (
                <div key={sp.label}>
                  <dt className="mono-s muted">{sp.label}</dt>
                  <dd>{sp.value}</dd>
                </div>
              ))}
              <div>
                <dt className="mono-s muted">Маркировка</dt>
                <dd className="mono-s">{p.material}</dd>
              </div>
            </dl>

            <div className={s.actions}>
              <Button onClick={() => onOrder(p)} wide>
                Заказать
              </Button>
              <Button href={brand.contacts.telegram.url} variant="outline" arrow="up-right" wide>
                Задать вопрос в Telegram
              </Button>
              <p className={cx('mono-s muted', s.note)}>Оплата на сайте не производится. Детали заказа согласовываются лично.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
