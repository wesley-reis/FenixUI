import { describe, it, expect, beforeEach } from 'vitest';
import './index';

function mount(html: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  const el = wrapper.firstElementChild as HTMLElement;
  document.body.appendChild(wrapper);
  return el;
}

const opts =
  '<option value="a">Alpha</option><option value="b">Beta</option><option value="c">Gama</option>';

describe('fx-multiselect', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('é registrado e renderiza opções do light DOM', () => {
    expect(customElements.get('fx-multiselect')).toBeTruthy();
    const el = mount(`<fx-multiselect>${opts}</fx-multiselect>`);
    expect(el.shadowRoot!.querySelectorAll('.opt').length).toBe(3);
  });

  it('seleciona múltiplos valores e emite change com array', () => {
    const el = mount(`<fx-multiselect>${opts}</fx-multiselect>`) as any;
    const received: unknown[] = [];
    el.addEventListener('change', (e: Event) => received.push((e as CustomEvent).detail.values));
    const shadow = el.shadowRoot as ShadowRoot;
    const optButtons = shadow.querySelectorAll<HTMLElement>('.opt');
    optButtons.forEach((o) => o.click());
    expect(el.values).toEqual(['a', 'b', 'c']);
    expect(received.at(-1)).toEqual(['a', 'b', 'c']);
    // chips visíveis
    expect(el.shadowRoot.querySelectorAll('.chip').length).toBe(3);
  });

  it('remove item individual pelo × do chip', () => {
    const el = mount(`<fx-multiselect values="a,b">${opts}</fx-multiselect>`) as any;
    expect(el.values).toEqual(['a', 'b']);
    (el.shadowRoot.querySelector('.chip__x') as HTMLElement).click();
    expect(el.values).toEqual(['b']);
  });

  it('clearable limpa tudo e emite values vazio', () => {
    const el = mount(`<fx-multiselect clearable values="a">${opts}</fx-multiselect>`) as any;
    let detail: any;
    el.addEventListener('change', (e: Event) => { detail = (e as CustomEvent).detail; });
    (el.shadowRoot.querySelector('.clear') as HTMLElement).click();
    expect(el.values).toEqual([]);
    expect(detail.values).toEqual([]);
  });

  it('searchable filtra opções e mostra no-results', () => {
    const el = mount(
      `<fx-multiselect searchable no-results="Nada aqui">${opts}</fx-multiselect>`,
    ) as any;
    const shadow = () => el.shadowRoot as ShadowRoot;
    let search = shadow().querySelector('.search') as HTMLInputElement;
    search.value = 'bet';
    search.dispatchEvent(new Event('input'));
    const visible = shadow().querySelectorAll('.opt');
    expect(visible.length).toBe(1);
    expect(visible[0].textContent?.trim()).toBe('Beta');
    // Re-consulta: o campo é recriado a cada render.
    search = shadow().querySelector('.search') as HTMLInputElement;
    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
    expect(shadow().querySelector('.empty')?.textContent).toContain('Nada aqui');
  });

  it('searchable: busca ignora acentos (com ou sem acento)', () => {
    const el = mount(
      `<fx-multiselect searchable>
        <option value="sp">São Paulo</option>
        <option value="rj">Rio de Janeiro</option>
        <option value="bsb">Brasília</option>
      </fx-multiselect>`,
    ) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();

    const type = (term: string): string[] => {
      const input = el.shadowRoot.querySelector('.search') as HTMLInputElement;
      input.value = term;
      input.dispatchEvent(new Event('input'));
      return [...el.shadowRoot.querySelectorAll('.opt')].map(
        (o: Element) => o.textContent?.trim() ?? '',
      );
    };

    expect(type('sao')).toEqual(['São Paulo']);
    expect(type('são')).toEqual(['São Paulo']);
    expect(type('brasilia')).toEqual(['Brasília']);
    expect(type('RIO')).toEqual(['Rio de Janeiro']);
  });

  it('abre/fecha o painel com o trigger e clique fora', () => {
    const el = mount(`<fx-multiselect>${opts}</fx-multiselect>`) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    expect(el.hasAttribute('open')).toBe(true);
    const panel = el.shadowRoot.querySelector('.panel') as HTMLElement;
    expect(getComputedStyle(panel).display).not.toBe('none');
    document.body.click();
    expect(el.hasAttribute('open')).toBe(false);
  });

  it('clearable mostra contador no painel e o × de limpar fica só no trigger', () => {
    const el = mount(`<fx-multiselect clearable values="a,b">${opts}</fx-multiselect>`) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    const header = el.shadowRoot.querySelector('.panel-header') as HTMLElement;
    expect(header.textContent).toContain('2 selecionados');
    // Sem texto "Limpar tudo" no popover: o × do campo cumpre esse papel.
    expect(header.textContent).not.toContain('Limpar tudo');
    expect(el.shadowRoot.querySelector('.clear-all')).toBeNull();
    (el.shadowRoot.querySelector('.clear') as HTMLElement).click();
    expect(el.values).toEqual([]);
    // Painel permanece aberto para nova seleção.
    expect(el.hasAttribute('open')).toBe(true);
  });
});

