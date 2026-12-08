/**
 * Camada compartilhada das dicas flutuantes — usada pelo componente
 * `<fx-tooltip>` E pela diretiva `fx-tooltip`.
 *
 * A bolha das duas formas de uso vive num único `<div id="fx-tooltip-layer">`
 * fora do fluxo do app (`position: fixed` no `<body>`). Isso resolve, de uma
 * vez, os dois motivos históricos de a dica "sumir" ou "descolar":
 *
 *  1. **Recorte por `overflow`**: a bolha não é filha do alvo, então nenhum
 *     ancestral com `overflow: hidden|clip|auto|scroll` a corta;
 *  2. **Containing block**: `position: fixed` só é relativo à viewport quando
 *     nenhum ancestral cria containing block (`transform`, `filter`,
 *     `backdrop-filter`, `contain`, `content-visibility`, `container-type`,
 *     `will-change`). Como o layer é filho direto do `<body>` — ou do `<html>`
 *     quando o próprio `<body>` cria containing block — as coordenadas de
 *     `getBoundingClientRect()` valem sempre.
 *
 * Além disso, a diretiva nunca altera o alvo: nada de injetar
 * `position: relative` nem anexar a bolha dentro dele.
 *
 * O CSS da bolha também vive aqui (um `<style>` compartilhado), então o
 * componente e a diretiva renderizam exatamente a mesma aparência.
 */

import { hasFixedContainingBlockAncestor, isDomAvailable } from './dom';

/** Posições suportadas da dica em relação ao alvo. */
export const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'left', 'right'] as const;

export type FxTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

/** Distância entre a bolha e o alvo (px). */
export const TOOLTIP_GAP = 6;
/** Folga mínima entre a bolha e a borda da viewport (px). */
export const TOOLTIP_MARGIN = 8;
/** Atraso para abrir/fechar na diretiva (ms) — evita "flicker" ao passar o mouse. */
export const TOOLTIP_SHOW_DELAY = 100;
export const TOOLTIP_HIDE_DELAY = 50;

/** Classe da bolha (as regras de CSS abaixo). */
export const TOOLTIP_BUBBLE_CLASS = 'fx-tooltip-bubble';
/** Classe que torna a bolha visível. */
export const TOOLTIP_VISIBLE_CLASS = 'fx-tooltip-visible';

const LAYER_ID = 'fx-tooltip-layer';
const LAYER_STYLE_ID = 'fx-tooltip-layer-style';

/**
 * Custom properties copiadas do alvo/host para a bolha portalada.
 *
 * Como a bolha deixa de ser descendente do alvo, ela não herda mais as
 * variáveis declaradas no elemento (`<fx-tooltip style="--fx-tooltip-max-width:
 * 420px">`). Copiar os valores computados mantém essa forma de estilização
 * funcionando — é o substituto do antigo `::part(bubble)`.
 */
const PROPAGATED_VARS = [
  '--fx-tooltip-max-width',
  '--fx-tooltip-bg',
  '--fx-tooltip-color',
  '--fx-tooltip-font-size',
  '--fx-tooltip-padding-x',
  '--fx-tooltip-padding-y',
  '--fx-tooltip-radius',
  '--fx-tooltip-shadow',
];

let bubbleSeq = 0;

/** Id único para ligar `aria-describedby` ao alvo. */
export function nextTooltipBubbleId(): string {
  bubbleSeq += 1;
  return `fx-tooltip-bubble-${bubbleSeq}`;
}

/** Normaliza um valor de atributo para uma posição válida (padrão `top`). */
export function normalizeTooltipPlacement(value: string | null | undefined): FxTooltipPlacement {
  const v = (value ?? '').trim() as FxTooltipPlacement;
  return (TOOLTIP_PLACEMENTS as readonly string[]).includes(v) ? v : 'top';
}

/**
 * Onde anexar o layer.
 *
 * `<body>` é o normal. Se o `<body>` cria containing block para `fixed` (apps
 * que animam/transformam o body inteiro), o layer sobe para o `<html>` — assim
 * as coordenadas continuam sendo de viewport.
 */
function tooltipLayerParent(): HTMLElement {
  const body = document.body;
  const root = document.documentElement;
  if (!body) return root;
  return hasFixedContainingBlockAncestor(body) ? root : body;
}

