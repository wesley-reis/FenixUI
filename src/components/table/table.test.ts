import { describe, it, expect, beforeEach } from 'vitest';
import './index';

const ROWS = [
  { id: 1, nome: 'Ana', idade: 30 },
  { id: 2, nome: 'Bruno', idade: 25 },
  { id: 3, nome: 'Carla', idade: 35 },
  { id: 4, nome: 'Diego', idade: 28 },
  { id: 5, nome: 'Elisa', idade: 22 },
  { id: 6, nome: 'Felipe', idade: 40 },
];

function mount(html: string, data?: unknown[]): HTMLElement {
  const w = document.createElement('div');
  w.innerHTML = html;
  const el = w.firstElementChild as HTMLElement;
  if (data) (el as any).data = data;
  document.body.appendChild(w);
  return el as HTMLElement;
}

const COLS = `
  <fx-column field="nome" header="Nome" sortable filterable></fx-column>
  <fx-column field="idade" header="Idade" sortable></fx-column>`;

/* ---- Ações declarativas (data-action → fx-table-action) ---- */

describe('fx-table — ações declarativas (data-action)', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  function mountAcoes(): HTMLElement {
    return mount(
      `<fx-table>
        <fx-column field="nome" header="Nome"></fx-column>
        <fx-column field="acoes" header="Ações">
          <fx-cell><button data-action="editar">Editar {{ row.nome }}</button><button data-action="excluir">Excluir</button></fx-cell>
        </fx-column>
      </fx-table>`,
      ROWS,
    );
  }

  it('emite fx-table-action com o nome da ação ao clicar no botão da célula', () => {
    const el = mountAcoes() as any;
    let detail: unknown;
    el.addEventListener('fx-table-action', (e: Event) => { detail = (e as CustomEvent).detail; });
    // O botão vive num placeholder do light DOM (projetado no <td>): o clique
    // borbulha pela árvore clara até o host, que delega.
    const btn = el.querySelector('[data-fx-cell-out] [data-action="editar"]') as HTMLElement;
    expect(btn).toBeTruthy();
    expect(btn.textContent).toBe('Editar Ana');
    btn.click();
    expect((detail as any)?.action).toBe('editar');
  });

  it('cada data-action da mesma célula emite a ação correta', () => {
    const el = mountAcoes() as any;
    const acoes: string[] = [];
    el.addEventListener('fx-table-action', (e: Event) => { acoes.push((e as CustomEvent).detail.action); });
    (el.querySelector('[data-fx-cell-out] [data-action="editar"]') as HTMLElement).click();
    (el.querySelector('[data-fx-cell-out] [data-action="excluir"]') as HTMLElement).click();
    expect(acoes).toEqual(['editar', 'excluir']);
  });

  it('clique numa ação NÃO emite row-click', () => {
    const el = mountAcoes() as any;
    const eventos: string[] = [];
    el.addEventListener('fx-table-action', () => eventos.push('action'));
    el.addEventListener('fx-table-row-click', () => eventos.push('row-click'));
    (el.querySelector('[data-fx-cell-out] [data-action="editar"]') as HTMLElement).click();
    expect(eventos).toEqual(['action']);
  });

  it('row-click segue normal em linha sem ação clicada', () => {
    const el = mountAcoes() as any;
    let detail: unknown;
    el.addEventListener('fx-table-row-click', (e: Event) => { detail = (e as CustomEvent).detail; });
    el.shadowRoot!.querySelector('tbody tr')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    expect((detail as any)?.row?.nome).toBe('Ana');
  });

  it('resolve a linha (row/index) a partir do composedPath', () => {
    // O caminho completo (com o <tr>) só existe na flattened tree dos
    // navegadores; aqui validamos o resolvedor interno diretamente.
    const el = mountAcoes() as any;
    let detail: unknown;
    el.addEventListener('fx-table-action', (e: Event) => { detail = (e as CustomEvent).detail; });
    const trigger = el.querySelector('[data-action="editar"]') as HTMLElement;
    const tr = el.shadowRoot!.querySelector('tbody tr')!;
    const fakePath = [trigger, tr, el.shadowRoot!.querySelector('tbody')!, el];
    (el as any)._dispatchActionFromPath(fakePath);
    expect((detail as any)?.action).toBe('editar');
    expect((detail as any)?.index).toBe(0);
    expect((detail as any)?.row?.nome).toBe('Ana');
  });

  it('ações continuam funcionando após troca de data (caminho rápido)', () => {
    const el = mountAcoes() as any;
    let action: unknown;
    el.addEventListener('fx-table-action', (e: Event) => { action = (e as CustomEvent).detail.action; });
    (el as any).data = ROWS.slice(2); // Carla, Diego…
    const btn = el.querySelector('[data-action="excluir"]') as HTMLElement;
    expect(btn.textContent).toBe('Excluir');
    btn.click();
    expect(action).toBe('excluir');
  });

  it('sem data-action, clique na célula não emite fx-table-action', () => {
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"><fx-cell><button>Sem ação</button></fx-cell></fx-column></fx-table>`, ROWS) as any;
    let disparos = 0;
    el.addEventListener('fx-table-action', () => { disparos++; });
    (el.querySelector('button') as HTMLElement).click();
    expect(disparos).toBe(0);
  });
});