describe('fx-multiselect — selecionar todos (show-select-all)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('sem o atributo o checkbox não existe; com o atributo, seleciona todos', () => {
    const sem = mount(`<fx-multiselect>${opts}</fx-multiselect>`) as any;
    (sem.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    expect(sem.shadowRoot.querySelector('.select-all')).toBeNull();
    sem.remove();

    const el = mount(`<fx-multiselect show-select-all>${opts}</fx-multiselect>`) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    const box = el.shadowRoot.querySelector('.select-all-box') as HTMLInputElement;
    expect((el.shadowRoot.querySelector('.select-all span') as HTMLElement).textContent).toBe('Selecionar todos');
    box.click();
    expect(el.values).toEqual(['a', 'b', 'c']);
    // Com tudo selecionado: checked e rótulo "Desmarcar todos".
    const box2 = el.shadowRoot.querySelector('.select-all-box') as HTMLInputElement;
    expect(box2.checked).toBe(true);
    expect((el.shadowRoot.querySelector('.select-all span') as HTMLElement).textContent).toBe('Desmarcar todos');
  });

  it('seleção parcial deixa o checkbox indeterminado', () => {
    const el = mount(`<fx-multiselect show-select-all values="a">${opts}</fx-multiselect>`) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    const box = el.shadowRoot.querySelector('.select-all-box') as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box.checked).toBe(false);
    expect((el.shadowRoot.querySelector('.select-all span') as HTMLElement).textContent).toBe('Selecionar todos');
  });

  it('"Desmarcar todos" limpa a seleção e emite change', () => {
    // Tudo selecionado → rótulo "Desmarcar todos".
    const el = mount(`<fx-multiselect show-select-all values="a,b,c">${opts}</fx-multiselect>`) as any;
    let detail: any;
    el.addEventListener('change', (e: Event) => { detail = (e as CustomEvent).detail; });
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    expect((el.shadowRoot.querySelector('.select-all span') as HTMLElement).textContent).toBe('Desmarcar todos');
    (el.shadowRoot.querySelector('.select-all-box') as HTMLElement).click();
    expect(el.values).toEqual([]);
    expect(detail.values).toEqual([]);
    expect((el.shadowRoot.querySelector('.select-all span') as HTMLElement).textContent).toBe('Selecionar todos');
  });

  it('com pesquisa ativa, "Selecionar todos" aplica só aos filtrados', () => {
    const el = mount(
      `<fx-multiselect show-select-all searchable>${opts}<option value="d">Delta</option></fx-multiselect>`,
    ) as any;
    (el.shadowRoot.querySelector('.trigger') as HTMLElement).click();
    const search = el.shadowRoot.querySelector('.search') as HTMLInputElement;
    search.value = 'gam'; // só Gama
    search.dispatchEvent(new Event('input'));
    (el.shadowRoot.querySelector('.select-all-box') as HTMLElement).click();
    expect(el.values).toEqual(['c']);
  });
});

describe('fx-multiselect — limite de chips (max-chips)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  const muitos =
    '<option value="a">Alpha</option><option value="b">Beta</option><option value="c">Gama</option>' +
    '<option value="d">Delta</option><option value="e">Epsilon</option><option value="z">Zeta</option>';

  it('padrão 4: 6 selecionados → 4 chips + chip "+2" (sem ×)', () => {
    const el = mount(`<fx-multiselect values="a,b,c,d,e,z">${muitos}</fx-multiselect>`) as any;
    const shadow = el.shadowRoot as ShadowRoot;
    const chips = shadow.querySelectorAll('.lead > .chip:not(.chip--more)');
    expect(chips.length).toBe(4);
    const more = shadow.querySelector('.chip--more') as HTMLElement;
    expect(more).toBeTruthy();
    expect(more.textContent).toBe('+2');
    expect(more.querySelector('.chip__x')).toBeNull();
  });

  it('max-chips="2" limita a 2 chips e "+4"; clicar no +N abre o painel', () => {
    const el = mount(`<fx-multiselect max-chips="2" values="a,b,c,d,e,z">${muitos}</fx-multiselect>`) as any;
    const shadow = el.shadowRoot as ShadowRoot;
    expect(shadow.querySelectorAll('.lead > .chip:not(.chip--more)').length).toBe(2);
    expect(shadow.querySelector('.chip--more')!.textContent).toBe('+4');
    (shadow.querySelector('.trigger') as HTMLElement).click();
    expect(el.hasAttribute('open')).toBe(true);
    // O total continua no cabeçalho do painel.
    expect(shadow.querySelector('.count')!.textContent).toContain('6 selecionados');
  });

  it('max-chips="0" desativa o limite (mostra todos)', () => {
    const el = mount(`<fx-multiselect max-chips="0" values="a,b,c,d,e,z">${muitos}</fx-multiselect>`) as any;
    expect(el.shadowRoot.querySelectorAll('.lead > .chip').length).toBe(6);
    expect(el.shadowRoot.querySelector('.chip--more')).toBeNull();
  });

  it('abaixo do limite nada muda e o +N se atualiza ao remover chip', () => {
    const el = mount(`<fx-multiselect values="a,b,c,d,e,z">${muitos}</fx-multiselect>`) as any;
    const shadow = el.shadowRoot as ShadowRoot;
    // Remover um chip: 5 selecionados → 4 chips + "+1".
    (shadow.querySelector('.chip__x') as HTMLElement).click();
    expect(el.values.length).toBe(5);
    expect((shadow.querySelector('.chip--more') as HTMLElement).textContent).toBe('+1');
    // Remover até ficar dentro do limite: some o +N.
    for (let i = 0; i < 2; i++) {
      (shadow.querySelector('.chip__x') as HTMLElement).click();
    }
    expect(el.values.length).toBe(3);
    expect(shadow.querySelector('.chip--more')).toBeNull();
  });
});
