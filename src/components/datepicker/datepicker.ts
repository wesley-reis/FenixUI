import { FxFormElement } from '../../core/form-element';
import { FX_EVENT } from '../../core/events';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { esc } from '../../core/sanitize';

/**
 * <fx-datepicker> — Campo de data com calendário suspenso.
 *
 * Form-Associated Custom Element: dentro de um <form> entra no FormData
 * (via atributo `name`): single → `name`; range → `name-start`/`name-end`;
 * multiple → uma entrada `name` por data.
 *
 * Um input com ícone de calendário no final; ao clicar, abre o
 * <fx-calendar> em um popover. As datas selecionadas aparecem no input.
 *
 * Atributos:
 * - mode="single" | "range" | "multiple"  (padrão: single)
 * - value="YYYY-MM-DD"                    → single
 * - start/end                             → range
 * - values="a,b,c"                        → múltiplas datas (CSV)
 * - min/max, placeholder, disabled, clearable, size (sm|md|lg)
 * - format="dd/mm/yyyy"  → máscara de exibição (tokens: dd mm yyyy, HH MM SS)
 * - picker="date" | "time" | "datetime"  → o que exibir no popover:
 *                          date (padrão) = só calendário; time = só hora
 *                          (valor "HH:mm:ss"); datetime = calendário + hora
 *                          (valor "YYYY-MM-DDTHH:mm:ss")
 * - show-time            → alias legado de picker="datetime"
 *
 * Evento: `change` (composed):
 * - single:   { value }
 * - range:    { value, start, end }
 * - multiple: { values: string[] }
 *
 * Além do `change`, emite `input`/`valueChange` com o MESMO payload (`input`
 * para o v-model do Vue; `valueChange` para o two-way binding do Angular, que
 * precisa ler `$event.detail.value`).
 */