describe('fx-table', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('renderiza colunas do light DOM e todas as linhas', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelectorAll('th').length).toBeGreaterThanOrEqual(2);
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(6);
    expect(el.shadowRoot!.textContent).toContain('Ana');
  });

  it('ordena ao clicar no header sortable', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS) as any;
    let detail: unknown;
    el.addEventListener('fx-table-sort-change', (e: Event) => { detail = (e as CustomEvent).detail; });
    const th = el.shadowRoot.querySelector('th[data-field="nome"]')!;
    th.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((detail as any)?.direction).toBe('asc');
    th.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((detail as any)?.direction).toBe('desc');
  });

  it('filtra por coluna preservando o foco', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;
    const inp = root.querySelector<HTMLInputElement>('.filter[data-field="nome"]')!;
    inp.value = 'ana';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const rows = root.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(root.activeElement?.classList.contains('filter')).toBeTruthy();
  });

  it('pagina com rows por página e emite page-change', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS) as any;
    const root = el.shadowRoot!;
    expect(root.querySelectorAll('tbody tr').length).toBe(2);
    let detail: unknown;
    el.addEventListener('fx-table-page-change', (e: Event) => { detail = (e as CustomEvent).detail; });
    const next = root.querySelector('[data-pg="next"]') as HTMLButtonElement;
    next.click();
    expect((detail as any)?.page).toBe(2);
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('com muitas páginas o pager usa janela com elipses (não 1.000 botões)', () => {
    const el = mount(`<fx-table lazy total="10000" pagination rows="10">${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;
    const numeros = [...root.querySelectorAll('.pg-btn[part="page"]')].map((b) => Number(b.textContent));
    expect(numeros).toEqual([1, 2, 3, 4, 5, 1000]);
    expect(root.querySelectorAll('.pg-btn[part="page"]').length).toBeLessThanOrEqual(6);
    expect(root.querySelectorAll('.pager [part="ellipsis"]')).toHaveLength(1);
    expect(root.querySelector('.pager .info')!.textContent).toContain('Página 1 de 1000');
  });

  it('primeira/última movem a janela de páginas e atualizam aria-current', () => {
    const el = mount(`<fx-table lazy total="10000" pagination rows="10">${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;

    (root.querySelector('[data-pg="last"]') as HTMLButtonElement).click();
    expect([...root.querySelectorAll('.pg-btn[part="page"]')].map((b) => Number(b.textContent))).toEqual([1, 996, 997, 998, 999, 1000]);
    expect(root.querySelector('.pg-btn[aria-current="page"]')!.textContent).toBe('1000');
    expect(root.querySelectorAll('.pg-btn[aria-current="page"]').length).toBe(1);

    (root.querySelector('[data-pg="first"]') as HTMLButtonElement).click();
    expect([...root.querySelectorAll('.pg-btn[part="page"]')].map((b) => Number(b.textContent))).toEqual([1, 2, 3, 4, 5, 1000]);
    expect(root.querySelector('.pg-btn[aria-current="page"]')!.textContent).toBe('1');
  });

  it('emite row-click com o dado da linha', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS) as any;
    let detail: unknown;
    el.addEventListener('fx-table-row-click', (e: Event) => { detail = (e as CustomEvent).detail; });
    // row-click agora vem de delegação no HOST do componente: o evento
    // sintético precisa ser composed (como todo clique real de usuário)
    // para cruzar a fronteira do shadow root.
    el.shadowRoot!.querySelector('tbody tr')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    expect((detail as any)?.row?.nome).toBe('Ana');
  });

  it('usa <fx-select> temático para itens por página', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;
    expect(root.querySelector('select')).toBeNull();
    const sel = root.querySelector('fx-select.rows-sel') as HTMLElement;
    expect(sel).toBeTruthy();
    expect(sel.getAttribute('placement')).toBe('top');
    // Escolhe a opção "5" no dropdown customizado.
    const opt = sel.shadowRoot!.querySelector('.opt[data-value="5"]') as HTMLElement;
    expect(opt).toBeTruthy();
    opt.click();
    expect(el.getAttribute('rows')).toBe('5');
  });

  it('lazy e booleanos têm setters (Vue escreve propriedades)', () => {
    const el = mount(`<fx-table lazy loading striped hover pagination>${COLS}</fx-table>`, ROWS) as any;
    expect(el.lazy).toBe(true);
    el.lazy = false;
    el.loading = false;
    el.striped = false;
    el.hover = false;
    el.pagination = false;
    expect(el.hasAttribute('lazy')).toBe(false);
    expect(el.hasAttribute('loading')).toBe(false);
    expect(el.hasAttribute('striped')).toBe(false);
    expect(el.hasAttribute('hover')).toBe(false);
    expect(el.hasAttribute('pagination')).toBe(false);
  });
});

/* ---- Templates de célula (PrimeNG-style) ---- */

