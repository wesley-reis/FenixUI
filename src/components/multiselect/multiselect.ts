import { FxFormElement } from '../../core/form-element';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { esc } from '../../core/sanitize';
import { normalizeSearch } from '../../core/search';

/**
 * <fx-multiselect> — Seleção múltipla .
 *
 * Form-Associated Custom Element: dentro de um <form> entra no FormData com
 * UMA entrada por valor selecionado (via atributo `name`).
 *
 * Dropdown customizado com painel (overlay), checkbox por item, pesquisa
 * opcional e checkbox "Selecionar todos/Desmarcar todos" no cabeçalho do
 * popover (rótulo dinâmico). Limpeza: apenas o × no campo (clearable).
 * Opções via <option> nativos no light DOM.
 *
 * Atributos: values (CSV), searchable, clearable, show-select-all, max-chips,
 * disabled, placeholder, size (sm|md|lg), no-results.
 * Eventos: `change` e `valuesChange` (composed, detail: { values: string[] }) —
 * `valuesChange` é o par do two-way binding do Angular em seleção múltipla
 * (`(valuesChange)="x = $event.detail.values"`).
 */
export class FxMultiselect extends FxFormElement {
  static override styles = css`
    :host {
      display: inline-block;
      vertical-align: middle;
      font-family: var(--fx-font-family);
      font-size: var(--fx-font-size);
      position: relative;
      /* Largura padrão no HOST: CSS externo, classes e style inline no elemento
         vencem este default naturalmente (regras do documento > :host). */
      width: var(--fx-multiselect-width, 240px);
    }
    .trigger {
      display: inline-flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: var(--fx-space-xs);
      /* Acompanha a largura definida no :host. */
      width: 100%;
      box-sizing: border-box;
      min-height: var(--fx-size-md);
      padding: var(--fx-space-xs) var(--fx-space-md);
      font: inherit;
      /* Altura determinística: a caixa fica no token --fx-size-*. */
      line-height: var(--fx-font-line-height);
      color: var(--fx-text-default);
      background-color: var(--fx-surface-background);
      border: 2px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      cursor: pointer;
      text-align: left;
      transition: border-color var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    /* Área dos chips: encolhe e quebra linha internamente,
       mantendo os ícones sempre dentro do componente. */
    .lead {
      display: inline-flex;
      flex-wrap: wrap;
      gap: var(--fx-space-xs);
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }
    :host([size='sm']) { width: var(--fx-multiselect-width-sm, 200px); }
    :host([size='sm']) .trigger { min-height: var(--fx-size-sm); }
    :host([size='lg']) { width: var(--fx-multiselect-width-lg, 280px); }
    :host([size='lg']) .trigger { min-height: var(--fx-size-lg); font-size: calc(var(--fx-font-size) + 4px); }
    /* Full width: o host estica até o pai e o trigger acompanha. */
    :host([full]) { display: block; width: 100%; }
    :host([full]) .trigger { width: 100%; }
    /* Validação — borda e brilho JÁ EM REPOUSO (igual ao fx-input); o brilho
       segue o token --fx-effect-error-ring, que acompanha effect.focus-ring. */
    :host([error]) .trigger,
    :host([invalid]) .trigger {
      border-color: var(--fx-color-danger, #dc2626);
      box-shadow: var(--fx-effect-error-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-danger, #dc2626) 18%, transparent));
    }
    :host([error]) .trigger:focus-visible,
    :host([invalid]) .trigger:focus-visible,
    :host([error][open]) .trigger,
    :host([invalid][open]) .trigger {
      border-color: var(--fx-color-danger, #dc2626);
      box-shadow: var(--fx-effect-error-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-danger, #dc2626) 18%, transparent));
    }
    :host([success]) .trigger,
    :host([valid]) .trigger {
      border-color: var(--fx-color-success, #16a34a);
      box-shadow: var(--fx-effect-success-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-success, #16a34a) 18%, transparent));
    }
    :host([success]) .trigger:focus-visible,
    :host([valid]) .trigger:focus-visible,
    :host([success][open]) .trigger,
    :host([valid][open]) .trigger {
      border-color: var(--fx-color-success, #16a34a);
      box-shadow: var(--fx-effect-success-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-success, #16a34a) 18%, transparent));
    }
    .trigger:hover { border-color: var(--fx-border-hover); }
    .trigger:focus-visible {
      outline: none;
      border-color: var(--fx-color-primary);
      box-shadow: var(--fx-effect-focus-ring, none);
    }
    .trigger[aria-expanded='true'] { border-color: var(--fx-color-primary); }
    .placeholder { color: var(--fx-text-muted); }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: color-mix(in srgb, var(--fx-color-primary) 14%, transparent);
      color: var(--fx-color-primary);
      border-radius: var(--fx-radius-sm);
      padding: 2px 6px;
      font-size: calc(var(--fx-font-size) - 2px);
    }
    .chip__x {
      border: none;
      background: none;
      color: inherit;
      cursor: pointer;
      font-size: calc(var(--fx-font-size) - 1px);
      line-height: 1;
      padding: 0;
    }
    /* Chip "+N" do limite (max-chips): clicável — o clique borbulha ao trigger
       e abre o painel; sem ×, porque ele não remove nada sozinho. */
    .chip--more {
      background: var(--fx-surface-surface-hover);
      color: var(--fx-text-muted);
      font-weight: var(--fx-font-weight);
    }
    .trigger-right {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--fx-text-muted);
    }
    .icon-btn {
      border: none;
      background: none;
      color: inherit;
      cursor: pointer;
      font-size: calc(var(--fx-font-size) + 2px);
      line-height: 1;
      padding: 0 2px;
      border-radius: var(--fx-radius-full);
    }
    .icon-btn:hover { color: var(--fx-color-danger); }
    .caret {
      font-size: calc(var(--fx-font-size) - 3px);
      transition: transform var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    :host([open]) .caret { transform: rotate(180deg); }

    /* Painel (overlay ) */
    .panel {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: var(--fx-z-dropdown, 1000);
      width: max(100%, 240px);
      background: var(--fx-surface-background);
      border: 1px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      box-shadow: var(--fx-shadow-lg);
      display: none;
      overflow: hidden;
    }
    :host([up]) .panel {
      top: auto;
      bottom: calc(100% + 4px);
    }
    :host([open]) .panel { display: block; }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--fx-space-sm);
      padding: var(--fx-space-xs) var(--fx-space-md);
      border-bottom: 1px solid var(--fx-border-default);
      background: var(--fx-surface-surface-hover);
    }
    .count { font-size: calc(var(--fx-font-size) - 2px); color: var(--fx-text-muted); }
    /* Checkbox "Selecionar todos / Desmarcar todos" (rótulo dinâmico):
       um único controle — nada de dois textos lado a lado. */
    .select-all {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: calc(var(--fx-font-size) - 2px);
      color: var(--fx-color-primary);
      cursor: pointer;
      user-select: none;
    }
    .select-all input {
      accent-color: var(--fx-color-primary);
      margin: 0;
      cursor: pointer;
    }
    .search {
      width: 100%;
      box-sizing: border-box;
      font: inherit;
      color: var(--fx-text-default);
      background: var(--fx-surface-background);
      border: none;
      border-bottom: 1px solid var(--fx-border-default);
      padding: var(--fx-space-sm) var(--fx-space-md);
      outline: none;
    }
    .list {
      max-height: 240px;
      overflow-y: auto;
      list-style: none;
      margin: 0;
      padding: var(--fx-space-3xs, 4px);
    }
    .opt {
      display: flex;
      align-items: center;
      gap: var(--fx-space-sm);
      width: 100%;
      padding: var(--fx-space-xs) var(--fx-space-md);
      border: none;
      background: none;
      font: inherit;
      color: var(--fx-text-default);
      cursor: pointer;
      border-radius: var(--fx-radius-sm);
      text-align: left;
    }
    .opt:hover { background: color-mix(in srgb, var(--fx-color-primary) 12%, transparent); }
    .opt[aria-selected='true'] {
      background: color-mix(in srgb, var(--fx-color-primary) 16%, transparent);
      color: var(--fx-color-primary);
      font-weight: var(--fx-font-weight);
    }
    /* Checkbox visual */
    .box {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--fx-border-default);
      border-radius: calc(var(--fx-radius-sm) / 2);
      font-size: 11px;
      line-height: 1;
      color: transparent;
      transition:
        background-color var(--fx-motion-duration-fast) var(--fx-motion-easing),
        border-color var(--fx-motion-duration-fast) var(--fx-motion-easing),
        color var(--fx-motion-duration-fast) var(--fx-motion-easing);
    }
    .opt[aria-selected='true'] .box {
      background: var(--fx-color-primary);
      border-color: var(--fx-color-primary);
      color: #fff;
    }
    .opt[aria-selected='true'] .box::after { content: '✓'; }
    .empty { padding: var(--fx-space-md); color: var(--fx-text-muted); text-align: center; }
    :host([disabled]) .trigger { opacity: 0.55; cursor: not-allowed; background: var(--fx-surface-surface-hover); }
  `;

