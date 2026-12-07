import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Lines, SectionIndex } from '../components/ui/Typo';
import { brand } from '../config/brand';
import { categories, products, type CategoryId, type Product } from '../data/products';
import { cx } from '../lib/cx';
import { ProductCard } from './ProductCard';
import s from './Catalog.module.css';

type Filter = CategoryId | 'all';

export function Catalog({ onOpen }: { onOpen: (p: Product) => void }) {
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => (filter === 'all' ? products : products.filter((p) => p.category === filter)), [filter]);
  const count = (id: Filter) => (id === 'all' ? products.length : products.filter((p) => p.category === id).length);
  const pad = (n: number) => String(n).padStart(2, '0');

  const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'Все' }, ...categories];

  return (
    <section id="catalog" className={cx(s.section, 'theme-light')} data-theme="light" aria-labelledby="catalog-title">
      <div className={cx('container', s.head)}>
        <SectionIndex num="02" label="Каталог" aside={`Objects ${pad(products.length)} / Collection ${brand.collection.code}`} />
        <div className={cx('grid', s.headGrid)}>
          <Lines as="h2" id="catalog-title" className={s.title} lines={['Каталог', 'объектов']} />
          <div className={s.aside} data-reveal="">
            <p className={s.lead}>
              Восемь изделий первой коллекции. У каждого — своя конструкция и своя логика использования.
            </p>
            <dl className={cx('mono', s.meta)}>
              <div>
                <dt className="muted">Объектов</dt>
                <dd>{pad(products.length)}</dd>
              </div>
              <div>
                <dt className="muted">Категорий</dt>
                <dd>{pad(categories.length)}</dd>
              </div>
              <div>
                <dt className="muted">Коллекция</dt>
                <dd>{brand.collection.code}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className={s.filterBar}>
        <div className={cx('container', s.filterInner)}>
          <span className={cx('mono-s muted', s.filterLabel)} id="filter-label">
            Фильтр
          </span>
          <div className={s.filters} role="group" aria-labelledby="filter-label">
            {filters.map((f) => {
              const n = count(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={s.filter}
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  disabled={n === 0}
                >
                  <span>{f.label}</span>
                  <sup className="mono-s">{pad(n)}</sup>
                </button>
              );
            })}
          </div>
          <span className={cx('mono-s', s.result)} aria-live="polite">
            Показано {pad(list.length)} / {pad(products.length)}
          </span>
        </div>
      </div>

      <motion.ul layout className={cx(s.grid, filter === 'all' && s.gridAll)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              className={cx(s.cell, filter === 'all' && i === 0 && s.featured)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.25 } }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 6) * 0.03 }}
            >
              <ProductCard product={p} onOpen={onOpen} featured={filter === 'all' && i === 0} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}
