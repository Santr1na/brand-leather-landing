import { Arrow } from '../components/ui/Icon';
import { Media } from '../components/ui/Media';
import { article, categoryById, formatPrice, productImage, type Product } from '../data/products';
import { cx } from '../lib/cx';
import s from './ProductCard.module.css';

const statusLabel = { new: 'Новинка', preorder: 'Предзаказ' } as const;

export function ProductCard({ product: p, onOpen, featured }: { product: Product; onOpen: (p: Product) => void; featured?: boolean }) {
  const sizes = featured
    ? '(max-width: 1023px) 100vw, 50vw'
    : '(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw';

  return (
    <article className={cx(s.card, featured && s.featured)}>
      <div className={s.visual}>
        <Media name={productImage(p, featured ? 3 : 1)} alt={`${p.name} «${p.model}», ${p.color.toLowerCase()}`} ratio="4 / 5" sizes={sizes} className={s.media} />
        <Media name={productImage(p, 2)} alt="" ratio="4 / 5" sizes={sizes} className={cx(s.media, s.hover)} />
        <div className={s.tags}>
          <span className="mono-s">Object / {p.id}</span>
          {p.status && <span className={cx('mono-s', s.status)}>{statusLabel[p.status]}</span>}
        </div>
        <span className={s.plus} aria-hidden="true">
          <Arrow dir="up-right" size={12} />
        </span>
      </div>

      <div className={s.info}>
        <div className={s.row}>
          <h3 className={s.name}>
            {p.name}
            <span className={s.model}> «{p.model}»</span>
          </h3>
          <p className={cx(s.price, p.price == null && s.onRequest)}>{formatPrice(p)}</p>
        </div>
        <p className={cx('mono-s muted', s.specs)}>
          <span>{article(p)}</span>
          <span>{p.material}</span>
          <span className={s.cat}>{categoryById(p.category).label}</span>
        </p>
        <button type="button" className={cx('mono-s', s.view)} onClick={() => onOpen(p)} aria-haspopup="dialog">
          <span>Смотреть</span>
          <span className="visually-hidden">
            {' '}
            {p.name} «{p.model}»
          </span>
          <Arrow size={12} />
        </button>
      </div>
    </article>
  );
}