  static override get observedAttributes(): string[] {
    // `error`/`success` (+ aliases `invalid`/`valid`) PRECISAM ser observados:
    // é assim que o toggle no playground / setAttribute no submit re-renderiza.
    return [
      'values',
      'size',
      'disabled',
      'placeholder',
      'searchable',
      'clearable',
      'show-select-all',
      'max-chips',
      'full',
      'error',
      'invalid',
      'success',
      'valid',
    ];
  }

  private observer?: MutationObserver;
  private docListener?: (e: Event) => void;
  private selected = new Set<string>();
  /** Seleção inicial (para form.reset() restaurar o estado). */
  private _initialValues?: string[];

  protected override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    // `values` pode chegar como atributo (HTML puro) ou propriedade (Vue).
    // Sincroniza o estado interno antes do render da base.
    if (name === 'values') this.selected = new Set(this.values);
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  /** Valores selecionados (CSV no atributo / array na propriedade). */
  get values(): string[] {
    const csv = this.getAttr('values');
    return csv ? csv.split(',').map((v) => v.trim()).filter(Boolean) : [];
  }
  set values(list: string[] | null | undefined) {
    const values = Array.isArray(list) ? list.map(String) : [];
    // O estado interno precisa acompanhar o binding `:values` do Vue — só
    // refletir o atributo deixava a UI desatualizada.
    this.selected = new Set(values);
    const csv = values.join(',');
    if (this.getAttr('values') !== csv) {
      this.setAttribute('values', csv); // observado → render
    } else if (this.isConnected) {
      this.render();
    }
    this.updateFormValue();
  }

