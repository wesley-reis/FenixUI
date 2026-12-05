import { describe, it, expect } from 'vitest';
import './index';

describe('fx-accordion / fx-accordion-panel', () => {
  it('registra os dois componentes', () => {
    expect(customElements.get('fx-accordion')).toBeDefined();
    expect(customElements.get('fx-accordion-panel')).toBeDefined();
  });

  it('modo single: abre um painel e fecha o outro', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion>
        <fx-accordion-panel value="p1" header="Titulo 1">Conteudo 1</fx-accordion-panel>
        <fx-accordion-panel value="p2" header="Titulo 2">Conteudo 2</fx-accordion-panel>
      </fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const acc = document.querySelector('fx-accordion')!;
    const panels = acc.querySelectorAll('fx-accordion-panel');
    // Primeiro painel aberto por padrao.
    expect(panels[0].hasAttribute('expanded')).toBe(true);
    // Clica no segundo: fecha o primeiro.
    (panels[1].shadowRoot!.querySelector('.header') as HTMLElement).click();
    await Promise.resolve();
    expect(panels[0].hasAttribute('expanded')).toBe(false);
    expect(panels[1].hasAttribute('expanded')).toBe(true);
    acc.remove();
  });

  it('modo multiple: mantem os outros abertos', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion multiple value="p1">
        <fx-accordion-panel value="p1" header="T1">C1</fx-accordion-panel>
        <fx-accordion-panel value="p2" header="T2">C2</fx-accordion-panel>
      </fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const acc = document.querySelector('fx-accordion[multiple]')!;
    const panels = acc.querySelectorAll('fx-accordion-panel');
    (panels[1].shadowRoot!.querySelector('.header') as HTMLElement).click();
    await Promise.resolve();
    expect(panels[0].hasAttribute('expanded')).toBe(true);
    expect(panels[1].hasAttribute('expanded')).toBe(true);
    // Fecha p1 novamente: p2 continua aberto.
    (panels[0].shadowRoot!.querySelector('.header') as HTMLElement).click();
    await Promise.resolve();
    expect(panels[0].hasAttribute('expanded')).toBe(false);
    expect(panels[1].hasAttribute('expanded')).toBe(true);
    acc.remove();
  });

  it('emite change com os valores ativos', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion>
        <fx-accordion-panel value="a" header="A">A</fx-accordion-panel>
      </fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const acc = document.querySelector('fx-accordion')!;
    let detail: { value: string[] } | null = null;
    acc.addEventListener('fx-accordion-change', (e) => { detail = (e as CustomEvent).detail; });
    const panel = acc.querySelector('fx-accordion-panel')!;
    (panel.shadowRoot!.querySelector('.header') as HTMLElement).click();
    await Promise.resolve();
    expect(detail!.value).toEqual([]);
    acc.remove();
  });

  it('painel disabled nao abre', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion>
        <fx-accordion-panel value="d" header="D" disabled>C</fx-accordion-panel>
      </fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const acc = document.querySelector('fx-accordion')!;
    const panel = acc.querySelector('fx-accordion-panel')!;
    (panel.shadowRoot!.querySelector('.header') as HTMLElement).click();
    await Promise.resolve();
    expect(panel.hasAttribute('expanded')).toBe(false);
    acc.remove();
  });
});

describe('fx-accordion-header (HTML personalizado via slot)', () => {
  it('registra o componente', () => {
    expect(customElements.get('fx-accordion-header')).toBeDefined();
  });

  /**
   * O header custom fica no SEGUNDO painel: o accordion auto-abre o primeiro,
   * então o segundo começa FECHADO e o teste de toggle é inequívoco.
   */
  async function mountHeader(): Promise<{ acc: HTMLElement; painel: HTMLElement }> {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion>
        <fx-accordion-panel value="p1" header="Simples">C1</fx-accordion-panel>
        <fx-accordion-panel value="p2">
          <fx-accordion-header><div class="head-custom">Pedido #1234</div><button type="button" class="btn-header">Abrir</button></fx-accordion-header>
          C2
        </fx-accordion-panel>
      </fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const acc = document.querySelector('fx-accordion')!;
    const painel = acc.querySelectorAll('fx-accordion-panel')[1]!;
    return { acc, painel };
  }

  it('projeta o header via slot sem clonar (nó continua no light DOM)', async () => {
    const { acc, painel } = await mountHeader();
    const headerEl = painel.querySelector('fx-accordion-header')!;
    // O painel atribui o slot nomeado (projeção, não clone de innerHTML).
    expect(headerEl.getAttribute('slot')).toBe('custom-header');
    const slot = painel.shadowRoot!.querySelector('slot[name="custom-header"]');
    expect(slot).toBeTruthy();
    // O conteúdo segue no light DOM: CSS do documento (Tailwind) e listeners
    // do framework (@click do Vue) continuam valendo.
    expect(headerEl.querySelector('.head-custom')).toBeTruthy();
    acc.remove();
  });

  it('clique em BOTÃO do header custom não abre/fecha o painel', async () => {
    const { acc, painel } = await mountHeader();
    expect(painel.hasAttribute('expanded')).toBe(false); // começa fechado
    (painel.querySelector('.btn-header') as HTMLElement).click();
    await Promise.resolve();
    expect(painel.hasAttribute('expanded')).toBe(false);
    acc.remove();
  });

  it('clique em conteúdo NÃO interativo do header custom abre/fecha o painel', async () => {
    const { acc, painel } = await mountHeader();
    expect(painel.hasAttribute('expanded')).toBe(false);
    (painel.querySelector('.head-custom') as HTMLElement).click();
    await Promise.resolve();
    expect(painel.hasAttribute('expanded')).toBe(true);
    acc.remove();
  });

  it('header inserido DEPOIS da conexão é pego pelo observer', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion><fx-accordion-panel value="late">C</fx-accordion-panel></fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const panel = document.querySelector('fx-accordion-panel')!;
    const header = document.createElement('fx-accordion-header');
    header.innerHTML = '<b>Tardio</b>';
    panel.prepend(header);
    await new Promise((r) => setTimeout(r, 0));
    expect(header.getAttribute('slot')).toBe('custom-header');
    expect(panel.shadowRoot!.querySelector('slot[name="custom-header"]')).toBeTruthy();
    panel.closest('fx-accordion')!.remove();
  });

  it('sem fx-accordion-header, vale o atributo header (fallback)', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<fx-accordion><fx-accordion-panel value="p" header="Titulo simples">C</fx-accordion-panel></fx-accordion>`
    );
    await new Promise((r) => setTimeout(r, 0));
    const panel = document.querySelector('fx-accordion-panel')!;
    expect(panel.shadowRoot!.querySelector('slot[name="header"]')!.textContent).toContain('Titulo simples');
    panel.closest('fx-accordion')!.remove();
  });
});
