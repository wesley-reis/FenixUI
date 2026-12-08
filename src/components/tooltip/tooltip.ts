import { FxElement } from '../../core/base';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { isDomAvailable } from '../../core/dom';
import {
  copyTooltipVars,
  createTooltipBubble,
  ensureTooltipLayer,
  linkTooltipAria,
  normalizeTooltipPlacement,
  positionTooltipBubble,
  releaseTooltipLayer,
  TOOLTIP_VISIBLE_CLASS,
} from '../../core/floating';

/**
 * <fx-tooltip> — Dica flutuante ao passar o mouse/focar no elemento.
 *
 * Atributos: content (texto da dica), position (top|bottom|left|right, padrão top).
 * Slot padrão: elemento que dispara a dica.
 *
 * A bolha NÃO é renderizada dentro do Shadow DOM: ela vive na camada
 * compartilhada do `<body>` (`#fx-tooltip-layer`, ver `src/core/floating.ts`),
 * a mesma usada pela diretiva `fx-tooltip`. Assim a dica nunca é recortada por
 * um ancestral com `overflow` e nunca "descola" do alvo por causa de
 * `transform`/`filter`/`contain` no caminho.
 *
 * Estilização: variáveis `--fx-tooltip-*`. O antigo `::part(bubble)` não se
 * aplica mais (a bolha está fora da shadow tree), mas as variáveis declaradas
 * no próprio `<fx-tooltip>` são copiadas para a bolha — então
 * `<fx-tooltip style="--fx-tooltip-max-width: 420px">` continua funcionando.
 */
export class FxTooltip extends FxElement {
  static override styles = css`
    :host {
      display: inline-flex;
      font-family: var(--fx-font-family);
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
    return normalizeTooltipPlacement(this.getAttr('position'));
  }
  set position(v: string) {
    this.setAttribute('position', v);
  }

  private _bubble: HTMLSpanElement | null = null;
  private _visible = false;

  protected override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this._onEnter);
    this.addEventListener('pointerleave', this._onLeave);
    this.addEventListener('focusin', this._onEnter);
    this.addEventListener('focusout', this._onLeave);
    window.addEventListener('scroll', this._onReflow, true);
    window.addEventListener('resize', this._onReflow);
    this._mountBubble();
  }

  protected override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this._onEnter);
    this.removeEventListener('pointerleave', this._onLeave);
    this.removeEventListener('focusin', this._onEnter);
    this.removeEventListener('focusout', this._onLeave);
    window.removeEventListener('scroll', this._onReflow, true);
    window.removeEventListener('resize', this._onReflow);
    this._hide();
    this._unmountBubble();
  }

  protected override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    // A bolha vive FORA do shadow root, então o re-render do FxElement não a
    // alcança: conteúdo/posição precisam ser ressincronizados na mão.
    if (!isDomAvailable()) return;
    if (name === 'content') this._syncContent();
    else if (name === 'position' && this._visible) this._place();
  }

  private _onEnter = (): void => {
    this._show();
  };

  private _onLeave = (): void => {
    this._hide();
  };

  private _onReflow = (): void => {
    if (this._visible) this._place();
  };

  /** Mantém o texto da bolha em sincronia com o atributo `content`. */
  private _syncContent(): void {
    if (!this.isConnected) return;
    this._mountBubble();
    const bubble = this._bubble;
    if (bubble) bubble.textContent = this.content;
  }

  /** Cria a bolha no layer (ou atualiza o texto, se ela já existe). */
  private _mountBubble(): void {
    if (!isDomAvailable() || !this.isConnected) return;

    const content = this.content;
    if (!content) {
      this._unmountBubble();
      return;
    }
    if (this._bubble) {
      this._bubble.textContent = content;
      return;
    }

    const layer = ensureTooltipLayer();
    if (!layer) return;

    const bubble = createTooltipBubble(normalizeTooltipPlacement(this.getAttr('position')));
    bubble.textContent = content;
    layer.appendChild(bubble);
    this._bubble = bubble;
  }

  /** Remove a bolha do layer e libera o layer quando ele fica vazio. */
  private _unmountBubble(): void {
    if (this._bubble) {
      this._bubble.remove();
      this._bubble = null;
    }
    this._visible = false;
    linkTooltipAria(this, null);
    releaseTooltipLayer();
  }

  private _show(): void {
    this._mountBubble();
    const bubble = this._bubble;
    if (!bubble) return;

    copyTooltipVars(this, bubble);
    this._place();
    this._visible = true;
    bubble.classList.add(TOOLTIP_VISIBLE_CLASS);
    linkTooltipAria(this, bubble.id);
  }

  private _hide(): void {
    this._visible = false;
    this._bubble?.classList.remove(TOOLTIP_VISIBLE_CLASS);
    linkTooltipAria(this, null);
  }

  /** Reposiciona a bolha a partir do rect atual do host (viewport). */
  private _place(): void {
    const bubble = this._bubble;
    if (!bubble) return;
    positionTooltipBubble({
      bubble,
      anchor: this.getBoundingClientRect(),
      position: normalizeTooltipPlacement(this.getAttr('position')),
    });
  }

  protected override render(): void {
    // Só o slot vive no shadow root: a bolha é renderizada no layer do <body>.
    this.setTemplate('<slot></slot>');
  }
}

export function defineFxTooltip(): typeof FxTooltip {
  return defineElement('fx-tooltip', FxTooltip);
}
