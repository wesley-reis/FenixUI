import { describe, it, expect, afterEach, vi } from 'vitest';
import { hasFixedContainingBlockAncestor, isDomAvailable } from './dom';

const realGetComputedStyle = window.getComputedStyle.bind(window);

/**
 * jsdom não computa `transform`/`filter`/`contain` de forma confiável, então a
 * resposta do `getComputedStyle` do elemento sob teste é fixada — o restante da
 * árvore continua usando o getComputedStyle real.
 */
const NEUTRAL = {
  transform: 'none',
  filter: 'none',
  backdropFilter: 'none',
  perspective: 'none',
  contain: 'none',
  contentVisibility: 'visible',
  containerType: 'normal',
  willChange: 'auto',
};

function stubComputed(target: Element, style: Record<string, string>): void {
  vi.stubGlobal('getComputedStyle', (node: Element) =>
    node === target
      ? ({ ...NEUTRAL, ...style } as unknown as CSSStyleDeclaration)
      : realGetComputedStyle(node),
  );
}

describe('hasFixedContainingBlockAncestor', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('não acusa nada em contexto limpo', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    expect(hasFixedContainingBlockAncestor(el)).toBe(false);
    el.remove();
  });

  it('acusa transform (inclusive translate(0))', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);

    stubComputed(el, { transform: 'translate(0px, 0px)' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);

    stubComputed(el, { transform: 'scale(0.96)' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);
    el.remove();
  });

  it('acusa filter e backdrop-filter', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);

    stubComputed(el, { filter: 'blur(2px)' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);

    stubComputed(el, { backdropFilter: 'blur(3px)' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);
    el.remove();
  });

  it('acusa contain: paint|layout|strict|content', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);

    for (const contain of ['paint', 'layout', 'strict', 'content']) {
      stubComputed(el, { contain });
      expect(hasFixedContainingBlockAncestor(el)).toBe(true);
    }
    el.remove();
  });

  it('acusa content-visibility, container-type e will-change', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);

    stubComputed(el, { contentVisibility: 'auto' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);

    stubComputed(el, { containerType: 'size' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);

    stubComputed(el, { willChange: 'transform' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);
    el.remove();
  });

  it('sobe a árvore: ancestral transformado também conta', () => {
    const parent = document.createElement('div');
    const el = document.createElement('span');
    parent.appendChild(el);
    document.body.appendChild(parent);

    stubComputed(parent, { transform: 'translateX(10px)' });
    expect(hasFixedContainingBlockAncestor(el)).toBe(true);

    el.remove();
    parent.remove();
  });

  it('é seguro sem elemento e sem DOM', () => {
    expect(hasFixedContainingBlockAncestor(null)).toBe(false);
    expect(isDomAvailable()).toBe(true);
  });
});
