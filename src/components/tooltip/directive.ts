/**
 * Diretiva fx-tooltip — Aplica tooltip em qualquer elemento HTML.
 *
 * Uso:
 *   <div fx-tooltip="Texto simples">Div com tooltip</div>
 *   <button fx-tooltip="Clique" fx-tooltip-position="bottom">Botão</button>
 *   <span fx-tooltip="<strong>HTML</strong>" fx-tooltip-html>Texto</span>
 *
 * Atributos:
 *   fx-tooltip           — Conteúdo do tooltip (texto ou HTML)
 *   fx-tooltip-position  — Posição: top | bottom | left | right (padrão: top)
 *   fx-tooltip-html      — Se presente, trata o conteúdo como HTML
 */

import { isDomAvailable } from '../../core/dom';

export interface FxTooltipConfig {
  position: 'top' | 'bottom' | 'left' | 'right';
  html: boolean;
}

const DEFAULT_CONFIG: FxTooltipConfig = {
  position: 'top',
  html: false,
};

const TOOLTIP_GAP = 6;
const VIEWPORT_MARGIN = 8;
const TOOLTIP_LAYER_ID = 'fx-tooltip-layer';

/**
 * Layer único no <body> onde as bolhas vivem.
 *
 * Fica fora de qualquer ancestral com `overflow` e de contextos de empilhamento
 * do alvo — por isso a dica nunca é recortada nem altera o layout/posição do
 * elemento em que a diretiva foi aplicada (ex.: um ícone).
 */
function getTooltipLayer(): HTMLElement {
  let layer = document.getElementById(TOOLTIP_LAYER_ID);
  if (!layer) {
    layer = document.createElement('div');
    layer.id = TOOLTIP_LAYER_ID;
    layer.setAttribute('data-fx-tooltip-layer', '');
    const s = layer.style;
    s.position = 'fixed';
    s.inset = '0';
    s.pointerEvents = 'none';
    s.zIndex = 'var(--fx-z-tooltip, 1300)';
    (document.body ?? document.documentElement).appendChild(layer);
  }
  return layer;
}

/**
 * Classe que gerencia o comportamento de tooltip em um elemento.
 */
class TooltipBehavior {
  private element: HTMLElement;
  private tooltipElement: HTMLSpanElement | null = null;
  private config: FxTooltipConfig;
  private showTimeout: number | null = null;
  private hideTimeout: number | null = null;
  private visible = false;

  constructor(element: HTMLElement) {
    this.element = element;
    this.config = this.parseConfig();
    this.init();
  }

  private parseConfig(): FxTooltipConfig {
    const position = this.element.getAttribute('fx-tooltip-position') as FxTooltipConfig['position'];
    return {
      position: position && ['top', 'bottom', 'left', 'right'].includes(position) ? position : DEFAULT_CONFIG.position,
      html: this.element.hasAttribute('fx-tooltip-html'),
    };
  }

  private init(): void {
    // NÃO altera o elemento-alvo (nada de `element.style.position`): a bolha
    // vive num layer no <body>. Aplicar a diretiva nunca move o elemento —
    // é isso que mantém o ícone/botão exatamente onde estava.
    this.createTooltipElement();
    this.element.addEventListener('mouseenter', this.show);
    this.element.addEventListener('mouseleave', this.hide);
    this.element.addEventListener('focus', this.show);
    this.element.addEventListener('blur', this.hide);
    window.addEventListener('scroll', this.reposition, true);
    window.addEventListener('resize', this.reposition);
  }

  private createTooltipElement(): void {
    const content = this.element.getAttribute('fx-tooltip');
    if (!content) return;
    this.tooltipElement = document.createElement('span');
    this.tooltipElement.setAttribute('role', 'tooltip');
    this.tooltipElement.setAttribute('data-fx-tooltip', '');
    this.tooltipElement.className = `fx-tooltip-bubble fx-tooltip-${this.config.position}`;
    if (this.config.html) {
      this.tooltipElement.innerHTML = content;
    } else {
      this.tooltipElement.textContent = content;
    }
    getTooltipLayer().appendChild(this.tooltipElement);
  }

  private show = (): void => {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    this.showTimeout = window.setTimeout(() => {
      if (!this.tooltipElement) return;
      this.positionBubble();
      this.tooltipElement.classList.add('fx-tooltip-visible');
      this.visible = true;
    }, 100);
  };

