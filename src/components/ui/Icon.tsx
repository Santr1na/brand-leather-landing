/** Минимальный набор иконок: только стрелки и закрытие. */
type Dir = 'right' | 'up-right' | 'left' | 'up' | 'down';

const rot: Record<Dir, number> = { right: 0, 'up-right': -45, left: 180, up: -90, down: 90 };

export function Arrow({ dir = 'right', size = 14 }: { dir?: Dir; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ transform: `rotate(${rot[dir]}deg)` }}
    >
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
    </svg>
  );
}

export function Close({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

export function PlusMinus({ open, size = 12 }: { open: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M0 6h12" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M6 0v12"
        stroke="currentColor"
        strokeWidth="1.25"
        style={{ transform: open ? 'scaleY(0)' : 'none', transformOrigin: 'center', transition: 'transform .3s' }}
      />
    </svg>
  );
}
