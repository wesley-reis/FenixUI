import { FxFormElement } from '../../core/form-element';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';

/**
 * <fx-switch> — Interruptor ligado/desligado (role="switch").
 *
 * Form-Associated Custom Element: dentro de um <form> entra no FormData
 * (via atributo `name`) com `value` (ou 'on') quando ligado — desligado
 * não envia nada, igual ao checkbox. Recebe reset/disable do form.
 *
 * O texto do slot (light DOM) é o rótulo clicável.
 * Atributos: checked, disabled, value, name, size (sm|md|lg).
 * Eventos: `change` e `checkedChange` (composed, detail: { checked, value }) —
 * `checkedChange` é o par do two-way binding do Angular (`[checked]` +
 * `(checkedChange)="x = $event.detail.checked"`).
 *
 * Vue: use `:checked="estado"` + `@change` (o `v-model` padrão de elemento
 * customizado usa `value` + `input`, não `checked`).
 */
export class FxSwitch extends FxFormElement {
  static override styles = css`
    :host {
      display: inline-flex;
      vertical-align: middle;
      font-family: var(--fx-font-family);
      font-size: var(--fx-font-size);
      /* Medidas do switch: presets por atributo size, todas sobrescrevíveis
         por CSS/classe no elemento (--fx-switch-*) sem precisar de novo preset. */
      --fx-switch-track-w: 40px;
      --fx-switch-track-h: 22px;
      --fx-switch-thumb: 16px;
      --fx-switch-pad: 3px;
    }
    .switch {
      display: inline-flex;
      align-items: center;
      gap: var(--fx-space-sm);
      cursor: pointer;
      user-select: none;
      background: none;
      border: none;
      padding: 0;
      color: var(--fx-text-default);
      font: inherit;
    }
    .track {
      position: relative;
      width: var(--fx-switch-track-w);
      height: var(--fx-switch-track-h);
      border-radius: var(--fx-radius-full);
      background: var(--fx-border-default);
      flex-shrink: 0;
      transition: background-color var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    .thumb {
      position: absolute;
      top: var(--fx-switch-pad);
      left: var(--fx-switch-pad);
      width: var(--fx-switch-thumb);
      height: var(--fx-switch-thumb);
      border-radius: var(--fx-radius-full);
      background: #fff;
      box-shadow: var(--fx-shadow-sm);
      transition: transform var(--fx-motion-duration-normal) var(--fx-motion-easing);
    }
    :host([checked]) .track { background: var(--fx-color-primary); }
    /* Curso = trilho − thumb − 2×pad (vale para qualquer medida customizada). */
    :host([checked]) .thumb {
      transform: translateX(calc(var(--fx-switch-track-w) - var(--fx-switch-thumb) - 2 * var(--fx-switch-pad)));
    }
    .switch:focus-visible .track {
      outline: none;
      box-shadow: var(--fx-effect-focus-ring, none);
    }
    .label { display: inline-flex; align-items: center; }
    :host([disabled]) .switch { opacity: 0.55; cursor: not-allowed; pointer-events: none; }
    /* Escala: sm 32×18 · md 40×22 (padrão) · lg 48×26 */
    :host([size='sm']) {
      --fx-switch-track-w: 32px;
      --fx-switch-track-h: 18px;
      --fx-switch-thumb: 14px;
      --fx-switch-pad: 2px;
    }
    :host([size='lg']) {
      --fx-switch-track-w: 48px;
      --fx-switch-track-h: 26px;
      --fx-switch-thumb: 18px;
      --fx-switch-pad: 4px;
    }
  `;

  static override get observedAttributes(): string[] {
    return ['checked', 'disabled', 'size'];
  }

  /** Tamanho da trilha. Padrão: `'md'`. */
  get size(): string {
    const s = this.getAttr('size', 'md');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(value: string) {
    this.setAttribute('size', value);
  }

  get checked(): boolean {
    return this.hasAttr('checked');
  }
  set checked(value: boolean) {
    this.toggleAttr('checked', Boolean(value));
  }

  get disabled(): boolean {
    return this.hasAttr('disabled');
  }
  set disabled(value: boolean) {
    this.toggleAttr('disabled', Boolean(value));
  }

  /** getter/setter `value` → espelho do atributo `value` (o v-model do Vue lê a propriedade). */
  get value(): string { return this.getAttr('value'); }
  set value(v: string | null | undefined) {
    this.setAttribute('value', v == null ? '' : String(v));
    // Se o switch já está ligado, o FormData precisa refletir o novo valor.
    this.updateFormValue();
  }

  /** No FormData: `value` (ou 'on') quando ligado; null (não envia) quando não. */
  protected override getFormValue(): string | FormData | null {
    return this.checked ? (this.getAttr('value') || 'on') : null;
  }

  protected override render(): void {
    this.setTemplate(`
      <button class="switch" part="switch" type="button" role="switch"
        aria-checked="${this.checked}" ${this.hasAttr('disabled') ? 'disabled' : ''}>
        <span class="track" part="track"><span class="thumb" part="thumb"></span></span>
        <span class="label" part="label"><slot></slot></span>
      </button>
    `);

    const btn = this.root.querySelector<HTMLButtonElement>('.switch');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (this.hasAttr('disabled')) return;
      this.checked = !this.checked;
      btn.setAttribute('aria-checked', String(this.checked));
      this.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail: { checked: this.checked },
        }),
      );
      // Two-way binding do Angular: [checked] + (checkedChange)="x = $event.detail.checked".
      this.dispatchEvent(
        new CustomEvent('checkedChange', {
          bubbles: true,
          composed: true,
          detail: { checked: this.checked, value: this.getAttr('value') },
        }),
      );
    });

    // Publica name/value no form (ElementInternals) a cada render.
    this.updateFormValue();
  }

  /** Estado marcado inicial (para form.reset() restaurar). */
  private _initialChecked = false;
  private _initialCheckedCaptured = false;

  protected override connectedCallback(): void {
    if (!this._initialCheckedCaptured) {
      this._initialCheckedCaptured = true;
      this._initialChecked = this.checked;
    }
    super.connectedCallback();
  }

  /** form.reset(): restaura o estado inicial (desligado por padrão). */
  override formResetCallback(): void {
    this.checked = this._initialChecked;
    const btn = this.root.querySelector<HTMLButtonElement>('.switch');
    if (btn) btn.setAttribute('aria-checked', String(this.checked));
    this.updateFormValue();
  }
}

export function defineFxSwitch(): typeof FxSwitch {
  return defineElement('fx-switch', FxSwitch);
}
