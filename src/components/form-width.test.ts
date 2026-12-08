import { describe, it, expect, beforeEach } from 'vitest';
import './input/index';
import './textarea/index';
import './autocomplete/index';
import './select/index';
import './multiselect/index';
import './datepicker/index';
import './calendar/index';
import './toggle-button-group/index';
import './switch/index';
import './slider/index';
import './knob/index';
import './rating/index';

/**
 * Contrato de tamanho dos campos.
 *
 * A largura padrão vive no `:host` como custom property e o "tamanho mínimo
 * confortável" é o PRÓPRIO default — nunca um `min-width` numérico, que
 * travaria a largura para baixo. Como regras do documento têm precedência
 * sobre `:host`, `style="width: 84px"` e `class="w-20"` vencem nos dois
 * sentidos (o caso de um input que só recebe um número de 1 a 10).
 *
 * O jsdom não calcula layout, então as asserções são sobre o CSS publicado —
 * mesmo padrão de `form-full-icon.test.ts` e `form-heights.test.ts`.
 */

function mount(html: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  const el = wrapper.firstElementChild as HTMLElement;
  document.body.appendChild(wrapper);
  return el;
}

/** Recupera o CSS injetado no Shadow DOM do componente (whitespace normalizado). */
function shadowCss(el: HTMLElement): string {
  const style = el.shadowRoot?.querySelector('style');
  return (style?.textContent ?? '').replace(/\s+/g, ' ');
}

describe('largura dos campos: style/classe vencem em qualquer direção', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  const FIELDS: Array<[string, RegExp]> = [
    ['fx-input', /:host \{[^}]*width: var\(--fx-input-width, 260px\)/],
    ['fx-textarea', /:host \{[^}]*width: var\(--fx-textarea-width, 260px\)/],
    ['fx-autocomplete', /:host \{[^}]*width: var\(--fx-autocomplete-width, 260px\)/],
    ['fx-multiselect', /:host \{[^}]*width: var\(--fx-multiselect-width, 240px\)/],
    ['fx-select', /:host \{[^}]*width: var\(--fx-select-width, 200px\)/],
    ['fx-datepicker', /:host \{[^}]*width: var\(--fx-datepicker-width, 150px\)/],
    ['fx-calendar', /:host \{[^}]*width: var\(--fx-calendar-width, max-content\)/],
  ];

  it.each(FIELDS)('%s publica a largura padrão como var no :host', (tag, re) => {
    expect(shadowCss(mount(`<${tag}></${tag}>`))).toMatch(re);
  });

  it('fx-select: min-width é 0 por padrão (não trava largura menor)', () => {
    const css = shadowCss(mount('<fx-select></fx-select>'));
    expect(css).toMatch(/:host \{[^}]*min-width: var\(--fx-select-min-width, 0\)/);
    expect(css).not.toMatch(/min-width: var\(--fx-select-min-width, [1-9]/);
    expect(css).not.toContain('min-width: 200px');
  });

  it('fx-select size="sm" define largura (e não piso)', () => {
    const css = shadowCss(mount('<fx-select size="sm"></fx-select>'));
    expect(css).toContain('width: var(--fx-select-width-sm, 180px)');
    expect(css).toContain('min-width: var(--fx-select-min-width-sm, 0)');
  });

  it('fx-datepicker: min-width do campo é var com default 0', () => {
    const css = shadowCss(mount('<fx-datepicker></fx-datepicker>'));
    expect(css).toMatch(/\.field \{[^}]*min-width: var\(--fx-datepicker-min-width, 0\)/);
    // Os pisos antigos (150/180/220/250/320/360) não existem mais como número.
    expect(css).not.toMatch(/min-width: (150|180|220|250|320|360)px/);
  });

  it('fx-datepicker: presets de size/mode/picker viram largura, não piso', () => {
    const css = shadowCss(mount('<fx-datepicker></fx-datepicker>'));
    expect(css).toContain('width: var(--fx-datepicker-width-sm, 180px)');
    expect(css).toContain('width: var(--fx-datepicker-width-lg, 220px)');
    expect(css).toContain('width: var(--fx-datepicker-width-range, 250px)');
    expect(css).toContain('width: var(--fx-datepicker-width-multiple, 220px)');
    expect(css).toContain('width: var(--fx-datepicker-width-time, 150px)');
  });

  it('fx-calendar escala com o host (células fluidas + full)', () => {
    const css = shadowCss(mount('<fx-calendar></fx-calendar>'));
    expect(css).toContain('grid-template-columns: repeat(7, minmax(var(--fx-calendar-cell, 34px), 1fr))');
    expect(css).toContain('grid-template-columns: repeat(4, minmax(var(--fx-calendar-cell-lg, 52px), 1fr))');
    expect(css).toMatch(/:host\(\[full\]\) \{ display: block; width: 100%; \}/);
  });

  it('fx-toggle-button-group full estica o host e divide as opções', () => {
    const css = shadowCss(mount('<fx-toggle-button-group></fx-toggle-button-group>'));
    expect(css).toMatch(/:host\(\[full\]\) \{ display: flex; width: 100%; \}/);
    expect(css).toMatch(/:host\(\[full\]\) \.option \{ flex: 1 1 auto; \}/);
  });

  it('campo interno acompanha o host (width 100%)', () => {
    const CASES: Array<[string, string]> = [
      ['fx-input', '.field'],
      ['fx-textarea', '.field'],
      ['fx-autocomplete', '.field'],
      ['fx-datepicker', '.field'],
      ['fx-select', '.trigger'],
      ['fx-multiselect', '.trigger'],
    ];
    for (const [tag, inner] of CASES) {
      const css = shadowCss(mount(`<${tag}></${tag}>`));
      const start = css.indexOf(`${inner} {`);
      expect(start, `${tag}: regra ${inner} não encontrada`).toBeGreaterThan(-1);
      expect(css.slice(start, css.indexOf('}', start))).toContain('width: 100%');
    }
  });
});

