import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import './index';
import { defineFxTooltipDirective, destroyFxTooltipDirective } from './directive';

describe('fx-tooltip', () => {
  it('registra e renderiza o conteúdo', () => {
    expect(customElements.get('fx-tooltip')).toBeDefined();
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Ajuda aqui');
    document.body.appendChild(el);
    expect(el.shadowRoot!.innerHTML).toContain('Ajuda aqui');
    el.remove();
  });

  it('expõe acessores tipados content/position (padrão dos demais componentes)', () => {
    const el = document.createElement('fx-tooltip');
    document.body.appendChild(el);

    // Padrões.
    expect(el.content).toBe('');
    expect(el.position).toBe('top');

    // Setter reflete no atributo e o getter lê de volta.
    el.content = 'Dica tipada';
    el.position = 'bottom';
    expect(el.getAttribute('content')).toBe('Dica tipada');
    expect(el.getAttribute('position')).toBe('bottom');
    expect(el.content).toBe('Dica tipada');
    expect(el.position).toBe('bottom');
    expect(el.shadowRoot!.innerHTML).toContain('Dica tipada');

    // Valor inválido cai no padrão 'top'.
    el.setAttribute('position', 'diagonal');
    expect(el.position).toBe('top');

    el.remove();
  });

  it('mantém o modo absoluto quando não há overflow ao redor', () => {
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Normal');
    document.body.appendChild(el);

    el.dispatchEvent(new Event('pointerenter'));

    expect(el.hasAttribute('data-fixed')).toBe(false);
    const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
    expect(bubble.style.left).toBe('');
    el.remove();
  });

  it('troca para fixed quando um ancestral tem overflow:hidden (imune ao clipping)', () => {
    // jsdom não computa overflow de forma confiável: fixamos a resposta para
    // o ancestral e delegamos o restante ao getComputedStyle real.
    const real = window.getComputedStyle.bind(window);
    const parent = document.createElement('div');
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Dentro do card');
    parent.appendChild(el);
    document.body.appendChild(parent);

    vi.stubGlobal('getComputedStyle', (node: Element) =>
      node === parent
        ? ({ overflow: 'hidden', overflowX: 'hidden', overflowY: 'hidden' } as unknown as CSSStyleDeclaration)
        : real(node),
    );

    el.dispatchEvent(new Event('pointerenter'));

    expect(el.hasAttribute('data-fixed')).toBe(true);
    const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
    expect(bubble.style.left).not.toBe('');
    expect(bubble.style.top).not.toBe('');

    vi.unstubAllGlobals();
    el.remove();
    parent.remove();
  });
});

describe('fx-tooltip directive', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    defineFxTooltipDirective();
  });

  afterEach(() => {
    destroyFxTooltipDirective();
    document.body.innerHTML = '';
  });

  it('cria tooltip em elemento com atributo fx-tooltip', () => {
    const el = document.createElement('div');
    el.setAttribute('fx-tooltip', 'Texto do tooltip');
    document.body.appendChild(el);

    // Força o observer a processar
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const bubble = document.querySelector('.fx-tooltip-bubble');
        expect(bubble).toBeTruthy();
        expect(bubble?.textContent).toBe('Texto do tooltip');
        resolve();
      }, 50);
    });
  });

  it('cria tooltip com posição bottom', () => {
    const el = document.createElement('button');
    el.setAttribute('fx-tooltip', 'Clique aqui');
    el.setAttribute('fx-tooltip-position', 'bottom');
    document.body.appendChild(el);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const bubble = document.querySelector('.fx-tooltip-bubble');
        expect(bubble).toBeTruthy();
        expect(bubble?.classList.contains('fx-tooltip-bottom')).toBe(true);
        resolve();
      }, 50);
    });
  });

  it('cria tooltip com HTML quando fx-tooltip-html está presente', () => {
    const el = document.createElement('span');
    el.setAttribute('fx-tooltip', '<strong>HTML</strong> personalizado');
    el.setAttribute('fx-tooltip-html', '');
    document.body.appendChild(el);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const bubble = document.querySelector('.fx-tooltip-bubble');
        expect(bubble).toBeTruthy();
        expect(bubble?.innerHTML).toContain('<strong>HTML</strong>');
        resolve();
      }, 50);
    });
  });

  it('remove tooltip quando atributo fx-tooltip é removido', () => {
    const el = document.createElement('div');
    el.setAttribute('fx-tooltip', 'Texto');
    document.body.appendChild(el);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(document.querySelector('.fx-tooltip-bubble')).toBeTruthy();
        el.removeAttribute('fx-tooltip');
        setTimeout(() => {
          expect(document.querySelector('.fx-tooltip-bubble')).toBeFalsy();
          resolve();
        }, 50);
      }, 50);
    });
  });

  it('NÃO altera a posição/estilo do elemento-alvo (regressão do ícone)', () => {
    const icon = document.createElement('span');
    icon.className = 'fx-icon';
    icon.setAttribute('fx-tooltip', 'Dica no ícone');
    document.body.appendChild(icon);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // A diretiva não injeta mais `position: relative` no alvo.
        expect(icon.style.position).toBe('');
        // E a bolha vive fora do alvo (layer no body), não como filho.
        expect(icon.querySelector('.fx-tooltip-bubble')).toBeFalsy();
        expect(document.querySelector('.fx-tooltip-bubble')?.parentElement?.id).toBe('fx-tooltip-layer');
        resolve();
      }, 50);
    });
  });

  it('posiciona a bolha com fixed no body mesmo dentro de overflow:hidden', () => {
    const parent = document.createElement('div');
    parent.style.overflow = 'hidden';
    const el = document.createElement('div');
    el.setAttribute('fx-tooltip', 'Dentro do card');
    parent.appendChild(el);
    document.body.appendChild(parent);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const bubble = document.querySelector<HTMLElement>('.fx-tooltip-bubble');
        expect(bubble).toBeTruthy();
        expect(bubble!.parentElement?.id).toBe('fx-tooltip-layer');

        el.dispatchEvent(new Event('mouseenter'));
        setTimeout(() => {
          expect(bubble!.classList.contains('fx-tooltip-visible')).toBe(true);
          expect(bubble!.style.left).not.toBe('');
          expect(bubble!.style.top).not.toBe('');
          resolve();
        }, 150);
      }, 60);
    });
  });
});