  /** No FormData do form: uma entrada `name` por valor selecionado. */
  protected override getFormValue(): string | FormData | null {
    const values = this.values;
    if (!this.name || values.length === 0) return null;
    const fd = new FormData();
    values.forEach((v) => fd.append(this.name, v));
    return fd;
  }

  get disabled(): boolean {
    return this.hasAttr('disabled');
  }
  set disabled(value: boolean) {
    this.toggleAttr('disabled', Boolean(value));
  }

  get searchable(): boolean {
    return this.hasAttr('searchable');
  }
  set searchable(value: boolean) {
    this.toggleAttr('searchable', Boolean(value));
  }

  get clearable(): boolean {
    return this.hasAttr('clearable');
  }
  set clearable(value: boolean) {
    this.toggleAttr('clearable', Boolean(value));
  }

  /** Ação "Selecionar todos / Desmarcar todos" no cabeçalho do popover. */
  get showSelectAll(): boolean {
    return this.hasAttr('show-select-all');
  }
  set showSelectAll(value: boolean) {
    this.toggleAttr('show-select-all', Boolean(value));
  }

  /**
   * Limite de chips visíveis no trigger; o restante vira um chip "+N".
   * Padrão 4 — `0` (ou negativo) desativa o limite (mostra todos).
   * Atributo vazio (playground limpo) cai no padrão.
   */
  get maxChips(): number {
    const raw = this.getAttribute('max-chips');
    if (raw === null || raw.trim() === '') return 4;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : Infinity;
  }
  set maxChips(value: number) {
    this.setAttribute('max-chips', String(value));
  }

  get full(): boolean {
    return this.hasAttr('full');
  }
  set full(value: boolean) {
    this.toggleAttr('full', Boolean(value));
  }

  private get options(): { value: string; label: string }[] {
    return [...this.querySelectorAll('option')].map((o) => ({
      value: o.getAttribute('value') ?? o.textContent?.trim() ?? '',
      label: o.textContent?.trim() ?? '',
    }));
  }