describe('tamanho dos controles: token público (size continua sendo preset)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('fx-switch expõe trilho/thumb e calcula o curso pelas medidas', () => {
    const css = shadowCss(mount('<fx-switch></fx-switch>'));
    expect(css).toContain('--fx-switch-track-w: 40px');
    expect(css).toContain('--fx-switch-track-h: 22px');
    expect(css).toContain('--fx-switch-thumb: 16px');
    expect(css).toContain('width: var(--fx-switch-track-w)');
    expect(css).toMatch(
      /translateX\(calc\(var\(--fx-switch-track-w\) - var\(--fx-switch-thumb\) - 2 \* var\(--fx-switch-pad\)\)\)/,
    );
  });

  it('fx-switch sm/lg trocam só os presets das mesmas vars', () => {
    const css = shadowCss(mount('<fx-switch></fx-switch>'));
    expect(css).toContain('--fx-switch-track-w: 32px');
    expect(css).toContain('--fx-switch-track-w: 48px');
  });

  it('fx-knob aceita --fx-knob-size', () => {
    const css = shadowCss(mount('<fx-knob></fx-knob>'));
    expect(css).toContain('--_size: var(--fx-knob-size, 100px)');
    expect(css).toContain('--_size: var(--fx-knob-size, 60px)');
    expect(css).toContain('--_size: var(--fx-knob-size, 140px)');
  });

  it('fx-rating aceita --fx-rating-star', () => {
    const css = shadowCss(mount('<fx-rating></fx-rating>'));
    expect(css).toContain('--_star: var(--fx-rating-star, calc(var(--fx-font-size) + 8px))');
  });

  it('fx-slider aceita --fx-slider-track-h e --fx-slider-thumb', () => {
    const css = shadowCss(mount('<fx-slider></fx-slider>'));
    expect(css).toContain('--_track-h: var(--fx-slider-track-h, 6px)');
    expect(css).toContain('--_thumb: var(--fx-slider-thumb, 18px)');
  });
});