export class FxDatepicker extends FxFormElement {
  static override styles = css`
    :host {
      display: inline-block;
      vertical-align: middle;
      font-family: var(--fx-font-family);
      font-size: var(--fx-font-size);
      position: relative;
      /* Largura no HOST: o default é o "tamanho confortável" e NÃO um piso —
         style/classe do app vencem para cima OU para baixo (documento > :host). */
      width: var(--fx-datepicker-width, 150px);
    }
    .field {
      display: inline-flex;
      align-items: center;
      gap: var(--fx-space-xs);
      width: 100%;
      box-sizing: border-box;
      /* Base = tamanho padrão (md): 40px */
      min-height: var(--fx-size-md, 40px);
      min-width: var(--fx-datepicker-min-width, 0);
      padding: var(--fx-space-xs) var(--fx-space-md);
      /* Altura determinística: a caixa fica EXATAMENTE no token --fx-size-*. */
      line-height: var(--fx-font-line-height);
      background-color: var(--fx-surface-background);
      border: 2px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      cursor: pointer;
      transition:
        border-color var(--fx-motion-duration-normal) var(--fx-motion-easing),
        box-shadow var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    /* Largura por contexto (size / mode / picker): o valor é o "tamanho
       confortável" — e não mais um piso — então style/classe do app vencem em
       qualquer direção. Cada preset tem a sua var para ajuste global. */
    :host([size='sm']) { width: var(--fx-datepicker-width-sm, 180px); }
    :host([size='sm']) .field { min-height: var(--fx-size-sm); }
    :host([size='md']) .field { min-height: var(--fx-size-md); }
    :host([size='lg']) { width: var(--fx-datepicker-width-lg, 220px); }
    :host([size='lg']) .field { min-height: var(--fx-size-lg); font-size: calc(var(--fx-font-size) + 4px); }
    /* Range e multiple exibem mais de uma data: campo mais largo */
    :host([mode='range']) { width: var(--fx-datepicker-width-range, 250px); }
    :host([mode='multiple']) { width: var(--fx-datepicker-width-multiple, 220px); }
    :host([mode='range'][size='lg']) { width: var(--fx-datepicker-width-range-lg, 360px); }
    :host([mode='multiple'][size='lg']) { width: var(--fx-datepicker-width-multiple-lg, 320px); }
    :host([show-time]),
    :host([picker='datetime']) { width: var(--fx-datepicker-width-datetime, 250px); }
    :host([picker='time']) { width: var(--fx-datepicker-width-time, 150px); }
    /* Full width: o host estica até o pai (os min-width dos modos são
       descartados para permitir layouts estreitos sob controle do pai). */
    :host([full]) { display: block; width: 100%; }
    :host([full]) .field { min-width: 0; }
    /* Validação — borda e brilho JÁ EM REPOUSO (igual ao fx-input); o brilho
       segue o token --fx-effect-error-ring, que acompanha effect.focus-ring. */
    :host([error]) .field,
    :host([invalid]) .field {
      border-color: var(--fx-color-danger, #dc2626);
      box-shadow: var(--fx-effect-error-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-danger, #dc2626) 18%, transparent));
    }
    :host([error]) .field:focus-within,
    :host([invalid]) .field:focus-within,
    :host([error][open]) .field,
    :host([invalid][open]) .field {
      border-color: var(--fx-color-danger, #dc2626);
      box-shadow: var(--fx-effect-error-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-danger, #dc2626) 18%, transparent));
    }
    :host([success]) .field,
    :host([valid]) .field {
      border-color: var(--fx-color-success, #16a34a);
      box-shadow: var(--fx-effect-success-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-success, #16a34a) 18%, transparent));
    }
    :host([success]) .field:focus-within,
    :host([valid]) .field:focus-within,
    :host([success][open]) .field,
    :host([valid][open]) .field {
      border-color: var(--fx-color-success, #16a34a);
      box-shadow: var(--fx-effect-success-ring, 0 0 0 3px color-mix(in srgb, var(--fx-color-success, #16a34a) 18%, transparent));
    }
    .field:hover { border-color: var(--fx-border-hover); }
    .field:focus-within {
      outline: none;
      border-color: var(--fx-color-primary);
      box-shadow: var(--fx-effect-focus-ring, none);
    }
    .display {
      flex: 1;
      border: none;
      background: none;
      font: inherit;
      color: var(--fx-text-default);
      outline: none;
      cursor: pointer;
      text-align: left;
      padding: 0;
      min-width: 0;
    }
    .display::placeholder { color: var(--fx-text-muted); }
    .cal-icon { color: var(--fx-text-muted); display: inline-flex; pointer-events: none; }
    .clear {
      border: none;
      background: none;
      color: var(--fx-text-muted);
      cursor: pointer;
      font-size: calc(var(--fx-font-size) + 4px);
      line-height: 1;
      padding: 0 2px;
      border-radius: var(--fx-radius-full);
    }
    .clear:hover { color: var(--fx-color-danger); }
    .clear[hidden] { display: none; }
    .pop {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: var(--fx-z-dropdown, 1000);
      display: none;
      background: var(--fx-surface-background);
      border: 1px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      box-shadow: var(--fx-shadow-lg);
      overflow: hidden;
    }
    :host([up]) .pop {
      top: auto;
      bottom: calc(100% + 4px);
    }
    :host([open]) .pop { display: block; }
    /* Bloco de hora (picker="time" | "datetime"): controle segmentado com
       rótulos (Hora/Min/Seg), foco em anel no grupo inteiro e ação "Agora". */
    .time-row {
      display: flex;
      align-items: center;
      gap: var(--fx-space-sm);
      padding: var(--fx-space-sm) var(--fx-space-md);
      border-top: 1px solid var(--fx-border-default);
      background: var(--fx-surface-background);
      border-radius: 0 0 var(--fx-radius-md) var(--fx-radius-md);
      font-size: calc(var(--fx-font-size) - 2px);
      color: var(--fx-text-default);
    }
    .time-row .time-icon {
      color: var(--fx-text-muted);
      display: inline-flex;
      flex: none;
    }
    .time-group {
      display: inline-flex;
      align-items: stretch;
      padding: 2px;
      border: 1px solid var(--fx-border-default);
      border-radius: var(--fx-radius-md);
      background: var(--fx-surface-surface, #f8fafc);
      transition:
        border-color var(--fx-motion-duration-normal) var(--fx-motion-easing),
        box-shadow var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    .time-group:focus-within {
      border-color: var(--fx-color-primary);
      box-shadow: var(--fx-effect-focus-ring, none);
      background: var(--fx-surface-background);
    }
    .time-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      padding: 2px 6px 3px;
      border-radius: var(--fx-radius-sm);
      cursor: text;
    }
    .time-cell + .time-cell { border-left: 1px solid var(--fx-border-default); }
    .time-cell:hover { background: var(--fx-surface-surface-hover, rgba(0, 0, 0, 0.05)); }
    .time-cap {
      font-size: calc(var(--fx-font-size) - 5px);
      line-height: 1;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--fx-text-muted);
      user-select: none;
    }
    .time-cell input {
      width: 26px;
      font: inherit;
      font-variant-numeric: tabular-nums;
      color: var(--fx-text-default);
      background: transparent;
      border: none;
      outline: none;
      padding: 0;
      text-align: center;
      -moz-appearance: textfield;
      appearance: textfield;
    }
    .time-cell input::-webkit-outer-spin-button,
    .time-cell input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    .time-now {
      margin-left: auto;
      flex: none;
      font: inherit;
      font-size: calc(var(--fx-font-size) - 2px);
      color: var(--fx-text-default);
      background: var(--fx-surface-background);
      border: 1px solid var(--fx-border-default);
      border-radius: var(--fx-radius-sm);
      padding: 3px var(--fx-space-sm);
      cursor: pointer;
      transition:
        border-color var(--fx-motion-duration-fast) var(--fx-motion-easing),
        color var(--fx-motion-duration-fast) var(--fx-motion-easing);
    }
    .time-now:hover {
      border-color: var(--fx-color-primary);
      color: var(--fx-color-primary);
    }
    :host([disabled]) .field { opacity: 0.55; cursor: not-allowed; background: var(--fx-surface-surface-hover); }
    :host([disabled]) .display { cursor: not-allowed; }
    :host([free-text]) .display { cursor: text; }
    :host([free-text]) .display.invalid { border-bottom: 2px solid var(--fx-color-danger); }
  `;