  protected override connectedCallback(): void {
    // Popula a seleção ANTES do primeiro render (super chama render).
    this.selected = new Set(this.values);
    if (!this._initialValues) this._initialValues = [...this.values];
    super.connectedCallback();
    this.observer = new MutationObserver(() => this.render());
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      // Vue atualiza `:value`/`:selected` das <option> no light DOM; sem
      // observar atributos o label/valor antigo permanecia em tela.
      attributes: true,
      attributeFilter: ['value', 'selected'],
    });
    this.docListener = (e: Event) => {
      if (!this.hasAttr('open')) return;
      if (e.composedPath().includes(this)) return;
      this.removeAttribute('open');
      this.render();
    };
    document.addEventListener('click', this.docListener);
  }

  protected override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
    if (this.docListener) document.removeEventListener('click', this.docListener);
  }

  /** Aplica a seleção, reflete e emite change. */
  private commit(): void {
    // `values` é observado e renderiza quando o CSV muda (uma única vez).
    const next = [...this.selected];
    const same = next.join(',') === this.values.join(',');
    this.values = next;
    if (same && this.isConnected) this.render();
    this.updateFormValue();
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { values: [...this.selected] },
      }),
    );
    // Two-way binding do Angular (selecao multipla): valuesChange + $event.detail.values.
    this.dispatchEvent(
      new CustomEvent('valuesChange', {
        bubbles: true,
        composed: true,
        detail: { values: [...this.selected] },
      }),
    );
  }

  /** form.reset(): restaura a seleção inicial. */
  override formResetCallback(): void {
    const initial = this._initialValues ?? [];
    // `values` sincroniza `selected` e renderiza (uma vez) quando muda.
    this.values = initial;
    this.updateFormValue();
  }

  private toggleValue(value: string): void {
    if (this.selected.has(value)) this.selected.delete(value);
    else this.selected.add(value);
    this.commit();
  }

  /** Navegação por teclado entre as opções do listbox (WCAG 2.1.1). */
  private _navigateOptions(e: KeyboardEvent): void {
    e.preventDefault();
    if (!this.hasAttr('open')) {
      this.toggleAttribute('open');
      this.render();
    }
    const opts = Array.from(this.root.querySelectorAll<HTMLButtonElement>('.opt'));
    if (!opts.length) return;
    const current = opts.indexOf(this.root.activeElement as HTMLButtonElement);
    let next = 0;
    if (e.key === 'ArrowDown') next = current === -1 ? 0 : Math.min(current + 1, opts.length - 1);
    else if (e.key === 'ArrowUp') next = current === -1 ? opts.length - 1 : Math.max(current - 1, 0);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = opts.length - 1;
    opts[next]?.focus();
  }

  protected override render(): void {
    const wasOpen = this.hasAttr('open');
    // Preserva o estado do campo de pesquisa entre re-renders.
    const search = this.root.querySelector<HTMLInputElement>('.search')?.value ?? '';

    const opts = this.options;
    // Só remove valores órfãos quando as opções já chegaram: com `v-for`
    // (opções depois do valor), limpar aqui apagaria a seleção controlada.
    if (opts.length > 0) {
      for (const v of [...this.selected]) {
        if (!opts.some((o) => o.value === v)) this.selected.delete(v);
      }
    }

    const chips = opts.filter((o) => this.selected.has(o.value));
    const placeholder = this.getAttr('placeholder', 'Selecione…');
    const term = normalizeSearch(search);
    const filtered = term
      ? opts.filter((o) => normalizeSearch(o.label).includes(term))
      : opts;
    // Limite de chips no trigger (max-chips, padrão 4; 0 = ilimitado): o
    // restante vira um chip "+N" — o trigger para de crescer com muitas
    // seleções e o total continua visível no cabeçalho do painel.
    const maxChips = this.maxChips;
    const visibleChips = Number.isFinite(maxChips) ? chips.slice(0, maxChips) : chips;
    const overflow = chips.length - visibleChips.length;
    // "Selecionar todos": com pesquisa ativa aplica-se aos RESULTADOS
    // filtrados; "Desmarcar todos" limpa a seleção inteira.
    const allVisibleSelected = filtered.length > 0 && filtered.every((o) => this.selected.has(o.value));

    this.setTemplate(`
      <span class="trigger" part="trigger" role="button" tabindex="${this.disabled ? -1 : 0}" aria-haspopup="listbox" aria-expanded="${wasOpen}" aria-disabled="${this.disabled}">
        <span class="lead">
        ${
          visibleChips.length
            ? visibleChips.map((c) => `
              <span class="chip" data-value="${esc(c.value)}">
                ${esc(c.label)}
                <span class="chip__x" role="button" aria-label="Remover ${esc(c.label)}">×</span>
              </span>`).join('') + (overflow > 0
                ? `<span class="chip chip--more" part="more" aria-label="Mais ${overflow} selecionado${overflow === 1 ? '' : 's'}" title="Mais ${overflow} selecionado${overflow === 1 ? '' : 's'}">+${overflow}</span>`
                : '')
            : `<span class="placeholder">${esc(placeholder)}</span>`
        }
        </span>
        <span class="trigger-right">
          ${this.hasAttr('clearable') && chips.length ? '<button type="button" class="icon-btn clear" part="clear" aria-label="Limpar seleção">×</button>' : ''}
          <span class="caret">▼</span>
        </span>
      </span>
      <div class="panel" part="panel" role="listbox" aria-multiselectable="true">
        <div class="panel-header">
          <span class="count">${chips.length} selecionado${chips.length === 1 ? '' : 's'}</span>
          ${this.hasAttr('show-select-all') && opts.length ? `
            <label class="select-all" part="select-all">
              <input type="checkbox" class="select-all-box" ${allVisibleSelected ? 'checked' : ''}
                aria-label="${allVisibleSelected ? 'Desmarcar todos' : 'Selecionar todos'}">
              <span>${allVisibleSelected ? 'Desmarcar todos' : 'Selecionar todos'}</span>
            </label>` : ''}
        </div>
        ${this.hasAttr('searchable') ? `<input class="search" part="search" type="text" autocomplete="off" placeholder="${esc(this.getAttr('search-placeholder', 'Pesquisar…'))}">` : ''}
        <ul class="list">
          ${filtered.map((o) => `
            <li><button type="button" class="opt" role="option" data-value="${esc(o.value)}"
              aria-selected="${this.selected.has(o.value)}">
              <span class="box" aria-hidden="true"></span>${esc(o.label)}
            </button></li>`).join('')}
          ${filtered.length === 0 ? `<li class="empty">${esc(this.getAttr('no-results', 'Nenhum resultado'))}</li>` : ''}
        </ul>
      </div>
    `);

    // Reabre o painel se estava aberto antes do re-render.
    if (wasOpen) this.setAttribute('open', '');

    const searchInput = this.root.querySelector<HTMLInputElement>('.search');
    if (searchInput) {
      searchInput.value = search;
      // Preserva foco e posição do cursor entre os re-renders da digitação.
      searchInput.addEventListener('input', () => {
        const pos = searchInput.selectionStart ?? searchInput.value.length;
        this.render();
        const si = this.root.querySelector<HTMLInputElement>('.search');
        if (si) {
          si.focus();
          si.setSelectionRange(pos, pos);
        }
      });
      searchInput.addEventListener('click', (e) => e.stopPropagation());
    }

    const trigger = this.root.querySelector<HTMLElement>('.trigger');
    if (!trigger) return;

    trigger.addEventListener('click', (e) => {
      if (this.disabled) return;
      if ((e.target as HTMLElement).closest('.clear')) return;
      if ((e.target as HTMLElement).closest('.chip__x')) return;
      this.toggleAttribute('open');
      // Flip vertical: se não cabe abaixo, abre para cima.
      if (this.hasAttr('open')) {
        const r = this.getBoundingClientRect();
        this.toggleAttribute('up', r.bottom + 300 > window.innerHeight && r.top > 300);
      } else {
        this.removeAttribute('up');
      }
      this.render();
    });

    // Acessibilidade: Enter/Espaço abrem o painel (span role=button); setas navegam.
    trigger.addEventListener('keydown', (e) => {
      if (this.disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }
      if (e.key === 'Escape') {
        if (this.hasAttr('open')) {
          this.removeAttribute('open');
          this.render();
          this.root.querySelector<HTMLElement>('.trigger')?.focus();
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        this._navigateOptions(e);
      }
    });

    // × de limpar tudo no trigger.
    this.root.querySelector('.clear')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selected.clear();
      this.commit();
    });

    // Checkbox "Selecionar todos / Desmarcar todos" no cabeçalho do painel.
    // Indeterminado quando a seleção é parcial. Com a pesquisa ativa, marcar
    // aplica-se aos resultados filtrados; desmarcar limpa a seleção inteira.
    const selectAllBox = this.root.querySelector<HTMLInputElement>('.select-all-box');
    if (selectAllBox) {
      selectAllBox.indeterminate =
        !allVisibleSelected && filtered.some((o) => this.selected.has(o.value));
      selectAllBox.addEventListener('click', (e) => {
        e.stopPropagation();
        // Decisão pelo estado ANTES do clique (o checkbox já alterna sozinho).
        if (allVisibleSelected) {
          this.selected.clear();
        } else {
          filtered.forEach((o) => this.selected.add(o.value));
        }
        this.commit();
      });
    }

    // Remover chip individual.
    this.root.querySelectorAll<HTMLElement>('.chip').forEach((chip) => {
      chip.querySelector('.chip__x')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleValue(chip.dataset.value!);
      });
    });

    // Alternar opções.
    this.root.querySelectorAll<HTMLElement>('.opt').forEach((opt) => {
      opt.addEventListener('click', () => this.toggleValue(opt.dataset.value!));
    });
  }
}

export function defineFxMultiselect(): typeof FxMultiselect {
  return defineElement('fx-multiselect', FxMultiselect);
}