describe('fx-table — templates de célula', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('renderiza {{ value }} simples num template', () => {
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"><template>{{ value }}</template></fx-column></fx-table>`, ROWS);
    expect(el.shadowRoot!.textContent).toContain('Ana');
  });

  it('renderiza pipe de currency (R$)', () => {
    const data = [{ id: 1, preco: 1500.5 }];
    const el = mount(`<fx-table><fx-column field="preco" header="Preço"><template>{{ value | currency }}</template></fx-column></fx-table>`, data);
    expect(el.shadowRoot!.textContent).toContain('R$');
    expect(el.shadowRoot!.textContent).toContain('1.500,50');
  });

  it('renderiza pipe de date com estilo short', () => {
    const data = [{ id: 1, data: new Date(2024, 0, 15) }];
    const el = mount(`<fx-table><fx-column field="data" header="Data"><template>{{ value | date: 'short' }}</template></fx-column></fx-table>`, data);
    expect(el.shadowRoot!.textContent).toContain('15/01/2024');
  });

  it('renderiza ternário condicional', () => {
    const el = mount(`<fx-table><fx-column field="idade" header="Idade"><template>{{ value }} - {{ value >= 30 ? 'senior' : 'junior' }}</template></fx-column></fx-table>`, ROWS);
    expect(el.shadowRoot!.textContent).toContain('30 - senior');
  });

  it('renderiza ícone dinâmico via acesso a row.ativo', () => {
    const data = [{ id: 1, nome: 'Ana', ativo: true }];
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"><template><i class="pi pi-{{ row.ativo ? 'check' : 'times' }}"></i></template></fx-column></fx-table>`, data);
    expect(el.shadowRoot!.querySelector('td')?.innerHTML).toContain('pi-check');
  });

  it('suporta conteúdo direto no fx-column (não usa <template>)', () => {
    const el = mount(`<fx-table><fx-column field="idade" header="Idade">{{ value }} anos</fx-column></fx-table>`, ROWS);
    expect(el.shadowRoot!.textContent).toContain('30 anos');
  });

  it('suporta múltiplas expressões no mesmo template', () => {
    const data = [{ id: 1, nome: 'Ana', idade: 30 }];
    const el = mount(`<fx-table><fx-column field="id" header="ID"><template>{{ value }}: {{ row.nome }} ({{ row.idade }} anos)</template></fx-column></fx-table>`, data);
    expect(el.shadowRoot!.textContent).toContain('1: Ana (30 anos)');
  });

  it('escapa HTML do valor da célula (previne XSS)', () => {
    const data = [{ id: 1, nome: '<img src=x onerror=alert(1)>' }];
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"></fx-column></fx-table>`, data);
    expect(el.shadowRoot!.querySelector('td')?.innerHTML).not.toContain('<img');
  });
});

/* ---- Template de célula imune a frameworks (Vue/React/Angular) ---- */

