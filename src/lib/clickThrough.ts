import type { MouseEvent } from 'react';

/**
 * onClick for a whole row or card. Pair it with a real link or button inside, for keyboard users.
 */
export function clickThrough(open: () => void) {
  return (e: MouseEvent) => {
    const target = e.target as Element;
    if (!e.currentTarget.contains(target) || target.closest('a, button')) return;
    if (window.getSelection()?.toString()) return;
    open();
  };
}
