import { afterEach, describe, expect, it, vi } from 'vitest';
import { clickThrough } from './clickThrough';

const row = document.createElement('div');
row.innerHTML = '<span id="text">Acme</span><button><i id="icon"></i></button><a href="#">site</a>';
const portalled = document.createElement('div');
document.body.append(row, portalled);

function click(target: Element) {
  const open = vi.fn();
  // React bubbles events from portals (menus) to the row, so target can sit outside it.
  clickThrough(open)({ target, currentTarget: row } as unknown as Parameters<
    ReturnType<typeof clickThrough>
  >[0]);
  return open.mock.calls.length;
}

afterEach(() => vi.restoreAllMocks());

describe('clickThrough', () => {
  it('opens when the row itself is clicked', () => {
    expect(click(row.querySelector('#text')!)).toBe(1);
  });
  it('leaves buttons and links to do their own job', () => {
    expect(click(row.querySelector('#icon')!)).toBe(0);
    expect(click(row.querySelector('a')!)).toBe(0);
  });
  it('ignores clicks from a menu rendered outside the row', () => {
    expect(click(portalled)).toBe(0);
  });
  it('does not navigate away while text is being selected', () => {
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'Acme' } as Selection);
    expect(click(row.querySelector('#text')!)).toBe(0);
  });
});