describe('fx-table — <fx-cell> (template seguro para frameworks)', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('<fx-cell> renderiza igual ao <template> legado', () => {
    const el = mount(`<fx-table><fx-column field="salario" header="Salário"><fx-cell>R$ {{ value | number }}</fx-cell></fx-column></fx-table>`,
      [{ id: 1, salario: 1234.5 }]);
    expect(el.shadowRoot!.querySelector('td')!.textContent).toContain('R$');
    expect(el.shadowRoot!.querySelector('td')!.textContent).toContain('1.234,5');
  });

  it('<fx-cell> aceita pipes, ternários e row.*', () => {
    const el = mount(
      `<fx-table><fx-column field="salario" header="S"><fx-cell>{{ value >= 6000 ? 'Sênior' : 'Júnior' }} de {{ row.cargo }}</fx-cell></fx-column></fx-table>`,
      [{ id: 1, salario: 7000, cargo: 'Dev' }]);
    expect(el.shadowRoot!.querySelector('td')!.textContent).toBe('Sênior de Dev');
  });

  it('<fx-cell> não é renderizado na tela (light DOM do fx-table é inerte)', () => {
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"><fx-cell>{{ value }}</fx-cell></fx-column></fx-table>`, ROWS);
    // O conteúdo-fonte só existe na coluna; o que a tabela projeta são
    // EXCLUSIVAMENTE os slots nomeados por célula (r{linha}c{coluna}) —
    // nenhum slot default que exibiria o light DOM inteiro.
    expect(el.querySelector('fx-cell')?.textContent).toBe('{{ value }}');
    const slots = [...el.shadowRoot!.querySelectorAll('slot')];
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((s) => s.hasAttribute('name') && /^r\d+c\d+$/.test(s.getAttribute('name')!))).toBe(true);
    expect(el.shadowRoot!.textContent).toContain('Ana');
  });

  it('célula com template projeta o HTML avaliado no LIGHT DOM (CSS do documento/Tailwind aplica)', () => {
    const el = mount(
      `<fx-table><fx-column field="nome" header="Nome"><fx-cell><button class="minha-classe">{{ value }}</button></fx-cell></fx-column></fx-table>`,
      ROWS,
    );
    // Placeholder no light DOM: é ele quem recebe as classes do documento.
    const out = el.querySelector('[data-fx-cell-out]') as HTMLElement;
    expect(out).toBeTruthy();
    expect(out.getAttribute('slot')).toBe('r0c0');
    expect(out.querySelector('button')?.classList.contains('minha-classe')).toBe(true);
    expect(out.textContent).toBe('Ana');
    // E o <td> do shadow apenas projeta o slot (fallback com o mesmo HTML).
    const td = el.shadowRoot!.querySelector('tbody tr td')!;
    expect(td.querySelector('slot[name="r0c0"]')).toBeTruthy();
  });

  it('<fx-cell> tem precedência sobre <template> quando ambos existem', () => {
    const el = mount(
      `<fx-table><fx-column field="nome" header="Nome"><template>LEGADO</template><fx-cell>NOVO</fx-cell></fx-column></fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('td')!.textContent).toBe('NOVO');
  });

  it('template="#id" (template solto fora da tabela) foi removido — o atributo é ignorado', () => {
    const tpl = document.createElement('template');
    tpl.id = 'tpl-removido';
    tpl.innerHTML = 'MARKUP EXTERNO';
    document.body.appendChild(tpl);
    const el = mount(`<fx-table><fx-column field="nome" header="Nome" template="#tpl-removido"></fx-column></fx-table>`, ROWS);
    // Sem template interno, a célula cai no valor puro do campo — o markup
    // solto no documento NÃO é mais referenciado.
    expect(el.shadowRoot!.querySelector('td')!.textContent).toBe('Ana');
    expect(el.shadowRoot!.textContent).not.toContain('MARKUP EXTERNO');
    tpl.remove();
  });

  it('<template> legado continua funcionando (compatibilidade)', () => {
    const el = mount(`<fx-table><fx-column field="nome" header="Nome"><template>LEGADO</template></fx-column></fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('td')!.textContent).toBe('LEGADO');
  });

  it('<fx-toolbar> substitui <template slot="toolbar">', () => {
    const el = mount(`<fx-table><fx-toolbar><input data-search-fields="nome"><button>Exportar</button></fx-toolbar>${COLS}</fx-table>`, ROWS);
    const bar = el.shadowRoot!.querySelector('.toolbar')!;
    // O conteúdo vive no light DOM e é projetado via <slot>; os listeners do
    // framework (Vue/React) são preservados.
    expect(bar.querySelector('slot[name="fx-toolbar"]')).toBeTruthy();
    expect(el.querySelector('[data-search-fields]')).toBeTruthy();
    expect(el.querySelector('fx-toolbar')!.textContent).toContain('Exportar');
  });

  it('busca global da <fx-toolbar> slotted filtra as linhas', () => {
    const data = [
      { id: 1, nome: 'Ana', cargo: 'Dev' },
      { id: 2, nome: 'Bruno', cargo: 'QA' },
      { id: 3, nome: 'Carla', cargo: 'Dev' },
    ];
    const el = mount(
      `<fx-table><fx-toolbar><input data-search-fields="cargo"></fx-toolbar><fx-column field="nome" header="Nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column></fx-table>`,
      data,
    );
    const inp = el.querySelector('input') as HTMLInputElement;
    inp.value = 'dev';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('<template slot="toolbar"> legado continua funcionando', () => {
    const el = mount(`<fx-table><template slot="toolbar"><button>Exportar</button></template>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.toolbar')!.textContent).toContain('Exportar');
  });

  it('toolbar="#id" é ignorado — a toolbar vive dentro da tabela (fx-toolbar ou template slot)', () => {
    const bar = document.createElement('div');
    bar.id = 'bar-externa-2';
    bar.innerHTML = '<button>Salvar</button>';
    document.body.appendChild(bar);
    const el = mount(`<fx-table toolbar="#bar-externa-2">${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.toolbar')).toBeNull();
    el.remove();
    bar.remove();
  });
});
/* ---- Header, ordenação e toolbar ---- */

describe('fx-table — header, sort e toolbar', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('mostra a setinha de ordenação em colunas sortable (mesmo sem ordenação ativa)', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const ind = el.shadowRoot!.querySelector('th[data-field="nome"] .sort-ind');
    expect(ind).toBeTruthy();
    expect(ind!.textContent).toBe('⇅');
  });

  it('destaca a setinha quando a coluna está ordenada', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS) as any;
    el.shadowRoot!.querySelector('th[data-field="nome"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const ind = el.shadowRoot!.querySelector('th[data-field="nome"] .sort-ind');
    expect(ind!.className).toContain('active');
    expect(ind!.textContent).toBe('▲');
  });

  it('header usa fundo cinza claro (--fx-surface-surface)', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    expect(style).toMatch(/th\s*\{[^}]*background:\s*var\(--fx-surface-surface\)/s);
  });

  it('host tem fundo opaco para não mostrar o quadriculado', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    expect(style).toMatch(/:host\s*\{[^}]*background:\s*var\(--fx-surface-background\)/s);
  });

  it('hover da paginação não se aplica à página atual', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    expect(style).toContain('.pg-btn:hover:not(:disabled):not([aria-current=');
  });

  it('striped usa a superfície cinza (nunca a cor do fundo do host)', () => {
    const el = mount(`<fx-table striped>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    // Regressão: usava --fx-surface-background, que é a MESMA cor do :host —
    // pintava branco sobre branco e o listrado não aparecia.
    const regra = style.match(/:host\(\[striped\]\) tbody tr:nth-child\(even\)\s*\{[^}]*\}/s)?.[0];
    expect(regra).toBeTruthy();
    expect(regra).toContain('var(--fx-surface-surface');
    expect(regra).not.toContain('--fx-surface-background');
  });

  it('hover das linhas é opt-in pelo atributo hover', () => {
    const el = mount(`<fx-table hover>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    expect(style).toContain(':host([hover]) tbody tr:hover');
    // Não pode sobrar hover de linha incondicional (fora do :host([hover])).
    const regras = style.match(/[^\n]*tbody tr:hover/g) ?? [];
    expect(regras).toHaveLength(1);
    expect(regras[0]).toContain(':host([hover])');
    expect(el.hasAttribute('hover')).toBe(true);
  });

  it('o pager usa glifos da Fenix Icons (não caracteres Unicode)', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;
    const ico = (sel: string) => root.querySelector(`${sel} .fx-icon`)?.textContent;
    expect(ico('[data-pg="first"]')).toBe('first_page');
    expect(ico('[data-pg="prev"]')).toBe('navigate_before');
    expect(ico('[data-pg="next"]')).toBe('navigate_next');
    expect(ico('[data-pg="last"]')).toBe('last_page');
    // Glifos Unicode («, ‹, ›, ») não podem mais aparecer no pager.
    expect(root.querySelector('.pager')!.textContent).not.toMatch(/[«‹›»]/);
  });

  it('o glifo do pager tem 1px a mais que o dígito (altura óptica)', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent;
    expect(style).toMatch(/\.pg-btn \.fx-icon\s*\{\s*font-size:\s*calc\(var\(--fx-font-size\) - 1px\)/s);
  });

  it('o botão de página reserva piso e cresce para números longos (sem cortar)', () => {
    const el = mount(`<fx-table lazy total="116400" pagination rows="10">${COLS}</fx-table>`, ROWS);
    const root = el.shadowRoot!;
    const style = root.querySelector('style')!.textContent!;
    expect(style).toContain('.pg-btn[part="page"]');
    expect(style).toContain('min-width: var(--fx-pagination-btn-min, calc(var(--fx-size-sm) - 8px))');
    expect(style).toContain('white-space: nowrap');
    expect(style).toContain('flex: 0 0 auto');

    // Última página: o número de 5 dígitos aparece COMPLETO no botão ativo.
    (root.querySelector('[data-pg="last"]') as HTMLButtonElement).click();
    const atual = root.querySelector('.pg-btn[aria-current="page"]')!;
    expect(atual.textContent).toBe('11640');
  });

  it('honra a ordenação inicial via sort-field / sort-order', () => {
    const el = mount(`<fx-table sort-field="nome" sort-order="asc">${COLS}</fx-table>`, ROWS);
    const celulas = [...el.shadowRoot!.querySelectorAll('tbody tr td:first-child')].map((td) => td.textContent);
    expect(celulas).toEqual([...celulas].sort((a, b) => a!.localeCompare(b!, 'pt-BR')));
    const desc = mount(`<fx-table sort-field="nome" sort-order="desc">${COLS}</fx-table>`, ROWS);
    const c2 = [...desc.shadowRoot!.querySelectorAll('tbody tr td:first-child')].map((td) => td.textContent);
    expect(c2).toEqual([...c2].sort((a, b) => b!.localeCompare(a!, 'pt-BR')));
  });

  it('renderiza a toolbar acima do header', () => {
    const el = mount(`<fx-table><template slot="toolbar"><button>Exportar</button></template>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.toolbar')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.toolbar')!.textContent).toContain('Exportar');
  });

  it('busca global da toolbar filtra por fields indicados em data-search-fields', () => {
    const data = [
      { id: 1, nome: 'Ana', cargo: 'Dev' },
      { id: 2, nome: 'Bruno', cargo: 'QA' },
      { id: 3, nome: 'Carla', cargo: 'Dev' },
    ];
    const el = mount(`<fx-table><template slot="toolbar"><input data-search-fields="cargo"></template><fx-column field="nome" header="Nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column></fx-table>`, data);
    const inp = el.shadowRoot!.querySelector('[data-search-fields]') as HTMLInputElement;
    inp.value = 'dev';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('busca sem data-search-fields procura em todas as colunas', () => {
    const data = [
      { id: 1, nome: 'Ana', cargo: 'Dev' },
      { id: 2, nome: 'Bruno', cargo: 'QA' },
      { id: 3, nome: 'Carla', cargo: 'Dev' },
    ];
    const el = mount(`<fx-table><template slot="toolbar"><input data-search-fields></template><fx-column field="nome" header="Nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column></fx-table>`, data);
    const inp = el.shadowRoot!.querySelector('[data-search-fields]') as HTMLInputElement;
    inp.value = 'carla';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(1);
  });
});

/* ---- Busca tolerante a acentos ---- */

describe('fx-table — busca ignora acentos', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  const DATA = [
    { id: 1, nome: 'São Paulo', uf: 'SP' },
    { id: 2, nome: 'Brasília', uf: 'DF' },
    { id: 3, nome: 'Goiânia', uf: 'GO' },
  ];

  it('filtro da coluna encontra valor acentuado digitando sem acento', () => {
    const el = mount(
      `<fx-table><fx-column field="nome" header="Nome" filterable></fx-column><fx-column field="uf" header="UF"></fx-column></fx-table>`,
      DATA,
    );
    const inp = el.shadowRoot!.querySelector('.filter[data-field="nome"]') as HTMLInputElement;
    inp.value = 'sao';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const nomes = [...el.shadowRoot!.querySelectorAll('tbody tr td:first-child')].map((td) => td.textContent);
    expect(nomes).toEqual(['São Paulo']);
  });

  it('busca global encontra valor acentuado digitando sem acento', () => {
    const el = mount(
      `<fx-table><template slot="toolbar"><input data-search-fields="nome"></template><fx-column field="nome" header="Nome"></fx-column><fx-column field="uf" header="UF"></fx-column></fx-table>`,
      DATA,
    );
    const inp = el.shadowRoot!.querySelector('[data-search-fields]') as HTMLInputElement;
    inp.value = 'goiania';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(1);
    expect(el.shadowRoot!.textContent).toContain('Goiânia');
  });

  it('busca COM acento também encontra valor sem acento', () => {
    const el = mount(
      `<fx-table><template slot="toolbar"><input data-search-fields="nome"></template><fx-column field="nome" header="Nome"></fx-column></fx-table>`,
      [{ id: 1, nome: 'Sao Paulo' }],
    );
    const inp = el.shadowRoot!.querySelector('[data-search-fields]') as HTMLInputElement;
    inp.value = 'são';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(1);
  });
});