  private hide = (): void => {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = null;
    }
    this.hideTimeout = window.setTimeout(() => {
      if (this.tooltipElement) {
        this.tooltipElement.classList.remove('fx-tooltip-visible');
      }
      this.visible = false;
    }, 50);
  };

  /** Reposiciona enquanto visível (scroll interno, resize). */
  private reposition = (): void => {
    if (this.visible) this.positionBubble();
  };

  /**
   * Posiciona a bolha com `position: fixed` a partir do rect do alvo.
   *
   * A bolha vive no layer do <body>, então coordenadas fixas são relativas à
   * viewport e ignoram qualquer `overflow` do ancestral — e o elemento-alvo
   * permanece intocado (nada de `position: relative` injetado).
   */
  private positionBubble(): void {
    const bubble = this.tooltipElement;
    if (!bubble) return;
    const anchor = this.element.getBoundingClientRect();
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const gap = TOOLTIP_GAP;
    const margin = VIEWPORT_MARGIN;

    let left = 0;
    let top = 0;
    switch (this.config.position) {
      case 'bottom':
        left = anchor.left + anchor.width / 2 - bw / 2;
        top = anchor.bottom + gap;
        break;
      case 'left':
        left = anchor.left - gap - bw;
        top = anchor.top + anchor.height / 2 - bh / 2;
        break;
      case 'right':
        left = anchor.right + gap;
        top = anchor.top + anchor.height / 2 - bh / 2;
        break;
      case 'top':
      default:
        left = anchor.left + anchor.width / 2 - bw / 2;
        top = anchor.top - gap - bh;
        break;
    }

    // Mantém a bolha dentro da viewport.
    left = Math.max(margin, Math.min(left, window.innerWidth - bw - margin));
    top = Math.max(margin, Math.min(top, window.innerHeight - bh - margin));

    bubble.style.left = `${Math.round(left)}px`;
    bubble.style.top = `${Math.round(top)}px`;

    // Seta aponta para o centro do alvo (mesmo após o clamp).
    const centerX = anchor.left + anchor.width / 2;
    const centerY = anchor.top + anchor.height / 2;
    bubble.style.setProperty('--fx-tooltip-arrow-x', `${Math.round(Math.max(12, Math.min(centerX - left, bw - 12)))}px`);
    bubble.style.setProperty('--fx-tooltip-arrow-y', `${Math.round(Math.max(12, Math.min(centerY - top, bh - 12)))}px`);
  }

  public update(): void {
    this.config = this.parseConfig();
    if (this.tooltipElement) {
      this.tooltipElement.remove();
      this.tooltipElement = null;
    }
    this.visible = false;
    this.createTooltipElement();
  }

  public destroy(): void {
    this.element.removeEventListener('mouseenter', this.show);
    this.element.removeEventListener('mouseleave', this.hide);
    this.element.removeEventListener('focus', this.show);
    this.element.removeEventListener('blur', this.hide);
    window.removeEventListener('scroll', this.reposition, true);
    window.removeEventListener('resize', this.reposition);
    if (this.showTimeout) clearTimeout(this.showTimeout);
    if (this.hideTimeout) clearTimeout(this.hideTimeout);
    this.visible = false;
    if (this.tooltipElement) {
      this.tooltipElement.remove();
      this.tooltipElement = null;
    }
  }
}

/**
 * Gerencia todas as instâncias de tooltip no documento.
 */
class FxTooltipManager {
  private static instance: FxTooltipManager | null = null;
  private observer: MutationObserver | null = null;
  private behaviors: Map<HTMLElement, TooltipBehavior> = new Map();
  private injectedStyles: HTMLStyleElement | null = null;

  private constructor() {
    this.injectStyles();
    this.observe();
    this.processExistingElements();
  }

  public static getInstance(): FxTooltipManager {
    if (!FxTooltipManager.instance) {
      FxTooltipManager.instance = new FxTooltipManager();
    }
    return FxTooltipManager.instance;
  }

  /** Quantos tooltips estão ativos agora (0 se a diretiva nunca foi iniciada). */
  public static peekActiveCount(): number {
    return FxTooltipManager.instance?.behaviors.size ?? 0;
  }

  /**
   * Quantos tooltips estão ativamente gerenciados.
   *
   * Deve acompanhar o número de elementos `[fx-tooltip]` no documento: um
   * valor crescente depois de trocar de tela significa comportamento retido
   * (vazamento). Usado nos testes de regressão e no diagnóstico em produção.
   */
  public get activeCount(): number {
    return this.behaviors.size;
  }

