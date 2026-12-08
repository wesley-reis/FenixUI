/**
 * Ambiente de DOM — checagens compartilhadas pelos componentes.
 *
 * Existe por causa de callbacks DIFERIDOS (`setTimeout`, `requestAnimationFrame`,
 * `MutationObserver`) que sobrevivem ao fim do ambiente onde foram agendados.
 * Dois cenários reais:
 *
 *  1. **SSR/Node**: o módulo é importado sem DOM nenhum;
 *  2. **Teardown dos testes**: o Vitest fecha a janela do jsdom e remove os
 *     globais (`document`, `HTMLElement`, `CustomEvent`, …). Um timer agendado
 *     antes disso continua na fila; ao disparar, encontra o global ausente e
 *     explode com `ReferenceError: HTMLElement is not defined`. O Vitest
 *     reporta isso como "Unhandled Errors" e a esteira falha — mesmo com todos
 *     os testes verdes.
 *
 * Use esta checagem no topo de todo callback diferido que toca o DOM ou
 * construtores do browser (`HTMLElement`, `CustomEvent`, `document`, …).
 */
export function isDomAvailable(): boolean {
  return (
    typeof document !== 'undefined' &&
    typeof HTMLElement !== 'undefined' &&
    typeof CustomEvent !== 'undefined'
  );
}

/**
 * Valor computado que realmente "faz efeito"?
 *
 * O jsdom devolve `''` (e alguns browsers antigos devolvem `none`) para
 * propriedades não definidas — tratar isso como "ligado" quebraria tudo em
 * teste e em telas simples.
 */
function isEffective(value: string | undefined): boolean {
  const v = (value ?? '').trim().toLowerCase();
  return v !== '' && v !== 'none' && v !== 'normal' && v !== 'auto';
}

/**
 * Existe algum ancestral que cria **containing block para `position: fixed`**?
 *
 * Um `position: fixed` só é resolvido contra a viewport quando nenhum ancestral
 * cria containing block. Quando cria, o elemento passa a ser posicionado contra
 * aquele ancestral — mesmo com coordenadas de viewport (`getBoundingClientRect`)
 * — e a camada flutuante "descola" do alvo.
 *
 * Propriedades que criam containing block para `fixed` (CSS Containment /
 * Compositing):
 *  - `transform` (inclusive `transform: translate(0)`) e `perspective`;
 *  - `filter` e `backdrop-filter`;
 *  - `contain: paint | layout | strict | content`;
 *  - `content-visibility: auto | hidden` (aplica `contain: layout style paint`);
 *  - `container-type: size | inline-size` (container queries);
 *  - `will-change: transform | filter | perspective | contain`.
 *
 * Usado pela camada das dicas (`src/core/floating.ts`): se o `<body>` do app tem
 * qualquer uma dessas propriedades, o layer sobe para o `<html>` e as
 * coordenadas de viewport voltam a valer.
 *
 * A checagem é defensiva: em jsdom `getComputedStyle` pode devolver vazio e aí o
 * resultado é `false` (o caminho normal) — nada quebra nos testes.
 */
export function hasFixedContainingBlockAncestor(el: Element | null): boolean {
  if (!isDomAvailable() || !el) return false;

  let node: Element | null = el;
  while (node) {
    const cs = getComputedStyle(node) as CSSStyleDeclaration & {
      contain?: string;
      contentVisibility?: string;
      containerType?: string;
      willChange?: string;
      backdropFilter?: string;
    };

    if (isEffective(cs.transform)) return true;
    if (isEffective(cs.filter)) return true;
    if (isEffective(cs.backdropFilter)) return true;
    if (isEffective(cs.perspective)) return true;

    const contain = (cs.contain ?? '').toLowerCase();
    if (/paint|layout|strict|content/.test(contain)) return true;

    const contentVisibility = (cs.contentVisibility ?? '').toLowerCase();
    if (contentVisibility === 'auto' || contentVisibility === 'hidden') return true;

    if (isEffective(cs.containerType)) return true;

    const willChange = (cs.willChange ?? '').toLowerCase();
    if (/transform|filter|perspective|contain/.test(willChange)) return true;

    node = node.parentElement;
  }

  return false;
}
