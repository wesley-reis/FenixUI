import { FxElement } from '../../core/base';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';

/**
 * <fx-accordion-header> — Cabeçalho personalizável de um <fx-accordion-panel>.
 *
 * Permite usar HTML livre (badges, botões, ícones, etc.) no título do painel
 * sem que as tags sejam escapadas/exibidas como texto.
 *
 * Uso:
 *   <fx-accordion-panel>
 *     <fx-accordion-header>
 *       <div class="monark"><p>Teste</p><span>Novo</span></div>
 *     </fx-accordion-header>
 *     Conteúdo do painel…
 *   </fx-accordion-panel>
 *
 * Se não houver <fx-accordion-header>, o <fx-accordion-panel> mantém o
 * comportamento atual: atributo `header` (texto escapado) ou slot "header".
 */
export class FxAccordionHeader extends FxElement {
  static override styles = css`
    :host {
      display: none; /* Escondido: o conteúdo é injetado pelo painel via innerHTML */
      width: 100%;
    }
  `;

  protected override render(): void {
    this.setTemplate(`<slot></slot>`);
  }
}

export function defineFxAccordionHeader(): typeof FxAccordionHeader {
  return defineElement('fx-accordion-header', FxAccordionHeader);
}
