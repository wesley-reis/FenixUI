import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import './index';
import { defineFxTooltipDirective, destroyFxTooltipDirective, fxTooltipActiveCount } from './directive';

const LAYER_ID = 'fx-tooltip-layer';
const LAYER_STYLE_ID = 'fx-tooltip-layer-style';

/** Rect de viewport falso — o jsdom não calcula layout. */
function makeRect(overrides: Partial<DOMRect> = {}): DOMRect {
  const base = {
    x: 10,
    y: 10,
    top: 10,
    left: 10,
    right: 60,
    bottom: 26,
    width: 50,
    height: 16,
  };
  return { ...base, ...overrides, toJSON: () => ({}) } as unknown as DOMRect;
}

describe('fx-tooltip (componente)', () => {
  afterEach(() => {
    document.querySelectorAll('fx-tooltip').forEach((el) => el.remove());
    document.getElementById(LAYER_ID)?.remove();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('registra e renderiza o conteúdo no layer do body (fora do shadow)', () => {
    expect(customElements.get('fx-tooltip')).toBeDefined();

    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Ajuda aqui');
    document.body.appendChild(el);

    const bubble = document.querySelector('.fx-tooltip-bubble');
    expect(bubble).toBeTruthy();
    expect(bubble!.textContent).toBe('Ajuda aqui');
    expect(bubble!.parentElement?.id).toBe(LAYER_ID);
    // O Shadow DOM guarda apenas o slot: nada de bolha lá dentro.
    expect(el.shadowRoot!.querySelector('.bubble')).toBeNull();
    expect(el.shadowRoot!.querySelector('.fx-tooltip-bubble')).toBeNull();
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

    const bubble = document.querySelector('.fx-tooltip-bubble');
    expect(bubble!.textContent).toBe('Dica tipada');

    // Valor inválido cai no padrão 'top'.
    el.setAttribute('position', 'diagonal');
    expect(el.position).toBe('top');

    el.remove();
  });

  it('posiciona a bolha com coordenadas fixed mesmo dentro de overflow:hidden', () => {
    // O recorte do card/scroll container é o caso que motivou a camada:
    // a bolha não é filha do alvo, então o overflow não a alcança.
    const parent = document.createElement('div');
    parent.style.overflow = 'hidden';
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Dentro do card');
    parent.appendChild(el);
    document.body.appendChild(parent);

    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(makeRect());
    el.dispatchEvent(new Event('pointerenter'));

    const bubble = document.querySelector<HTMLElement>('.fx-tooltip-bubble')!;
    expect(bubble.parentElement?.id).toBe(LAYER_ID);
    expect(parent.contains(bubble)).toBe(false);
    expect(bubble.style.left).not.toBe('');
    expect(bubble.style.top).not.toBe('');
    expect(bubble.classList.contains('fx-tooltip-visible')).toBe(true);

    el.remove();
    parent.remove();
  });

  it('não altera o estilo do próprio host (regressão do ícone/botão)', () => {
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Normal');
    document.body.appendChild(el);

    el.dispatchEvent(new Event('pointerenter'));

    // A dica não injeta `position` no alvo — quem se posiciona é a bolha.
    expect(el.style.position).toBe('');
    expect(el.hasAttribute('data-fixed')).toBe(false);
    el.remove();
  });

  it('sincroniza o texto da bolha quando content muda (e remove se esvaziar)', () => {
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Primeiro');
    document.body.appendChild(el);

    el.setAttribute('content', 'Segundo');
    expect(document.querySelector('.fx-tooltip-bubble')!.textContent).toBe('Segundo');

    el.setAttribute('content', '');
    expect(document.querySelector('.fx-tooltip-bubble')).toBeNull();
    el.remove();
  });

  it('troca para o lado oposto (flip) quando não cabe acima do alvo', () => {
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'No topo da tela');
    document.body.appendChild(el);

    // `top: 2` não comporta a bolha acima (o margin mínimo é 8px).
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(makeRect({ top: 2, bottom: 18, y: 2 }));
    el.dispatchEvent(new Event('pointerenter'));

    const bubble = document.querySelector<HTMLElement>('.fx-tooltip-bubble')!;
    expect(bubble.classList.contains('fx-tooltip-bottom')).toBe(true);
    expect(bubble.classList.contains('fx-tooltip-top')).toBe(false);
    el.remove();
  });

  it('remove a bolha e o layer ao desconectar', () => {
    const el = document.createElement('fx-tooltip');
    el.setAttribute('content', 'Some com o host');
    document.body.appendChild(el);
    expect(document.querySelector('.fx-tooltip-bubble')).toBeTruthy();

    el.remove();
    expect(document.querySelector('.fx-tooltip-bubble')).toBeNull();
    expect(document.getElementById(LAYER_ID)).toBeNull();
  });
});

describe('fx-tooltip (diretiva)', () => {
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
        expect(document.querySelector('.fx-tooltip-bubble')?.parentElement?.id).toBe(LAYER_ID);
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
        expect(bubble!.parentElement?.id).toBe(LAYER_ID);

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

  it('destroy remove o layer, o style e zera a contagem de ativos', () => {
    const el = document.createElement('div');
    el.setAttribute('fx-tooltip', 'Vai sumir no destroy');
    document.body.appendChild(el);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(document.getElementById(LAYER_ID)).toBeTruthy();
        expect(document.getElementById(LAYER_STYLE_ID)).toBeTruthy();
        expect(fxTooltipActiveCount()).toBe(1);

        destroyFxTooltipDirective();

        expect(document.getElementById(LAYER_ID)).toBeNull();
        expect(document.getElementById(LAYER_STYLE_ID)).toBeNull();
        expect(fxTooltipActiveCount()).toBe(0);
        resolve();
      }, 50);
    });
  });
});