  private injectStyles(): void {
    if (document.getElementById('fx-tooltip-directive-styles')) return;
    this.injectedStyles = document.createElement('style');
    this.injectedStyles.id = 'fx-tooltip-directive-styles';
    this.injectedStyles.textContent = getTooltipStyles();
    document.head.appendChild(this.injectedStyles);
  }

  private observe(): void {
    this.observer = new MutationObserver((mutations) => {
      // NÃO processa aqui: enfileira e faz UM passe por frame.
      //
      // O observer escuta `childList + subtree` no <body> inteiro, então numa
      // tela grande (tabela, lista virtualizada) um único gesto do usuário pode
      // gerar dezenas de registros. Processar cada record na hora repete
      // `querySelectorAll` sobre a mesma subárvore várias vezes e trava o
      // main thread. O lote garante no máximo 1 varredura por frame.
      this._pending.added.push(...mutations);
      if (this._flushScheduled) return;
      this._flushScheduled = true;
      const run = () => {
        this._flushHandle = null;
        this._flushScheduled = false;
        const batch = this._pending;
        this._pending = { added: [] };
        // O lote pode disparar DEPOIS do ambiente morrer (teardown do jsdom ao
        // fim de cada arquivo de teste, SSR). Sem DOM não há o que processar —
        // e tocar `HTMLElement` aqui vira um erro NÃO TRATADO que derruba a
        // suíte mesmo com todos os testes verdes.
        if (this.observer === null || !isDomAvailable()) return;
        this._flush(batch.added);
      };
      if (typeof requestAnimationFrame === 'function') {
        this._flushViaRaf = true;
        this._flushHandle = requestAnimationFrame(run);
      } else {
        this._flushViaRaf = false;
        this._flushHandle = setTimeout(run, 0);
      }
    });
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      // `attributeFilter` é o que mantém o custo baixo: o browser só notifica
      // mudanças nestes 3 atributos, e não em qualquer atributo da página.
      attributeFilter: ['fx-tooltip', 'fx-tooltip-position', 'fx-tooltip-html'],
    });
  }

  private _pending: { added: MutationRecord[] } = { added: [] };
  private _flushScheduled = false;
  /** Handle do flush agendado (id de `requestAnimationFrame` ou timer). */
  private _flushHandle: number | ReturnType<typeof setTimeout> | null = null;
  /** `true` quando o handle acima veio de `requestAnimationFrame`. */
  private _flushViaRaf = false;

  /** Cancela o flush agendado — um flush pós-destroy recriaria comportamentos. */
  private _cancelFlush(): void {
    const handle = this._flushHandle;
    this._flushHandle = null;
    if (handle === null) return;
    // Os canceladores são globais: depois do teardown do ambiente podem não
    // existir mais (e um handle pendente de um ambiente morto não faz nada).
    if (this._flushViaRaf) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle as number);
    } else {
      clearTimeout(handle as ReturnType<typeof setTimeout>);
    }
  }

  /** Um passe de verificação sobre todos os registros acumulados. */
  private _flush(records: MutationRecord[]): void {
    // Defesa extra: qualquer caminho que chegue aqui com o ambiente já
    // desmontado sai antes de tocar construtores do browser.
    if (!isDomAvailable()) return;
    // Sets evitam processar o mesmo elemento várias vezes quando ele aparece
    // em mais de um registro (comum com inserções aninhadas).
    const toProcess = new Set<HTMLElement>();
    const toRemove = new Set<HTMLElement>();

    for (const mutation of records) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            toProcess.add(node);
            node.querySelectorAll<HTMLElement>('[fx-tooltip]').forEach((el) => toProcess.add(el));
          }
        });
        // SEMPRE trate as remoções: sem isso, cada elemento que já teve
        // `fx-tooltip` fica preso no Map (elemento + listeners + bubble)
        // mesmo depois de desmontado. Em app grande/uso prolongado isso
        // cresce sem limite.
        mutation.removedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            toRemove.add(node);
            node.querySelectorAll<HTMLElement>('[fx-tooltip]').forEach((el) => toRemove.add(el));
          }
        });
      }
      if (mutation.type === 'attributes' && mutation.target instanceof HTMLElement) {
        const target = mutation.target;
        if (target.hasAttribute('fx-tooltip')) toProcess.add(target);
        else toRemove.add(target);
      }
    }

    // Remoções primeiro: um elemento que saiu e voltou no mesmo frame deve
    // acabar com o comportamento novo, não ser destruído por engano.
    toRemove.forEach((el) => this.removeBehavior(el));
    toProcess.forEach((el) => this.processElement(el));
  }

  private processExistingElements(): void {
    document.querySelectorAll<HTMLElement>('[fx-tooltip]').forEach((el) => this.processElement(el));
  }

  private processElement(element: HTMLElement): void {
    if (!element.hasAttribute('fx-tooltip')) {
      this.removeBehavior(element);
      return;
    }
    if (this.behaviors.has(element)) {
      this.behaviors.get(element)!.update();
    } else {
      this.behaviors.set(element, new TooltipBehavior(element));
    }
  }

  private removeBehavior(element: HTMLElement): void {
    const behavior = this.behaviors.get(element);
    if (behavior) {
      behavior.destroy();
      this.behaviors.delete(element);
    }
  }

  public destroy(): void {
    // Descarta o lote pendente: um flush depois do destroy recriaria
    // comportamentos em elementos já desmontados.
    this._pending.added = [];
    this._flushScheduled = false;
    this._cancelFlush();
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.behaviors.forEach((behavior) => behavior.destroy());
    this.behaviors.clear();
    if (this.injectedStyles) {
      this.injectedStyles.remove();
      this.injectedStyles = null;
    }
    // Remove o layer das bolhas (elas vivem no <body>, fora do alvo).
    document.getElementById(TOOLTIP_LAYER_ID)?.remove();
    FxTooltipManager.instance = null;
  }
}