  static override get observedAttributes(): string[] {
    return ['value', 'start', 'end', 'values', 'mode', 'min', 'max', 'placeholder', 'disabled', 'format', 'picker', 'show-time', 'free-text', 'clearable', 'full', 'error', 'invalid', 'success', 'valid'];
  }

  /** Evita renders em cascata quando vários atributos mudam juntos. */
  private _suppressRender = false;

  protected override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    // Durante agrupamentos internos (applyTime/calendar/clear) não recria o
    // shadow DOM: o foco do input de hora/minuto/segundo ficaria perdido.
    if (!this._suppressRender) {
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    // Mantém o FormData do form sincronizado sem tocar no render.
    if (name === 'value' || name === 'start' || name === 'end' || name === 'values') {
      this.updateFormValue();
    }
  }

  /** No FormData do form, conforme o modo (single/range/multiple). */
  protected override getFormValue(): string | FormData | null {
    // Só hora: o valor é "HH:mm:ss" (sem partes de data/período).
    if (this.picker === 'time') return this.getAttr('value') || null;
    if (this.mode === 'range') {
      const start = this.getAttr('start');
      const end = this.getAttr('end');
      if (!this.name || (!start && !end)) return null;
      const fd = new FormData();
      if (start) fd.append(`${this.name}-start`, start);
      if (end) fd.append(`${this.name}-end`, end);
      return fd;
    }
    if (this.mode === 'multiple') {
      const values = this.values;
      if (!this.name || values.length === 0) return null;
      const fd = new FormData();
      values.forEach((v) => fd.append(this.name, v));
      return fd;
    }
    return this.getAttr('value') || null;
  }

  private docListener?: (e: Event) => void;
  /** Hora/minuto/segundo do modo show-time. */
  private time = { h: 0, m: 0, s: 0 };
  /** Estado inicial (value/start/end/values) para form.reset(). */
  private _initialState?: { value: string; start: string; end: string; values: string };

