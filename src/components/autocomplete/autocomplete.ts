import { FxFormElement } from '../../core/form-element';
import { FX_EVENT } from '../../core/events';
import { createUserEditGuard } from '../../core/user-edit';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { esc } from '../../core/sanitize';
import { normalizeSearch } from '../../core/search';

/**
 * <fx-autocomplete> — Campo de texto com sugestões filtradas.
 *
 * Form-Associated Custom Element: dentro de um <form> entra no FormData
 * (via atributo `name`) e é alvo de `<label for>`/`autofocus`.
 *
 * Atributos: value, name, size, placeholder, source (JSON array de strings),
 * disabled, min-chars (padrão 1), autofocus, emit-autofill.
 * Eventos: `fx-autocomplete-select`, `input` e `valueChange` (composed, detail: { value }) —
 * `input` é o que o `v-model` do Vue usa; `valueChange` é o evento do two-way
 * binding do Angular, que precisa ler `$event.detail.value`.
 *
 * O campo interno é sempre `autocomplete="off"` (regra fixa) e valor externo
 * (autofill do navegador/gerenciador de senha/script) é **desfeito** por padrão:
 * o campo volta ao valor do host, nada é propagado e a lista não abre. Com
 * `emit-autofill` o valor é aceito e os eventos de valor saem normalmente
 * (ver core/user-edit.ts).
 */
export class FxAutocomplete extends FxFormElement {
  static override styles = css`
    :host {
      position: relative;
      display: inline-block;
      /* Largura padrão no HOST: CSS externo, classes e style inline no elemento
         vencem este default naturalmente (regras do documento > :host). */
      width: var(--fx-autocomplete-width, 260px);
      font-family: var(--fx-font-family);
      font-size: var(--fx-font-size);
    }
    .field {
      font-family: inherit;
      font-size: inherit;
      /* Altura determinística: a caixa fica EXATAMENTE no token --fx-size-*. */
      line-height: var(--fx-font-line-height);
      font-weight: var(--fx-font-weight);
      color: var(--fx-text-default);
      background-color: var(--fx-surface-background);
      border: 2px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      padding: var(--fx-space-sm) var(--fx-space-lg);
      /* Acompanha a largura definida no :host. */
      width: 100%;
      min-height: var(--fx-size-md);
      box-sizing: border-box;
      transition:
        border-color var(--fx-motion-duration-normal) var(--fx-motion-easing),
        box-shadow var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    .field::placeholder { color: var(--fx-text-muted); opacity: 1; }
    .field:hover { border-color: var(--fx-border-hover); }
    .field:focus-visible {
      outline: none;
      border-color: var(--fx-color-primary);
      box-shadow: var(--fx-effect-focus-ring, none);
    }
    :host([size='sm']) { width: var(--fx-autocomplete-width-sm, 220px); }
    :host([size='sm']) .field { min-height: var(--fx-size-sm); padding: var(--fx-space-xs) var(--fx-space-md); }
    :host([size='lg']) { width: var(--fx-autocomplete-width-lg, 300px); }
    :host([size='lg']) .field { min-height: var(--fx-size-lg); padding: var(--fx-space-sm) var(--fx-space-lg); }
    /* Full width: o host estica até o pai e o campo interno acompanha. */
    :host([full]) { display: block; width: 100%; }
    :host([full]) .field { width: 100%; }
    /* Validação: borda sempre; brilho (anel) via token que acompanha
       effect.focus-ring — desligado ⇒ erro só com a borda vermelha. */
    :host([error]) .field,
    :host([invalid]) .field {
      border-color: var(--fx-color-danger, #dc2626);
      box-shadow: var(--fx-effect-error-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-danger, #dc2626) 18%, transparent));
    }
    :host([success]) .field,
    :host([valid]) .field {
      border-color: var(--fx-color-success, #16a34a);
      box-shadow: var(--fx-effect-success-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-success, #16a34a) 18%, transparent));
    }
    .list {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: var(--fx-surface-background);
      border: 1px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      box-shadow: var(--fx-shadow-lg);
      z-index: var(--fx-z-dropdown, 1000);
      max-height: 220px;
      overflow-y: auto;
      display: none;
    }
    :host([open]) .list { display: block; }
    .opt {
      display: block;
      width: 100%;
      text-align: left;
      border: none;
      background: transparent;
      font-family: inherit;
      font-size: inherit;
      color: var(--fx-text-default);
      padding: var(--fx-space-sm) var(--fx-space-md);
      cursor: pointer;
      transition: background var(--fx-motion-duration-fast) var(--fx-motion-easing);
    }
    .opt:hover { background: color-mix(in srgb, var(--fx-color-primary) 12%, var(--fx-surface-background)); color: var(--fx-color-primary); }
    .empty { color: var(--fx-text-muted); font-size: calc(var(--fx-font-size) - 2px); padding: var(--fx-space-sm) var(--fx-space-md); }
  `;

  static override get observedAttributes(): string[] {
    // `error`/`success` (+ aliases `invalid`/`valid`) PRECISAM ser observados:
    // é assim que o toggle no playground / setAttribute no submit re-renderiza.
    return ['size', 'placeholder', 'source', 'disabled', 'min-chars', 'error', 'invalid', 'success', 'valid'];
  }

