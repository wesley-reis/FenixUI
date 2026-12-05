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
      /* O painel projeta este elemento via slot nomeado dentro do botão do
         cabeçalho. display:contents não cria caixa própria: os filhos
         participam do layout do cabeçalho como se fossem diretos. Como o
         elemento segue no light DOM, o CSS do documento (Tailwind) e os
         listeners do framework (@click do Vue) continuam valendo. */
      display: contents;
    }
  `;

  protected override render(): void {
    this.setTemplate(`<slot></slot>`);
  }
}

export function defineFxAccordionHeader(): typeof FxAccordionHeader {
  return defineElement('fx-accordion-header', FxAccordionHeader);
}