  get mode(): string {
    const m = this.getAttr('mode', 'single');
    return ['single', 'range', 'multiple'].includes(m) ? m : 'single';
  }
  set mode(value: string) {
    this.setAttribute('mode', value);
  }

  get value(): string {
    return this.getAttr('value');
  }
  set value(v: string | number | null | undefined) {
    this.setAttribute('value', v == null ? '' : String(v));
  }

  get start(): string {
    return this.getAttr('start');
  }
  set start(v: string | null | undefined) {
    this.setAttribute('start', v == null ? '' : String(v));
  }

  get end(): string {
    return this.getAttr('end');
  }
  set end(v: string | null | undefined) {
    this.setAttribute('end', v == null ? '' : String(v));
  }

  /** Datas do modo múltiplo (CSV no atributo). */
  get values(): string[] {
    const csv = this.getAttr('values');
    return csv ? csv.split(',').map((v) => v.trim()).filter(Boolean) : [];
  }
  set values(list: string[] | null | undefined) {
    const values = Array.isArray(list) ? list.map(String) : [];
    this.setAttribute('values', values.join(','));
  }

  get disabled(): boolean {
    return this.hasAttr('disabled');
  }
  set disabled(value: boolean) {
    this.toggleAttr('disabled', Boolean(value));
  }

  /**
   * O que o popover exibe no `<fx-datepicker>`.
   *
   * `show-time` segue como alias legado: se `picker` não for informado e
   * `show-time` estiver presente, resolve para `'datetime'`. Padrão: `'date'`.
   */
  get picker(): 'date' | 'time' | 'datetime' {
    const p = this.getAttr('picker');
    if (p === 'date' || p === 'time' || p === 'datetime') return p;
    return this.hasAttr('show-time') ? 'datetime' : 'date';
  }
  set picker(value: 'date' | 'time' | 'datetime') {
    this.setAttribute('picker', value);
  }

  /** `:show-time` procura a propriedade LITERAL no Vue (sem camelização). */
  get 'show-time'(): boolean {
    return this.hasAttr('show-time');
  }
  set 'show-time'(value: boolean) {
    this.toggleAttr('show-time', Boolean(value));
  }

  get 'free-text'(): boolean {
    return this.hasAttr('free-text');
  }
  set 'free-text'(value: boolean) {
    this.toggleAttr('free-text', Boolean(value));
  }

  get clearable(): boolean {
    return this.hasAttr('clearable');
  }
  set clearable(value: boolean) {
    this.toggleAttr('clearable', Boolean(value));
  }

  get full(): boolean {
    return this.hasAttr('full');
  }
  set full(value: boolean) {
    this.toggleAttr('full', Boolean(value));
  }

  protected override connectedCallback(): void {
    if (!this._initialState) {
      this._initialState = {
        value: this.getAttr('value'),
        start: this.getAttr('start'),
        end: this.getAttr('end'),
        values: this.getAttr('values'),
      };
    }
    super.connectedCallback();
    // Fecha o popover ao clicar fora.
    this.docListener = (e: Event) => {
      if (!this.hasAttr('open')) return;
      if (e.composedPath().includes(this)) return;
      this.removeAttribute('open');
    };
    document.addEventListener('click', this.docListener);
  }

