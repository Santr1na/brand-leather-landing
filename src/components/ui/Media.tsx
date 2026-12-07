import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cx';
import s from './Media.module.css';

const BASE = import.meta.env.BASE_URL;
const WIDTHS = [640, 1280, 1920] as const;

export const imageUrl = (name: string, w: (typeof WIDTHS)[number] = 1280) => `${BASE}images/${name}-${w}.webp`;

interface Props {
  /** Имя из реестра src/data/media.ts, напр. "hero/hero-main" */
  name: string;
  alt: string;
  /** CSS aspect-ratio. Без него блок занимает высоту родителя */
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  position?: string;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
}

/**
 * Адаптивное изображение с зарезервированной пропорцией.
 * Если файл отсутствует, показывает нейтральную заглушку с подписью,
 * чтобы композиция не разрушалась.
 */
export function Media({ name, alt, ratio, sizes = '100vw', priority, fit = 'cover', position, className, imgClassName, style }: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete) setState(img.naturalWidth ? 'loaded' : 'error');
  }, []);

  return (
    <div
      className={cx(s.media, !ratio && s.fill, className)}
      style={{ ...(ratio ? { aspectRatio: ratio } : null), ...style }}
      data-state={state}
    >
      {state === 'error' ? (
        <div className={s.fallback} role="img" aria-label={alt}>
          <span className="mono-s">IMG / {name}</span>
          <span className="mono-s">{ratio ?? 'FILL'}</span>
        </div>
      ) : (
        <img
          ref={ref}
          className={cx(s.img, imgClassName)}
          src={imageUrl(name)}
          srcSet={WIDTHS.map((w) => `${imageUrl(name, w)} ${w}w`).join(', ')}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          draggable={false}
          style={{ objectFit: fit, objectPosition: position }}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
    </div>
  );
}