/** Injeta (uma única vez) o `<style>` compartilhado das bolhas. */
function ensureTooltipLayerStyles(): void {
  if (!isDomAvailable()) return;
  if (document.getElementById(LAYER_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = LAYER_STYLE_ID;
  style.textContent = getTooltipBubbleStyles();
  (document.head ?? document.body)?.appendChild(style);
}

/**
 * Garante o layer das dicas e devolve o elemento.
 *
 * `null` em SSR — quem chama deve simplesmente desistir de renderizar a bolha.
 */
export function ensureTooltipLayer(): HTMLElement | null {
  if (!isDomAvailable()) return null;

  ensureTooltipLayerStyles();

  const existing = document.getElementById(LAYER_ID);
  if (existing) return existing;

  const layer = document.createElement('div');
  layer.id = LAYER_ID;
  layer.setAttribute('data-fx-tooltip-layer', '');
  const s = layer.style;
  s.position = 'fixed';
  s.inset = '0';
  // O layer é só um referencial: nenhum clique deve ser capturado por ele.
  s.pointerEvents = 'none';
  s.zIndex = 'var(--fx-z-tooltip, 1300)';
  tooltipLayerParent().appendChild(layer);
  return layer;
}

/**
 * Remove o layer quando não sobrou nenhuma bolha (componente desmontado).
 *
 * O `<style>` permanece: recriá-lo a cada instância custaria mais do que
 * deixá-lo no documento (ele só some no `disposeTooltipLayer()`).
 */
export function releaseTooltipLayer(): void {
  if (!isDomAvailable()) return;
  const layer = document.getElementById(LAYER_ID);
  if (layer && layer.childElementCount === 0) layer.remove();
}

/** Remove o layer e o `<style>` (destroy global da diretiva). */
export function disposeTooltipLayer(): void {
  if (!isDomAvailable()) return;
  document.getElementById(LAYER_ID)?.remove();
  document.getElementById(LAYER_STYLE_ID)?.remove();
}

/** Cria a bolha já com as classes/atributos esperados. */
export function createTooltipBubble(position: FxTooltipPlacement): HTMLSpanElement {
  const bubble = document.createElement('span');
  bubble.className = `${TOOLTIP_BUBBLE_CLASS} fx-tooltip-${position}`;
  bubble.id = nextTooltipBubbleId();
  bubble.setAttribute('role', 'tooltip');
  bubble.setAttribute('data-fx-tooltip', '');
  return bubble;
}

/** Copia as `--fx-tooltip-*` do alvo/host para a bolha (ver `PROPAGATED_VARS`). */
export function copyTooltipVars(from: HTMLElement | null, to: HTMLElement): void {
  if (!isDomAvailable() || !from) return;
  const cs = getComputedStyle(from);
  for (const name of PROPAGATED_VARS) {
    const value = cs.getPropertyValue(name).trim();
    if (value) to.style.setProperty(name, value);
  }
}

/**
 * Liga/desliga o `aria-describedby` do alvo.
 *
 * Guarda o valor anterior e o restaura ao esconder — se o app já usava
 * `aria-describedby` para outra coisa, nada é perdido.
 */
const previousDescribedBy = new WeakMap<HTMLElement, string | null>();

export function linkTooltipAria(anchor: HTMLElement, bubbleId: string | null): void {
  if (!isDomAvailable()) return;

  if (bubbleId) {
    if (!previousDescribedBy.has(anchor)) {
      previousDescribedBy.set(anchor, anchor.getAttribute('aria-describedby'));
    }
    anchor.setAttribute('aria-describedby', bubbleId);
    return;
  }

  if (!previousDescribedBy.has(anchor)) return;
  const previous = previousDescribedBy.get(anchor) ?? null;
  previousDescribedBy.delete(anchor);
  if (previous === null) anchor.removeAttribute('aria-describedby');
  else anchor.setAttribute('aria-describedby', previous);
}

export interface PositionTooltipOptions {
  bubble: HTMLElement;
  /** Rect do alvo em coordenadas de viewport. */
  anchor: DOMRect;
  position: FxTooltipPlacement;
  gap?: number;
  margin?: number;
}

/**
 * Posiciona a bolha (que já vive no layer) a partir do rect do alvo.
 *
 * - `left/top` em `px` (o CSS da bolha é `position: fixed`);
 * - **flip**: se não couber do lado pedido mas couber no oposto, troca de lado
 *   (senão a dica ficaria em cima do próprio alvo depois do clamp);
 * - **clamp**: mantém a bolha dentro da viewport;
 * - seta: aponta para o centro do alvo mesmo depois do clamp/flip.
 *
 * Devolve a posição efetivamente aplicada (pode diferir da pedida por causa do
 * flip).
 */
export function positionTooltipBubble(opts: PositionTooltipOptions): FxTooltipPlacement {
  const { bubble, anchor } = opts;
  const gap = opts.gap ?? TOOLTIP_GAP;
  const margin = opts.margin ?? TOOLTIP_MARGIN;

  if (!isDomAvailable()) return opts.position;

  const bw = bubble.offsetWidth;
  const bh = bubble.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let placement = opts.position;
  const fitsLeft = anchor.left - gap - bw >= margin;
  const fitsRight = anchor.right + gap + bw <= vw - margin;
  const fitsTop = anchor.top - gap - bh >= margin;
  const fitsBottom = anchor.bottom + gap + bh <= vh - margin;

  if (placement === 'top' && !fitsTop && fitsBottom) placement = 'bottom';
  else if (placement === 'bottom' && !fitsBottom && fitsTop) placement = 'top';
  else if (placement === 'left' && !fitsLeft && fitsRight) placement = 'right';
  else if (placement === 'right' && !fitsRight && fitsLeft) placement = 'left';

  let left = 0;
  let top = 0;
  switch (placement) {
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

  left = Math.max(margin, Math.min(left, vw - bw - margin));
  top = Math.max(margin, Math.min(top, vh - bh - margin));

  bubble.style.left = `${Math.round(left)}px`;
  bubble.style.top = `${Math.round(top)}px`;

  bubble.classList.toggle('fx-tooltip-top', placement === 'top');
  bubble.classList.toggle('fx-tooltip-bottom', placement === 'bottom');
  bubble.classList.toggle('fx-tooltip-left', placement === 'left');
  bubble.classList.toggle('fx-tooltip-right', placement === 'right');

  // Seta aponta para o centro do alvo (mesmo após clamp/flip).
  const centerX = anchor.left + anchor.width / 2;
  const centerY = anchor.top + anchor.height / 2;
  const arrowX = Math.round(Math.max(12, Math.min(centerX - left, bw - 12)));
  const arrowY = Math.round(Math.max(12, Math.min(centerY - top, bh - 12)));
  bubble.style.setProperty('--fx-tooltip-arrow-x', `${arrowX}px`);
  bubble.style.setProperty('--fx-tooltip-arrow-y', `${arrowY}px`);

  return placement;
}

/**
 * CSS da bolha — fonte única para o componente e para a diretiva.
 *
 * Estilização por variáveis (todas opcionais, com fallback nos tokens):
 * `--fx-tooltip-max-width`, `--fx-tooltip-bg`, `--fx-tooltip-color`,
 * `--fx-tooltip-font-size`, `--fx-tooltip-padding-x`, `--fx-tooltip-padding-y`,
 * `--fx-tooltip-radius`, `--fx-tooltip-shadow` e `--fx-z-tooltip`.
 */
export function getTooltipBubbleStyles(): string {
  return /* css */ `
    .fx-tooltip-bubble {
      position: fixed;
      top: 0;
      left: 0;
      box-sizing: border-box;
      width: max-content;
      min-width: 60px;
      max-width: var(--fx-tooltip-max-width, 320px);
      background: var(--fx-tooltip-bg, var(--fx-text-default, #1e293b));
      color: var(--fx-tooltip-color, var(--fx-surface-background, #fff));
      font-family: var(--fx-font-family, system-ui, -apple-system, sans-serif);
      font-size: var(--fx-tooltip-font-size, calc(var(--fx-font-size, 14px) - 2px));
      line-height: 1.45;
      padding: var(--fx-tooltip-padding-y, var(--fx-space-xs, 4px))
        var(--fx-tooltip-padding-x, var(--fx-space-md, 12px));
      border-radius: var(--fx-tooltip-radius, var(--fx-radius-sm, 4px));
      box-shadow: var(--fx-tooltip-shadow, var(--fx-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1)));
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
      border-top-color: var(--fx-tooltip-bg, var(--fx-text-default, #1e293b));
    }
    .fx-tooltip-bottom::after {
      bottom: 100%;
      left: var(--fx-tooltip-arrow-x, 50%);
      transform: translateX(-50%);
      border-bottom-color: var(--fx-tooltip-bg, var(--fx-text-default, #1e293b));
    }
    .fx-tooltip-left::after {
      left: 100%;
      top: var(--fx-tooltip-arrow-y, 50%);
      transform: translateY(-50%);
      border-left-color: var(--fx-tooltip-bg, var(--fx-text-default, #1e293b));
    }
    .fx-tooltip-right::after {
      right: 100%;
      top: var(--fx-tooltip-arrow-y, 50%);
      transform: translateY(-50%);
      border-right-color: var(--fx-tooltip-bg, var(--fx-text-default, #1e293b));
    }
  `;
}