  protected override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.docListener) document.removeEventListener('click', this.docListener);
  }

  /** form.reset(): restaura value/start/end/values iniciais (re-render via atributos observados). */
  override formResetCallback(): void {
    const s = this._initialState ?? { value: '', start: '', end: '', values: '' };
    this._suppressRender = true;
    try {
      this.setAttribute('value', s.value);
      this.setAttribute('start', s.start);
      this.setAttribute('end', s.end);
      this.setAttribute('values', s.values);
    } finally {
      this._suppressRender = false;
    }
    this.updateFormValue();
    if (this.isConnected) this.render();
  }

  /** Formata uma data ISO ("YYYY-MM-DD" ou com "THH:mm:ss") segundo o atributo format. */
  private formatDate(iso: string): string {
    if (!iso) return '';
    const fmt = this.getAttr('format');
    // Sem máscara: exibe apenas a parte da data (a hora entra via timeText
    // quando show-time está ativo — nunca duplicada).
    if (!fmt) return iso.split('T')[0]!;
    const [datePart, timePart] = iso.split('T');
    const [y = '', m = '', d = ''] = datePart.split('-');
    const [H = '00', M = '00', S = '00'] = (timePart ?? '').split(':');
    // Placeholders para evitar colisão entre mm (mês) e MM (minuto).
    return fmt
      .replace(/yyyy/gi, '\u0001')
      .replace(/MM/g, '\u0005')
      .replace(/mm/g, '\u0002')
      .replace(/dd/gi, '\u0003')
      .replace(/HH/g, '\u0004')
      .replace(/SS/gi, '\u0006')
      .replace(/\u0001/g, y)
      .replace(/\u0002/g, m)
      .replace(/\u0003/g, d)
      .replace(/\u0004/g, H)
      .replace(/\u0005/g, M)
      .replace(/\u0006/g, S);
  }

  /** Texto exibido no input conforme o modo. */
  private displayText(): string {
    const picker = this.picker;
    // Só hora: exibe "HH:mm:ss" (o valor não tem parte de data).
    if (picker === 'time') return this.value ? this.timeText() : '';
    if (this.mode === 'range') {
      const s = this.getAttr('start');
      const e = this.getAttr('end');
      if (!s && !e) return '';
      if (picker === 'datetime') {
        const f = (iso?: string): string => (iso ? `${this.formatDate(iso)} ${this.timeText()}` : iso ? `${this.formatDate(iso)} …` : '');
        return s && e ? `${f(s)} → ${f(e)}` : f(s);
      }
      return s && e ? `${this.formatDate(s)} → ${this.formatDate(e)}` : s ? `${this.formatDate(s)} → …` : '';
    }
    if (this.mode === 'multiple') {
      return this.values.map((v) => this.formatDate(v)).join(', ');
    }
    const base = this.formatDate(this.value);
    return base && picker === 'datetime' ? `${base} ${this.timeText()}` : base;
  }

  /** "HH:MM:SS" do estado interno de show-time. */
  private timeText(): string {
    const p = (n: number): string => String(n).padStart(2, '0');
    return `${p(this.time.h)}:${p(this.time.m)}:${p(this.time.s)}`;
  }

  /**
   * Placeholder do input. Precedência: atributo explícito `placeholder` >
   * máscara `format` > padrão conforme o `picker` (data, hora ou ambos).
   */
  private placeholderText(): string {
    const explicit = this.getAttr('placeholder');
    if (explicit) return explicit;
    const fmt = this.getAttr('format');
    if (fmt) return fmt;
    const picker = this.picker;
    if (picker === 'time') return 'hh:mm:ss';
    if (picker === 'datetime') return 'dd/mm/aaaa hh:mm:ss';
    return 'dd/mm/aaaa';
  }

  /** Extrai hora de um valor inicial ("YYYY-MM-DDTHH:mm:ss" ou "HH:mm:ss"). */
  private loadTimeFromValue(): void {
    const src = this.value || this.getAttr('start') || '';
    // datetime: "...THH:mm:ss" · time-only: "HH:mm:ss".
    const t = src.includes('T') ? src.split('T')[1] : this.picker === 'time' ? src : undefined;
    if (!t) return;
    const [h, m, s] = t.split(':').map((n) => parseInt(n, 10));
    this.time = { h: h || 0, m: m || 0, s: s || 0 };
  }

  /** Anexa o horário interno ao ISO puro vindo do calendário (só no datetime). */
  private withTime(iso: string): string {
    if (!iso || this.picker !== 'datetime') return iso;
    return `${iso.split('T')[0]}T${this.timeText()}`;
  }

  protected override render(): void {
    const disabled = this.disabled;
    const clearable = this.hasAttr('clearable');
    const picker = this.picker;
    const showTime = picker !== 'date';
    const showCalendar = picker !== 'time';
    // Carrega a hora a partir do valor ANTES de montar o texto (displayText
    // usa this.time) — sem isso o picker="time" abria sempre em 00:00:00.
    this.loadTimeFromValue();
    const text = this.displayText();
    const hasValue = text.length > 0;

    // Atributos repassados ao calendário interno, conforme o modo.
    let calAttrs = `min="${esc(this.getAttr('min'))}" max="${esc(this.getAttr('max'))}"`;
    if (this.mode === 'range') {
      calAttrs += ` range start="${esc(this.getAttr('start'))}" end="${esc(this.getAttr('end'))}"`;
    } else if (this.mode === 'multiple') {
      // Repassa apenas as partes de data (sem hora) para o calendário pintar.
      const dates = this.values.map((v) => v.split('T')[0]).join(',');
      calAttrs += ` mode="multiple" values="${esc(dates)}"`;
    } else {
      const v = this.value.split('T')[0] ?? '';
      calAttrs += ` value="${esc(v)}"`;
    }

    this.setTemplate(`
      <div class="field" part="field">
        <input class="display" part="display" type="text" autocomplete="off" ${this.hasAttr('free-text') && !disabled ? '' : 'readonly'}
          placeholder="${esc(this.placeholderText())}"
          value="${esc(text)}" ${disabled ? 'disabled' : ''}>
        <button type="button" class="clear" part="clear" aria-label="Limpar"
          ${clearable && hasValue ? '' : 'hidden'}>
          ×
        </button>
        <span class="cal-icon" part="icon" aria-hidden="true">
          ${showCalendar
            ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round">
                 <rect x="3" y="4" width="18" height="18" rx="2"/>
                 <path d="M16 2v4M8 2v4M3 10h18"/>
               </svg>`
            : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                 <circle cx="12" cy="12" r="9"/>
                 <path d="M12 7v5l3 2"/>
               </svg>`}
        </span>
      </div>
      <div class="pop" part="popover">
        ${showCalendar ? `<fx-calendar ${calAttrs}></fx-calendar>` : ''}
        ${
          showTime
            ? `<div class="time-row" part="time">
                <span class="time-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 7v5l3 2"/>
                  </svg>
                </span>
                <div class="time-group" role="group" aria-label="Horário">
                  <label class="time-cell">
                    <span class="time-cap">Hora</span>
                    <input class="t-h" type="number" autocomplete="off" min="0" max="23" value="${this.time.h}" aria-label="Hora">
                  </label>
                  <label class="time-cell">
                    <span class="time-cap">Min</span>
                    <input class="t-m" type="number" autocomplete="off" min="0" max="59" value="${this.time.m}" aria-label="Minuto">
                  </label>
                  <label class="time-cell">
                    <span class="time-cap">Seg</span>
                    <input class="t-s" type="number" autocomplete="off" min="0" max="59" value="${this.time.s}" aria-label="Segundo">
                  </label>
                </div>
                <button type="button" class="time-now" part="time-now">Agora</button>
              </div>`
            : ''
        }
      </div>
    `);

    const field = this.root.querySelector('.field');
    if (!field) return;
    if (disabled) return;

    field.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.clear')) return;
      // Com free-text, clicar no próprio input serve para digitar — não abre.
      if (this.hasAttr('free-text') && (e.target as HTMLElement).classList.contains('display')) return;
      this.toggleAttribute('open');
      // Flip vertical: se não cabe abaixo, abre para cima.
      if (this.hasAttr('open')) {
        const r = this.getBoundingClientRect();
        this.toggleAttribute('up', r.bottom + 340 > window.innerHeight && r.top > 340);
      } else {
        this.removeAttribute('up');
      }
    });

    // Limpar: zera tudo conforme o modo (um único render no final).
    this.root.querySelector('.clear')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this._suppressRender = true;
      try {
        this.removeAttribute('value');
        this.removeAttribute('start');
        this.removeAttribute('end');
        this.removeAttribute('values');
      } finally {
        this._suppressRender = false;
      }
      this.removeAttribute('open');
      this.render();
      this.emitChange({});
    });

    // Sincroniza seleção do calendário de volta para os atributos.
    const cal = this.root.querySelector<HTMLElement>('.pop fx-calendar');
    cal?.addEventListener(FX_EVENT.calendarChange, (e) => {
      const d = (e as CustomEvent).detail ?? {};
      // Agrupa os setAttribute em um único render (o calendário dispara
      // value/start/end/values de uma vez).
      this._suppressRender = true;
      try {
        if (d.start !== undefined || d.end !== undefined) {
          if (d.start) this.setAttribute('start', this.withTime(d.start));
          else this.removeAttribute('start');
          if (d.end) this.setAttribute('end', this.withTime(d.end));
          else this.removeAttribute('end');
        }
        if (d.values !== undefined) {
          this.values = d.values.map((v: string) => this.withTime(v));
        }
        if (d.value !== undefined) {
          if (d.value) this.setAttribute('value', this.withTime(d.value));
          else this.removeAttribute('value');
          // No modo single, fecha ao escolher.
          if (this.mode === 'single') this.removeAttribute('open');
        }
      } finally {
        this._suppressRender = false;
      }
      this.render();
      this.emitChange(d);
    });

    // free-text: valida ao sair do campo ou pressionar Enter.
    const display = this.root.querySelector<HTMLInputElement>('.display');
    if (display && this.hasAttr('free-text') && !disabled) {
      display.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.commitTyped(display);
        }
      });
      display.addEventListener('blur', () => this.commitTyped(display));
    }

    // show-time: captura alterações de hora/minuto/segundo.
    if (showTime) {
      const applyTime = (): void => {
        const h = this.root.querySelector<HTMLInputElement>('.t-h');
        const m = this.root.querySelector<HTMLInputElement>('.t-m');
        const s = this.root.querySelector<HTMLInputElement>('.t-s');
        const clamp = (v: string | undefined, max: number): number =>
          Math.min(max, Math.max(0, parseInt(v ?? '0', 10) || 0));
        this.time = {
          h: clamp(h?.value, 23),
          m: clamp(m?.value, 59),
          s: clamp(s?.value, 59),
        };
        // Reanexa o horário aos valores já selecionados. Em time-only o valor
        // É a hora ("HH:mm:ss"); no datetime, a hora vai depois do "T".
        const reattach = (iso: string): string =>
          this.picker === 'time'
            ? this.timeText()
            : `${iso.split('T')[0]}T${this.timeText()}`;
        // Sem supressão, cada setAttribute acima re-renderizaria e o input
        // de hora/minuto/segundo perderia o foco a cada dígito.
        this._suppressRender = true;
        try {
          if (this.picker === 'time') {
            // Só hora: a mudança de hora cria/atualiza o valor.
            this.setAttribute('value', this.timeText());
          } else {
            if (this.value) this.setAttribute('value', reattach(this.value));
            if (this.getAttr('start')) this.setAttribute('start', reattach(this.getAttr('start')));
            if (this.getAttr('end')) this.setAttribute('end', reattach(this.getAttr('end')));
            if (this.values.length) {
              this.values = this.values.map((v) => reattach(v));
            }
          }
        } finally {
          this._suppressRender = false;
        }
        // Atualiza apenas o texto do input, sem re-render completo.
        const display = this.root.querySelector<HTMLInputElement>('.display');
        if (display) display.value = this.displayText();
        this.emitChange({ value: this.value });
      };
      ['.t-h', '.t-m', '.t-s'].forEach((sel) => {
        this.root.querySelector(sel)?.addEventListener('input', applyTime);
      });

      // Ação "Agora": preenche a hora atual e aplica.
      this.root.querySelector<HTMLButtonElement>('.time-now')?.addEventListener('click', () => {
        const now = new Date();
        const pad = (n: number): string => String(n).padStart(2, '0');
        const h = this.root.querySelector<HTMLInputElement>('.t-h');
        const m = this.root.querySelector<HTMLInputElement>('.t-m');
        const s = this.root.querySelector<HTMLInputElement>('.t-s');
        if (h) h.value = pad(now.getHours());
        if (m) m.value = pad(now.getMinutes());
        if (s) s.value = pad(now.getSeconds());
        applyTime();
      });
    }
  }

  private emitChange(detail: Record<string, unknown>): void {
    // input (v-model do Vue) + valueChange (Angular: $event.detail.value) com o
    // mesmo payload do change (single: { value } · range: { start, end }).
    this.emitValueEvents(detail);
    this.dispatchEvent(
      new CustomEvent('change', { bubbles: true, composed: true, detail }),
    );
  }

  /**
   * Interpreta o texto digitado livremente e devolve ISO "YYYY-MM-DD"
   * (ou null se inválido). Aceita a máscara do atributo `format`
   * (tokens dd/mm/yyyy) ou ISO direto.
   */
  private parseTyped(raw: string): string | null {
    const text = raw.trim();
    if (!text) return null;
    const fmt = this.getAttr('format', 'dd/mm/yyyy').toLowerCase();

    // Ordem dos tokens conforme a máscara informada.
    const order = ['dd', 'mm', 'yyyy'].filter((t) => fmt.includes(t));
    if (order.length < 3) return null;

    const parts = text.split(new RegExp(`[^0-9]+`)).filter(Boolean);
    if (parts.length !== 3) return null;

    const map: Record<string, string> = {};
    order.forEach((t, i) => (map[t] = parts[i]!));
    const iso = `${map['yyyy']}-${(map['mm'] ?? '').padStart(2, '0')}-${(map['dd'] ?? '').padStart(2, '0')}`;

    // Validação de data real.
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    const [y, m, day] = iso.split('-').map((n) => parseInt(n, 10));
    if (d.getFullYear() !== y || d.getMonth() + 1 !== m || d.getDate() !== day) return null;

    // Limites min/max (apenas a parte da data).
    const cmp = (a: string, b: string): number => a.split('T')[0]!.localeCompare(b.split('T')[0]!);
    const min = this.getAttr('min');
    const max = this.getAttr('max');
    if (min && cmp(iso, min) < 0) return null;
    if (max && cmp(iso, max) > 0) return null;

    return iso;
  }

  /** Aplica o texto digitado no modo free-text (blur/Enter). */
  private commitTyped(input: HTMLInputElement): void {
    const parsed = this.parseTyped(input.value);
    if (!parsed) {
      // Inválido: sinaliza, reverte o texto e emite evento.
      input.classList.add('invalid');
      this.dispatchEvent(
        new CustomEvent(FX_EVENT.datepickerInvalid, { bubbles: true, composed: true, detail: { text: input.value } }),
      );
      input.value = this.displayText();
      setTimeout(() => input.classList.remove('invalid'), 1500);
      return;
    }
    this._suppressRender = true;
    try {
      if (this.mode === 'single') {
        this.setAttribute('value', this.withTime(parsed));
      } else if (this.mode === 'range') {
        // Primeira digitação vira start; com start preenchido, vira end.
        if (!this.getAttr('start') || (this.getAttr('start') && this.getAttr('end'))) {
          this.setAttribute('start', this.withTime(parsed));
          this.removeAttribute('end');
        } else {
          const [a, b] = [this.getAttr('start')!.split('T')[0]!, parsed].sort();
          this.setAttribute('start', this.withTime(a));
          this.setAttribute('end', this.withTime(b));
        }
      } else {
        const list = this.values.filter((v) => v.split('T')[0] !== parsed);
        list.push(this.withTime(parsed));
        this.values = list;
      }
    } finally {
      this._suppressRender = false;
    }

    if (this.mode === 'single') {
      this.emitChange({ value: this.value });
    } else if (this.mode === 'range') {
      this.emitChange({ start: this.getAttr('start'), end: this.getAttr('end') });
    } else {
      this.emitChange({ values: this.values });
    }
    this.render();
  }
}

export function defineFxDatepicker(): typeof FxDatepicker {
  return defineElement('fx-datepicker', FxDatepicker);
}