/* ---- Modo lazy (busca no servidor) ---- */

describe('fx-table — modo lazy (busca no servidor)', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('não pagina localmente — exibe data como está e usa o total do servidor no pager', () => {
    const data = [{ id: 1, nome: 'Ana', idade: 30 }, { id: 2, nome: 'Bruno', idade: 25 }];
    const el = mount(`<fx-table lazy total="30" pagination rows="10">${COLS}</fx-table>`, data);
    expect(el.shadowRoot!.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.shadowRoot!.textContent).toContain('30 registros');
  });

  it('emite page-change com flag lazy=true para o consumidor re-buscar', () => {
    const el = mount(`<fx-table lazy total="30" pagination rows="2">${COLS}</fx-table>`, ROWS) as any;
    let detail: unknown;
    el.addEventListener('fx-table-page-change', (e: Event) => { detail = (e as CustomEvent).detail; });
    el.shadowRoot!.querySelector('[data-pg="next"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((detail as any)?.lazy).toBe(true);
    expect((detail as any)?.page).toBe(2);
  });

  it('modo local (sem lazy) continua paginando e flag lazy=false', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS) as any;
    let detail: unknown;
    el.addEventListener('fx-table-page-change', (e: Event) => { detail = (e as CustomEvent).detail; });
    el.shadowRoot!.querySelector('[data-pg="next"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((detail as any)?.lazy).toBe(false);
  });

  it('atributo loading renderiza overlay com spinner', () => {
    const el = mount(`<fx-table loading>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.loading-overlay')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.tbl-spinner')).toBeTruthy();
  });

  it('emite filter-change ao filtrar por coluna (composed, com flag lazy)', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS) as any;
    let detail: unknown;
    el.addEventListener('fx-table-filter-change', (e: Event) => { detail = (e as CustomEvent).detail; });
    const inp = el.shadowRoot!.querySelector('.filter[data-field="nome"]') as HTMLInputElement;
    inp.value = 'ana';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    expect((detail as any)?.field).toBe('nome');
    expect((detail as any)?.value).toBe('ana');
  });
});

/* ---- Bordas: arredondamento (rounded) e remoção das laterais (no-borders-x) ---- */

describe('fx-table — bordas e arredondamento', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('o padrão é rounded="md" via --fx-table-radius', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    expect(style).toContain('--fx-table-radius: var(--fx-radius-md);');
  });

  it('rounded aceita none|sm|md|lg (radius como alias)', () => {
    ['none', 'sm', 'md', 'lg'].forEach((v) => {
      const a = mount(`<fx-table rounded="${v}">${COLS}</fx-table>`, ROWS);
      const b = mount(`<fx-table radius="${v}">${COLS}</fx-table>`, ROWS);
      const esperado =
        v === 'none' ? 'var(--fx-radius-none, 0)' : `var(--fx-radius-${v})`;
      for (const el of [a, b]) {
        const style = el.shadowRoot!.querySelector('style')!.textContent!;
        expect(style).toContain(esperado);
      }
    });
  });

  it('rounded="none" zera o raio e as regras de borda usam a variável', () => {
    const el = mount(`<fx-table rounded="none">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const regra = style.match(/:host\(\[rounded="none"\]\)[^{]*\{[^}]*\}/s)?.[0];
    expect(regra).toContain('--fx-table-radius: var(--fx-radius-none, 0)');
    // A moldura, a tabela, a toolbar e o pager leem a variável (nada de
    // --fx-radius-md hardcoded, que era a causa do raio fixo).
    expect(style).not.toMatch(/\.frame\s*\{[^}]*--fx-radius-md/s);
    expect(style).toMatch(/\.frame\s*\{[^}]*border-radius:\s*var\(--fx-table-radius\)/s);
    expect(style).toMatch(/\.scroll\s*\{[^}]*var\(--fx-table-radius\)/s);
    expect(style).toMatch(/\.pager\s*\{[^}]*var\(--fx-table-radius\)/s);
  });

  it('no-borders-x remove só as bordas laterais da moldura e da toolbar', () => {
    const el = mount(`<fx-table no-borders-x><fx-toolbar>x</fx-toolbar>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const regra = style.match(/:host\(\[no-borders-x\]\)[^{]*\{[^}]*\}/s)?.[0];
    expect(regra).toBeTruthy();
    expect(regra).toContain('border-left: none');
    expect(regra).toContain('border-right: none');
    // Topo e base continuam: as regras não podem zerar border-top/bottom.
    expect(regra).not.toContain('border-top: none');
    expect(regra).not.toContain('border-bottom: none');
  });

  it('rounded e no-borders-x são observedAttributes (reagem a mudança em runtime)', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS) as any;
    const obs = (el.constructor as typeof HTMLElement & { observedAttributes: string[] }).observedAttributes;
    expect(obs).toContain('rounded');
    expect(obs).toContain('radius');
    expect(obs).toContain('no-borders-x');
  });
});

/* ---- Texto: cor/peso por token de TABELA (sem tocar em --fx-text-default) ---- */

describe('fx-table — tokens de texto', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('td e th leem as variáveis, com fallback para os tokens globais', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;

    // Corpo: --fx-table-text > --fx-text-default; peso herdado por padrão.
    expect(style).toMatch(
      /td\s*\{[^}]*color:\s*var\(--fx-table-text,\s*var\(--fx-text-default\)\)/s,
    );
    expect(style).toMatch(
      /td\s*\{[^}]*font-weight:\s*var\(--fx-table-text-weight,\s*inherit\)/s,
    );

    // Cabeçalho: --fx-table-header-text > --fx-table-text > --fx-text-default.
    expect(style).toMatch(
      /th\s*\{[^}]*color:\s*var\(\s*--fx-table-header-text,\s*var\(--fx-table-text,\s*var\(--fx-text-default\)\)\s*\)/s,
    );
    expect(style).toMatch(
      /th\s*\{[^}]*font-weight:\s*var\(--fx-table-header-weight,\s*bold\)/s,
    );
  });

  it('não redefine --fx-text-default: o token é exclusivo da tabela', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const host = style.match(/:host\s*\{[^}]*\}/s)?.[0] ?? '';
    expect(host).not.toMatch(/--fx-text-default\s*:/);
    expect(host).not.toMatch(/--fx-table-text\s*:/);
  });
});

/* ---- Moldura: a paginação faz parte do contorno da tabela ---- */

describe('fx-table — moldura (borda envolvendo tabela + paginação)', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('tabela e paginação ficam dentro da mesma moldura .frame', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const frame = el.shadowRoot!.querySelector('.frame')!;
    expect(frame).toBeTruthy();
    expect(frame.querySelector('.scroll table')).toBeTruthy();
    expect(frame.querySelector('.pager')).toBeTruthy();
  });

  it('a borda fica na moldura, não no elemento rolável (evita a "borda flutuando")', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const scroll = style.match(/\.scroll\s*\{[^}]*\}/s)?.[0];
    expect(scroll).toBeTruthy();
    expect(scroll).not.toContain('border:');
    // A moldura é quem desenha o contorno único.
    expect(style).toMatch(/\.frame\s*\{[^}]*border:\s*1px solid var\(--fx-border-default\)/s);
  });

  it('o pager ganha border-top, padding lateral e raio inferior da moldura', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const pager = style.match(/\.pager\s*\{[^}]*\}/s)?.[0];
    expect(pager).toContain('border-top: 1px solid var(--fx-border-default)');
    expect(pager).toContain('padding: var(--fx-space-sm) var(--fx-space-md)');
    expect(pager).toContain('border-radius: 0 0 var(--fx-table-radius) var(--fx-table-radius)');
  });

  it('sem paginação o .scroll fecha o raio inferior da moldura', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.pager')).toBeNull();
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    expect(style).toMatch(/:host\(:not\(\[pagination\]\)\) \.scroll\s*\{[^}]*border-radius:\s*var\(--fx-table-radius\)/s);
  });

  it('com toolbar a moldura não repete a borda superior', () => {
    const el = mount(`<fx-table><fx-toolbar>busca</fx-toolbar>${COLS}</fx-table>`, ROWS);
    const frame = el.shadowRoot!.querySelector('.frame')!;
    expect(frame.classList.contains('has-toolbar')).toBe(true);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    expect(style).toMatch(/\.frame\.has-toolbar\s*\{[^}]*border-top:\s*none/s);
  });

  it('sem toolbar a moldura não recebe a classe has-toolbar', () => {
    const el = mount(`<fx-table>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('.frame')!.classList.contains('has-toolbar')).toBe(false);
  });

  it('a moldura expõe part="frame" para estilização externa', () => {
    const el = mount(`<fx-table pagination>${COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('[part="frame"]')).toBeTruthy();
  });
});

/* ---- Seletor "Por página": largura compacta (só números) ---- */

describe('fx-table — seletor de itens por página compacto', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('limita a largura no HOST do fx-select, não só no trigger', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const host = style.match(/fx-select\.rows-sel\s*\{[^}]*\}/)?.[0];
    expect(host).toBeTruthy();
    // O host do <fx-select> tem min-width 200px (180px em size="sm"): sem
    // sobrescrever as duas custom properties o rodapé fica largo demais.
    expect(host).toContain('--fx-select-min-width: 56px');
    expect(host).toContain('--fx-select-min-width-sm: 56px');
    // Não deixa o flex do .pager esticar nem esmagar o controle.
    expect(host).toContain('flex: none');
  });

  it('não usa mais !important no trigger (o limite real está no host)', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const style = el.shadowRoot!.querySelector('style')!.textContent!;
    const trigger = style.match(/fx-select\.rows-sel::part\(trigger\)\s*\{[^}]*\}/)?.[0];
    expect(trigger).toBeTruthy();
    expect(trigger).not.toContain('!important');
    expect(trigger).toContain('min-width: 0');
  });

  it('o seletor continua dentro do pager (não quebra o fluxo do rodapé)', () => {
    const el = mount(`<fx-table pagination rows="2">${COLS}</fx-table>`, ROWS);
    const sel = el.shadowRoot!.querySelector('fx-select.rows-sel')!;
    expect(sel.closest('.pager')).toBeTruthy();
    expect(sel.getAttribute('size')).toBe('sm');
  });
});

/* ---- Largura e layout das colunas ---- */

describe('fx-table — largura das colunas', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  const WIDTH_COLS = `
    <fx-column field="nome" header="Nome" width="240" min-width="120"></fx-column>
    <fx-column field="idade" header="Idade"></fx-column>`;

  it('gera um <colgroup> 1:1 com parts por coluna (mesmo sem width)', () => {
    const el = mount(`<fx-table>${WIDTH_COLS}</fx-table>`, ROWS);
    const cols = [...el.shadowRoot!.querySelectorAll('col')];
    expect(cols).toHaveLength(2);
    expect(cols[0].getAttribute('part')).toBe('col col-nome');
    expect(cols[1].getAttribute('part')).toBe('col col-idade');
    // Sem largura declarada o <col> existe (alvo de CSS) mas sem style inline.
    expect(cols[1].getAttribute('style')).toBeNull();
  });

  it('width numérico vira px no <col>', () => {
    const el = mount(`<fx-table>${WIDTH_COLS}</fx-table>`, ROWS);
    const col = el.shadowRoot!.querySelector('col[part="col col-nome"]') as HTMLElement;
    expect(col.style.width).toBe('240px');
  });

  it('aceita unidades CSS válidas e ignora valores inválidos', () => {
    const el = mount(
      `<fx-table>
        <fx-column field="a" header="A" width="20%"></fx-column>
        <fx-column field="b" header="B" width="12rem"></fx-column>
        <fx-column field="c" header="C" width="javascript:alert(1)"></fx-column>
      </fx-table>`,
      ROWS,
    );
    const cols = [...el.shadowRoot!.querySelectorAll('col')] as HTMLElement[];
    expect(cols[0].style.width).toBe('20%');
    expect(cols[1].style.width).toBe('12rem');
    // Valor fora da allowlist é descartado (nada entra no style inline).
    expect(cols[2].getAttribute('style')).toBeNull();
  });

  it('min-width vai inline no th e no td (o <col> não honra min-width)', () => {
    const el = mount(`<fx-table>${WIDTH_COLS}</fx-table>`, ROWS);
    const th = el.shadowRoot!.querySelector('th[data-field="nome"]') as HTMLElement;
    expect(th.style.minWidth).toBe('120px');
    const td = el.shadowRoot!.querySelector('td[part="cell cell-nome"]') as HTMLElement;
    expect(td.style.minWidth).toBe('120px');
    const col = el.shadowRoot!.querySelector('col[part="col col-nome"]') as HTMLElement;
    expect(col.style.minWidth).toBe('');
  });

  it('th e td expõem part por coluna (CSS do app por coluna)', () => {
    const el = mount(`<fx-table>${WIDTH_COLS}</fx-table>`, ROWS);
    expect(el.shadowRoot!.querySelector('th[part="header header-idade"]')).toBeTruthy();
    const cell = el.shadowRoot!.querySelector('td[part="cell cell-nome"]')!;
    expect(cell.textContent).toContain('Ana');
  });

  it('fixed-layout liga table-layout: fixed no CSS do shadow', () => {
    const el = mount(`<fx-table fixed-layout>${WIDTH_COLS}</fx-table>`, ROWS);
    const css = el.shadowRoot!.querySelector('style')!.textContent!;
    expect(css).toContain('table-layout: var(--fx-table-layout, auto)');
    expect(css).toContain(':host([fixed-layout])');
    expect((el as any).fixedLayout).toBe(true);
  });

  it('coluna sem header mantém o alinhamento (um <th> por coluna)', () => {
    const el = mount(
      `<fx-table>
        <fx-column field="nome"></fx-column>
        <fx-column field="idade" header="Idade"></fx-column>
      </fx-table>`,
      ROWS,
    );
    const ths = [...el.shadowRoot!.querySelectorAll('thead th')];
    expect(ths).toHaveLength(2);
    expect(ths[0].textContent).toBe('');
    expect(ths[1].textContent).toContain('Idade');
  });

  it('linha de filtros alinha com as colunas (só a filterable tem input)', () => {
    const el = mount(
      `<fx-table>
        <fx-column field="nome" header="Nome"></fx-column>
        <fx-column field="idade" header="Idade" filterable></fx-column>
      </fx-table>`,
      ROWS,
    );
    const cells = [...el.shadowRoot!.querySelectorAll('tr.filter-row > th')];
    expect(cells).toHaveLength(2);
    expect(cells[0].querySelector('input')).toBeNull();
    expect(cells[1].querySelector('input')).not.toBeNull();
  });

  it('alterar width em runtime re-renderiza a casca', async () => {
    const el = mount(`<fx-table>${WIDTH_COLS}</fx-table>`, ROWS);
    const col = el.querySelector('fx-column[field="nome"]')!;
    col.setAttribute('width', '320');
    // O MutationObserver das colunas re-renderiza no microtask seguinte.
    await new Promise((r) => setTimeout(r, 0));
    const after = el.shadowRoot!.querySelector('col[part="col col-nome"]') as HTMLElement;
    expect(after.style.width).toBe('320px');
  });
});