/**
 * Retorna os estilos CSS para os tooltips.
 */
function getTooltipStyles(): string {
  return /* css */ `
    .fx-tooltip-bubble {
      position: fixed;
      background: var(--fx-text-default, #1e293b);
      color: var(--fx-surface-background, #fff);
      font-family: var(--fx-font-family, system-ui, -apple-system, sans-serif);
      font-size: calc(var(--fx-font-size, 14px) - 2px);
      line-height: 1.45;
      padding: var(--fx-space-xs, 4px) var(--fx-space-md, 12px);
      border-radius: var(--fx-radius-sm, 4px);
      box-shadow: var(--fx-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
      width: max-content;
      min-width: 60px;
      max-width: var(--fx-tooltip-max-width, 320px);
      white-space: normal;
      text-align: center;
      opacity: 0;
      visibility: hidden;
      transition: opacity var(--fx-motion-duration-fast, 150ms) var(--fx-motion-easing, ease);
      z-index: var(--fx-z-tooltip, 1300);
      pointer-events: none;
    }

    .fx-tooltip-bubble.fx-tooltip-visible {
      opacity: 1;
      visibility: visible;
    }

    .fx-tooltip-bubble::after {
      content: '';
      position: absolute;
      border: 5px solid transparent;
    }
    .fx-tooltip-top::after {
      top: 100%;
      left: var(--fx-tooltip-arrow-x, 50%);
      transform: translateX(-50%);
      border-top-color: var(--fx-text-default, #1e293b);
    }
    .fx-tooltip-bottom::after {
      bottom: 100%;
      left: var(--fx-tooltip-arrow-x, 50%);
      transform: translateX(-50%);
      border-bottom-color: var(--fx-text-default, #1e293b);
    }
    .fx-tooltip-left::after {
      left: 100%;
      top: var(--fx-tooltip-arrow-y, 50%);
      transform: translateY(-50%);
      border-left-color: var(--fx-text-default, #1e293b);
    }
    .fx-tooltip-right::after {
      right: 100%;
      top: var(--fx-tooltip-arrow-y, 50%);
      transform: translateY(-50%);
      border-right-color: var(--fx-text-default, #1e293b);
    }
  `;
}

/**
 * Inicializa a diretiva fx-tooltip.
 * Deve ser chamado uma vez na aplicação.
 *
 * @example
 * import { defineFxTooltipDirective } from '@wrrdev/fenix-ui/tooltip';
 * defineFxTooltipDirective();
 */
export function defineFxTooltipDirective(): void {
  if (typeof window === 'undefined') return;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      FxTooltipManager.getInstance();
    });
  } else {
    FxTooltipManager.getInstance();
  }
}

/**
 * Quantos tooltips a diretiva mantém vivos agora.
 *
 * Deve igualar o nº de elementos `[fx-tooltip]` no documento. Se crescer após
 * trocar de tela, há comportamento retido (vazamento). Pensado para diagnóstico
 * em produção e para os testes de regressão.
 */
export function fxTooltipActiveCount(): number {
  return FxTooltipManager.peekActiveCount();
}

/**
 * Destrói a diretiva fx-tooltip e limpa todos os recursos.
 */
export function destroyFxTooltipDirective(): void {
  FxTooltipManager.getInstance().destroy();
}