  get size(): string {
    const s = this.getAttr('size', 'md');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(v: string) { this.setAttribute('size', v); }

  get disabled(): boolean {
    return this.hasAttr('disabled');
  }
  set disabled(v: boolean) {
    this.toggleAttr('disabled', Boolean(v));
  }
  get value(): string { return this.getAttr('value'); }
  set value(v: string | null | undefined) {
    this.setAttribute('value', v == null ? '' : String(v));
    // `value` não é observado (não pode re-renderizar por tecla): sincroniza
    // o campo interno direto, sem perder foco/cursor, e publica no form.
    this.syncInternalControl();
    this.updateFormValue();
  }

  get source(): string[] {
    try {
      const raw = JSON.parse(this.getAttr('source', '[]'));
      return Array.isArray(raw) ? raw.map(String) : [];
    } catch {
      return [];
    }
  }
  /** Setter necessário para o Vue (patchDOMProp seta `source` como
   *  propriedade, pois o getter existe no prototype). */
  set source(value: string | string[]) {
    this.setAttribute('source', typeof value === 'string' ? value : JSON.stringify(value));
  }

  private docListener?: (e: Event) => void;

  protected override connectedCallback(): void {
    super.connectedCallback();
    this.docListener = (e: Event) => {
      if (!this.contains(e.target as Node)) this.toggleAttr('open', false);
    };
    document.addEventListener('click', this.docListener);
  }

  protected override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.docListener) document.removeEventListener('click', this.docListener);
    this.docListener = undefined;
  }

  protected override render(): void {
    const placeholder = this.getAttr('placeholder');

    this.setTemplate(`
      <input class="field" part="input" type="text"
        ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} autocomplete="off"/>
      <div class="list" part="list" role="listbox"></div>
    `);

    const field = this.root.querySelector<HTMLInputElement>('.field');
    if (!field) return;
    field.value = this.value;
    if (this.hasAttr('disabled')) field.setAttribute('disabled', '');

    const list = this.root.querySelector<HTMLElement>('.list');
    const minChars = Number(this.getAttr('min-chars', '1')) || 1;

    const openList = (): void => {
      if (!list) return;
      const q = normalizeSearch(field.value);
      const matches = this.source.filter((s) => normalizeSearch(s).includes(q)).slice(0, 8);
      list.innerHTML = matches.length
        ? matches.map((m) => `<button type="button" class="opt" role="option" data-v="${esc(m)}">${esc(m)}</button>`).join('')
        : '<div class="empty">Nenhum resultado</div>';
      list.querySelectorAll<HTMLButtonElement>('.opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          field.value = btn.dataset.v ?? '';
          this.value = field.value;
          this.toggleAttr('open', false);
          this.emitValueEvents();
          this.dispatchEvent(new CustomEvent(FX_EVENT.autocompleteSelect, {
            bubbles: true, composed: true, detail: { value: this.value },
          }));
        });
      });
      this.toggleAttr('open', true);
    };

    // Reabrir com foco sem re-render (evita perder digitação). Valor externo
    // (autofill/gerenciador de senha/script) é BLOQUEADO por padrão — o campo
    // volta ao valor do host, nada é propagado e a lista não abre. Só é aceito
    // quando o host declara intenção (`emit-autofill`), e aí vale como valor de
    // verdade (core/user-edit.ts).
    const guard = createUserEditGuard(field);
    field.addEventListener('input', (event) => {
      if (!this.isUserValueEvent(event, guard)) {
        const injected = field.value;
        if (!this.acceptExternalValue(field)) return; // bloqueado e desfeito
        this.value = injected;
        this.dispatchAutofill(injected);
        this.emitValueEvents();
        return;
      }
      this.value = field.value;
      this.emitValueEvents();
      openList();
    });
    field.addEventListener('focus', () => { if (field.value.length >= minChars) openList(); });
    // Navegação por teclado: setas movem o foco entre as sugestões; ESC fecha.
    // Enter com a lista FECHADA submete o form (o input interno não se associa
    // ao <form> do light DOM — submissão implícita acionada manualmente).
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.toggleAttr('open', false);
        return;
      }
      if (e.key === 'Enter' && !e.isComposing && !this.hasAttr('open') && this.form) {
        e.preventDefault();
        this.form.requestSubmit();
        return;
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      if (!this.hasAttr('open')) openList();
      const opts = Array.from(this.root.querySelectorAll<HTMLButtonElement>('.opt'));
      if (!opts.length) return;
      const current = opts.indexOf(this.root.activeElement as HTMLButtonElement);
      const next = e.key === 'ArrowDown'
        ? (current === -1 ? 0 : Math.min(current + 1, opts.length - 1))
        : (current === -1 ? opts.length - 1 : Math.max(current - 1, 0));
      opts[next]?.focus();
    });

    // Publica name/value no form (ElementInternals) a cada render.
    this.updateFormValue();
  }

  /** Empurra o atributo `value` para o campo interno sem re-renderizar. */
  protected override syncInternalControl(): void {
    const field = this.root.querySelector<HTMLInputElement>('.field');
    const value = this.getAttr('value');
    if (field && field.value !== value) field.value = value;
  }
}

export function defineFxAutocomplete(): typeof FxAutocomplete {
  return defineElement('fx-autocomplete', FxAutocomplete);
}
