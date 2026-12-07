import { FxElement } from '../../core/base';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { esc } from '../../core/sanitize';
import { hasClippingAncestor } from '../../core/dom';

/**
 * <fx-tooltip> — Dica flutuante ao passar o mouse/focar no elemento.
 *
 * Atributos: content (texto da dica), position (top|bottom|left|right, padrão top).
 * Slot padrão: elemento que dispara a dica.
 */
export class FxTooltip extends FxElement {
  static override styles = css`
    :host {
      position: relative;
      display: inline-flex;
      font-family: var(--fx-font-family);
    }
    .bubble {
      position: absolute;
      background: var(--fx-text-default, #1e293b);
      color: var(--fx-surface-background, #fff);
      font-size: calc(var(--fx-font-size, 14px) - 2px);
      line-height: 1.45;
      padding: var(--fx-space-xs) var(--fx-space-md);
      border-radius: var(--fx-radius-sm);
      box-shadow: var(--fx-shadow-md);
      width: max-content;
      min-width: 60px;
      max-width: var(--fx-tooltip-max-width, 320px);
      white-space: normal;
      text-align: center;
      opacity: 0;
      visibility: hidden;
      transition: opacity var(--fx-motion-duration-fast) var(--fx-motion-easing);
      z-index: var(--fx-z-tooltip, 1300);
      pointer-events: none;
    }
    :host(:hover) .bubble,
    :host(:focus-within) .bubble {
      opacity: 1;
      visibility: visible;
    }
    /* position top (padrão) */
    .bubble { bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%); }
    /* Em contextos com overflow o JS troca para fixed a partir do rect do host. */
    :host([data-fixed]) .bubble { position: fixed; }
    .bubble::after {
      content: '';
      position: absolute;
      top: 100%;
      left: var(--fx-tooltip-arrow-x, 50%);
      transform: translateX(-50%);
      border: 5px solid transparent;
      border-top-color: var(--fx-text-default, #1e293b);
    }
    /* bottom */
    :host([position='bottom']) .bubble { bottom: auto; top: calc(100% + 6px); }
    :host([position='bottom']) .bubble::after { top: auto; bottom: 100%; border-top-color: transparent; border-bottom-color: var(--fx-text-default, #1e293b); }
    /* left */
    :host([position='left']) .bubble {
      right: calc(100% + 6px); left: auto; top: 50%; bottom: auto; transform: translateY(-50%);
    }
    :host([position='left']) .bubble::after {
      top: var(--fx-tooltip-arrow-y, 50%); left: 100%; transform: translateY(-50%);
      border: 5px solid transparent; border-left-color: var(--fx-text-default, #1e293b);
    }
    /* right */
    :host([position='right']) .bubble {
      right: auto; left: calc(100% + 6px); top: 50%; bottom: auto; transform: translateY(-50%);
    }
    :host([position='right']) .bubble::after {
      top: var(--fx-tooltip-arrow-y, 50%); left: auto; right: 100%; transform: translateY(-50%);
      border: 5px solid transparent; border-right-color: var(--fx-text-default, #1e293b);
    }
  `;

  static override get observedAttributes(): string[] {
    return ['content', 'position'];
  }

  /** Texto/conteúdo exibido na dica. Padrão: `''`. */
  get content(): string {
    return this.getAttr('content');
  }
  set content(v: string) {
    this.setAttribute('content', v ?? '');
  }

  /**
   * Posição da bolha em relação ao alvo. Padrão: `'top'`.
   * Valores fora de `top|bottom|left|right` caem em `'top'`.
   */
  get position(): string {
    const p = this.getAttr('position');
    return ['top', 'bottom', 'left', 'right'].includes(p) ? p : 'top';
  }
  set position(v: string) {
    this.setAttribute('position', v);
  }

  private _active = false;

  protected override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this._onEnter);
    this.addEventListener('pointerleave', this._onLeave);
    this.addEventListener('focusin', this._onEnter);
    this.addEventListener('focusout', this._onLeave);
    window.addEventListener('scroll', this._onReflow, true);
    window.addEventListener('resize', this._onReflow);
  }

  protected override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this._onEnter);
    this.removeEventListener('pointerleave', this._onLeave);
    this.removeEventListener('focusin', this._onEnter);
    this.removeEventListener('focusout', this._onLeave);
    window.removeEventListener('scroll', this._onReflow, true);
    window.removeEventListener('resize', this._onReflow);
  }

  private _onEnter = (): void => {
    this._active = true;
    this._positionBubble();
  };

  private _onLeave = (): void => {
    this._active = false;
  };

  private _onReflow = (): void => {
    if (this._active) this._positionBubble();
  };

  /**
   * Posiciona a bolha. Por padrão segue o fluxo `absolute` (CSS). Se algum
   * ancestral tiver `overflow` que recortaria a dica, troca para
   * `position: fixed` com coordenadas calculadas a partir do rect do host —
   * imune ao clipping e sem tocar no layout de elementos externos.
   */
  private _positionBubble(): void {
    const bubble = this.root.querySelector<HTMLElement>('.bubble');
    if (!bubble) return;

    if (!hasClippingAncestor(this)) {
      this.removeAttribute('data-fixed');
      bubble.style.left = '';
      bubble.style.top = '';
      bubble.style.right = '';
      bubble.style.bottom = '';
      bubble.style.transform = '';
      bubble.style.removeProperty('--fx-tooltip-arrow-x');
      bubble.style.removeProperty('--fx-tooltip-arrow-y');
      return;
    }

    this.setAttribute('data-fixed', '');
    const anchor = this.getBoundingClientRect();
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const gap = 6;
    const margin = 8;

    let left = 0;
    let top = 0;
    switch (this.position) {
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
    bubble.style.right = 'auto';
    bubble.style.bottom = 'auto';
    bubble.style.transform = 'none';

    // Seta aponta para o centro do alvo (mesmo depois do clamp).
    const centerX = anchor.left + anchor.width / 2;
    const centerY = anchor.top + anchor.height / 2;
    bubble.style.setProperty('--fx-tooltip-arrow-x', `${Math.round(Math.max(12, Math.min(centerX - left, bw - 12)))}px`);
    bubble.style.setProperty('--fx-tooltip-arrow-y', `${Math.round(Math.max(12, Math.min(centerY - top, bh - 12)))}px`);
  }

  protected override render(): void {
    const content = this.getAttr('content');
    this.setTemplate(`
      <slot></slot>
      <span class="bubble" part="bubble" role="tooltip">${esc(content)}</span>
    `);
  }
}

export function defineFxTooltip(): typeof FxTooltip {
  return defineElement('fx-tooltip', FxTooltip);
}
