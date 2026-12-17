/**
 * Documentação do componente <fx-table>.
 *
 * Gerado a partir do split de src/docs/app.ts — edite aqui os metadados.
 */
import type { ComponentDoc } from '../types';
import { accentInsensitiveSearchSection, autofillSection } from '../shared';
import { FX_CELL_FRAMEWORK_SECTIONS } from './table-cell-rules';

export const tableDoc: ComponentDoc = {
	tag: "fx-table",
	title: "Table",
	group: "Exibição",
	lead: "Tabela estilo DataTable com ordenação, filtro no header, paginação e clique na linha. Colunas declaradas como <fx-column> dentro do componente, com suporte a templates de célula personalizados (formatação de moeda, data, ícones e condicionais).",
	imports: ["import '@wrrdev/fenix-ui/table';"],
	initNote:
		"Personalização de célula: use <code>&lt;fx-cell&gt;</code> em vez de <code>&lt;template&gt;</code>. A tag nativa <code>&lt;template&gt;</code> é reservada e frameworks como Vue e React a interceptam, fazendo a célula renderizar vazia. Dentro do <code>&lt;fx-cell&gt;</code> use expressões <code>{{ }}</code> com pipes (currency, date, dateTime, number), ternários (<code>{{ value &gt; 1000 ? 'alto' : 'baixo' }}</code>) e acesso a campos da linha via <code>{{ row.campo }}</code>. <b>Atenção:</b> o conteúdo do <code>&lt;fx-cell&gt;</code> é <b>texto cru</b> — o <code>{{ }}</code> é avaliado pelo motor do <code>fx-table</code>, não pelo seu framework. Cada stack precisa neutralizar a própria sintaxe de template (<code>v-pre</code> no Vue, string JS no React/Svelte, <code>ngNonBindable</code> no Angular). Veja a tabela <b>Regras por framework</b> abaixo.",
	demoHtml: (a) => {
		const data = [
			{
				id: 1,
				nome: "Ana Souza",
				cargo: "Analista",
				departamento: "Financeiro",
				salario: 5200,
				ativo: "Sim",
			},
			{
				id: 2,
				nome: "Bruno Lima",
				cargo: "Desenvolvedor",
				departamento: "TI",
				salario: 7800,
				ativo: "Sim",
			},
			{
				id: 3,
				nome: "Carla Dias",
				cargo: "Designer",
				departamento: "Marketing",
				salario: 6100,
				ativo: "Não",
			},
			{
				id: 4,
				nome: "Diego Alves",
				cargo: "Gerente",
				departamento: "Vendas",
				salario: 9500,
				ativo: "Sim",
			},
			{
				id: 5,
				nome: "Elaine Costa",
				cargo: "Analista",
				departamento: "RH",
				salario: 4900,
				ativo: "Sim",
			},
			{
				id: 6,
				nome: "Fábio Rocha",
				cargo: "DevOps",
				departamento: "TI",
				salario: 8900,
				ativo: "Não",
			},
			{
				id: 7,
				nome: "Gisele Martins",
				cargo: "Contadora",
				departamento: "Financeiro",
				salario: 6700,
				ativo: "Sim",
			},
			{
				id: 8,
				nome: "Hugo Pereira",
				cargo: "Vendedor",
				departamento: "Vendas",
				salario: 3800,
				ativo: "Sim",
			},
			{
				id: 9,
				nome: "Ivana Ferreira",
				cargo: "Designer",
				departamento: "Marketing",
				salario: 5600,
				ativo: "Sim",
			},
			{
				id: 10,
				nome: "João Cardoso",
				cargo: "Desenvolvedor",
				departamento: "TI",
				salario: 8200,
				ativo: "Não",
			},
			{
				id: 11,
				nome: "Karina Ribeiro",
				cargo: "Recrutadora",
				departamento: "RH",
				salario: 4500,
				ativo: "Sim",
			},
			{
				id: 12,
				nome: "Lucas Moraes",
				cargo: "Suporte",
				departamento: "TI",
				salario: 3600,
				ativo: "Sim",
			},
		];
		const json = JSON.stringify(data).replace(/"/g, "&quot;");
		return `<fx-table ${a} data="${json}"><fx-toolbar><input data-search-fields="nome,cargo,departamento" placeholder="Buscar por nome, cargo ou departamento…" style="padding:6px 10px;border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);font-family:inherit;font-size:inherit;min-width:220px"><button type="button" style="padding:6px 12px;font-family:inherit;font-size:inherit;border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);background:var(--fx-surface-background);cursor:pointer">Exportar</button></fx-toolbar><fx-column field="nome" header="Nome" sortable filterable></fx-column><fx-column field="cargo" header="Cargo" sortable filterable></fx-column><fx-column field="departamento" header="Departamento" filterable></fx-column><fx-column field="salario" header="Salário" sortable><fx-cell>R$ {{ value | number }}</fx-cell></fx-column><fx-column field="ativo" header="Ativo"></fx-column></fx-table>`;
	},
	variantsHtml: () => {
		const small = JSON.stringify([
			{ nome: "Ana Souza", cargo: "Analista", salario: 5200 },
			{ nome: "Bruno Lima", cargo: "Desenvolvedor", salario: 7800 },
			{ nome: "Carla Dias", cargo: "Designer", salario: 6100 },
			{ nome: "Diego Alves", cargo: "Gerente", salario: 9500 },
			{ nome: "Elaine Costa", cargo: "Analista", salario: 4900 },
			{ nome: "Fábio Rocha", cargo: "DevOps", salario: 8900 },
			{ nome: "Gisele Martins", cargo: "Contadora", salario: 6700 },
		]).replace(/"/g, "&quot;");
		const dinamico = JSON.stringify([
			{ nome: "Ana Souza", status: "Ativo", salario: 5200 },
			{ nome: "Bruno Lima", status: "Férias", salario: 7800 },
			{ nome: "Carla Dias", status: "Inativo", salario: 6100 },
		]).replace(/"/g, "&quot;");
		const cols =
			'<fx-column field="nome" header="Nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column><fx-column field="salario" header="Salário"></fx-column>';
		return [
			`<h4>Básica</h4><fx-table data="${small}">${cols}</fx-table>`,
			`<h4>Ordenação + Filtro no header</h4><fx-table data="${small}" sort-field="nome" sort-order="asc"><fx-column field="nome" header="Nome" sortable filterable></fx-column><fx-column field="cargo" header="Cargo" sortable filterable></fx-column><fx-column field="salario" header="Salário" sortable></fx-column></fx-table>`,
			`<h4>Paginação centralizada</h4><fx-table data="${small}" pagination rows="3" pagination-position="center">${cols}</fx-table>`,
			`<h4>Muitas páginas — janela com elipses (1.000 páginas no modo lazy)</h4><fx-table data="${small}" lazy total="10000" pagination rows="10">${cols}</fx-table>`,
			`<h4>Números longos — o botão de página cresce para exibir o valor completo (11.640 páginas)</h4><fx-table data="${small}" lazy total="116400" pagination rows="10">${cols}</fx-table>`,
			`<h4>Listrada + hover + paginação à direita</h4><fx-table data="${small}" striped hover pagination rows="3" pagination-position="right">${cols}</fx-table>`,
			`<h4>Vazia com mensagem customizada</h4><fx-table data='[]' empty-message="Nenhum funcionário encontrado">${cols}</fx-table>`,
			`<h4>Templates de célula (moeda, faixa)</h4><fx-table data="${small}"><fx-column field="nome" header="Nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column><fx-column field="salario" header="Salário (formatado)"><fx-cell>R$ {{ value | number }}</fx-cell></fx-column><fx-column field="salario" header="Faixa"><fx-cell>{{ value >= 6000 ? 'Sênior' : 'Júnior' }}</fx-cell></fx-column></fx-table>\n\t\t\t<p class="small-note">*O <code><fx-cell></code> processa expressões <code>{{ }}</code> e pipes. O HTML estático do template (classes, atributos) é preservado, e o HTML avaliado é escrito num nó de <b>light DOM</b> projetado via <code>&lt;slot&gt;</code> — por isso o CSS do documento (Tailwind, folhas do app) <b>atinge</b> o conteúdo da célula. O que o <code>esc()</code> protege é o VALOR das expressões (dados de servidor não viram HTML — anti-XSS). Ações (botões com comando) usam <code>data-action</code> + evento <code>fx-table-action</code>.</p>`,
			`<h4>Toolbar com <fx-toolbar> (forma segura em Vue/React)</h4><fx-table data="${small}"><fx-toolbar><input data-search-fields="nome,cargo" placeholder="Buscar por nome ou cargo…" style="padding:6px 10px;border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);font-family:inherit;font-size:inherit"><button type="button" style="padding:6px 12px;font-family:inherit;font-size:inherit;border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);background:var(--fx-surface-background);cursor:pointer">Exportar</button></fx-toolbar><fx-column field="nome" header="Nome" sortable></fx-column><fx-column field="cargo" header="Cargo" sortable></fx-column><fx-column field="salario" header="Salário" sortable><fx-cell>R$ {{ value | number }}</fx-cell></fx-column></fx-table>`,
			`<h4>HTML dinâmico na célula (badge condicional + botões de ação)</h4><fx-table data="${dinamico}"><fx-column field="nome" header="Nome"></fx-column><fx-column field="status" header="Situação"><fx-cell v-pre><span style="display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;color:#fff;background:{{ row.status == 'Ativo' ? '#16a34a' : (row.status == 'Férias' ? '#f59e0b' : '#94a3b8') }}"><i style="width:6px;height:6px;border-radius:50%;background:#fff"></i>{{ row.status }}</span></fx-cell></fx-column><fx-column field="salario" header="Salário"><fx-cell>R$ {{ value | number }}</fx-cell></fx-column><fx-column header="Ações"><fx-cell v-pre><span style="display:inline-flex;gap:6px"><button type="button" data-action="editar" style="padding:4px 10px;font-family:inherit;font-size:12px;border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);background:var(--fx-surface-background);cursor:pointer">Editar</button><button type="button" data-action="excluir" style="padding:4px 10px;font-family:inherit;font-size:12px;border:1px solid #fecaca;border-radius:var(--fx-radius-sm);background:#fef2f2;color:#dc2626;cursor:pointer">Excluir</button></span></fx-cell></fx-column></fx-table>\n\t\t\t<p class="small-note fx-action-log">*Clique em <b>Editar</b>/<b>Excluir</b>: a tabela emite <code>fx-table-action</code> com <code>{ action, row, index }</code> — o método do app é chamado no handler do evento (Vue: <code>@fx-table-action</code>). O badge muda de cor por <code>{{ row.status }}</code> e as classes/estilos do documento valem dentro da célula (HTML injetado no light DOM via <code>&lt;slot&gt;</code>).</p>`,
			`<h4>Forma legada com &lt;template&gt; (apenas HTML puro)</h4><fx-table data="${small}"><fx-column field="nome" header="Nome"></fx-column><fx-column field="salario" header="Salário"><template>R$ {{ value | number }}</template></fx-column></fx-table>`,
			`<h4>Carregando (atributo loading — para buscas sob demanda)</h4><fx-table data="${small}" loading>${cols}</fx-table>`,
			`<h4>Arredondamento: none (reto) · sm · md · lg</h4><div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${["none", "sm", "md", "lg"]
				.map(
					(r) =>
						`<div><p style="margin:0 0 6px;font-size:12px;color:var(--fx-text-muted)">rounded="${r}"</p><fx-table data="${small}" pagination rows="3" rounded="${r}">${cols}</fx-table></div>`,
				)
				.join("")}</div>`,
			`<h4>Somente bordas de topo e base (no-borders-x)</h4><fx-table data="${small}" pagination rows="3" no-borders-x>${cols}</fx-table>`,
			`<h4>Bordas retas + sem laterais + paginação (combinação)</h4><fx-table data="${small}" pagination rows="3" rounded="none" no-borders-x>${cols}</fx-table>`,
			`<h4>Largura das colunas (width/min-width + fixed-layout)</h4><fx-table data="${small}" fixed-layout><fx-column field="nome" header="Nome" width="40%"></fx-column><fx-column field="cargo" header="Cargo" width="180"></fx-column><fx-column field="salario" header="Salário" min-width="140"><fx-cell>R$ {{ value | number }}</fx-cell></fx-column></fx-table>\n\t\t\t<p class="small-note">*<code>fixed-layout</code> faz o navegador respeitar <code>width</code> (aqui 40% e 180px) e <code>min-width</code> na coluna Salário. Sem o atributo o layout é <code>auto</code> e as larguras viram sugestão. O caminho por CSS puro é <code>fx-table::part(col-nome) { width: 240px }</code>.</p>`,
			`<h4>Coluna sem header (sem texto no cabeçalho)</h4><fx-table data="${small}"><fx-column field="nome"></fx-column><fx-column field="cargo" header="Cargo"></fx-column></fx-table>`,
		`<h4>Coluna sem field (apenas template com row)</h4><fx-table data="${small}"><fx-column><fx-cell>{{ row.nome }} - {{ row.cargo }}</fx-cell></fx-column></fx-table>`,
	].join("");
	},
	controls: [
		{ kind: "toggle", attr: "pagination", label: "Paginação", on: true },
		{ kind: "toggle", attr: "striped", label: "Listrada", on: true },
		{ kind: "toggle", attr: "hover", label: "Hover" },
		{
			kind: "select",
			attr: "rows",
			label: "Por página",
			options: ["3", "5", "10"],
			value: "5",
		},
		{
			kind: "select",
			attr: "pagination-position",
			label: "Posição paginação",
			options: ["left", "center", "right"],
			value: "left",
		},
		{
			kind: "select",
			attr: "rounded",
			label: "Arredondamento",
			options: ["none", "sm", "md", "lg"],
			value: "md",
		},
		{ kind: "toggle", attr: "no-borders-x", label: "Sem bordas laterais" },
	],
	attributes: [
		{
			name: "data",
			type: "array",
			default: "[]",
			desc: "Dados exibidos (JSON no atributo ou propriedade).",
		},
		{
			name: "pagination",
			type: "boolean",
			default: "false",
			desc: "Exibe paginação no footer.",
		},
		{
			name: "rows-options",
			type: "string",
			default: "'5,10,20,50'",
			desc: "Opções do seletor de itens por página.",
		},
		{
			name: "pagination-position",
			type: `'left' | 'center' | 'right'`,
			default: "'left'",
			desc: "Alinhamento do pager.",
		},
		{
			name: "empty-message",
			type: "string",
			default: "'Nenhum registro'",
			desc: "Mensagem quando não há dados.",
		},
		{
			name: "rows",
			type: "number",
			default: "10",
			desc: "Itens por página.",
		},
		{
			name: "striped",
			type: "boolean",
			default: "false",
			desc: "Linhas listradas.",
		},
		{
			name: "hover",
			type: "boolean",
			default: "false",
			desc: "Hover nas linhas.",
		},
		{
			name: "sort-field",
			type: "string",
			default: "''",
			desc: "Ordenação inicial.",
		},
		{
			name: "sort-order",
			type: `'asc' | 'desc' | ''`,
			default: "''",
			desc: "Direção inicial.",
		},
		{
			name: "lazy",
			type: "boolean",
			default: "false",
			desc: "Modo sob demanda: data é a página já carregada do servidor. A tabela não filtra/ordena/pagina localmente — re-busque ao ouvir fx-table-page-change / fx-table-sort-change / fx-table-filter-change.",
		},
		{
			name: "total",
			type: "number",
			default: "''",
			desc: "Total de registros no servidor (usado pelo pager em modo lazy).",
		},
		{
			name: "loading",
			type: "boolean",
			default: "false",
			desc: "Exibe overlay com spinner sobre a tabela (use durante a busca sob demanda).",
		},
		{
			name: "rounded",
			type: "'none' | 'sm' | 'md' | 'lg'",
			default: "'md'",
			desc: "Arredondamento das bordas. <b>none</b> deixa as bordas retas; <b>sm/md/lg</b> usam os tokens <code>--fx-radius-sm|md|lg</code>. O atributo <code>radius</code> é aceito como alias. Aplica-se à moldura que envolve a tabela e a paginação.",
		},
		{
			name: "no-borders-x",
			type: "boolean",
			default: "false",
			desc: "Remove <b>apenas as bordas laterais</b> (esquerda e direita) da moldura e da toolbar, mantendo a borda de topo e a de base. Útil para encaixar a tabela em um layout que já desenha as laterais.",
		},
		{
			name: "fixed-layout",
			type: "boolean",
			default: "false",
			desc: "Aplica <code>table-layout: fixed</code>. Sem ele o navegador dimensiona as colunas pelo conteúdo e as larguras declaradas são apenas uma sugestão; com ele as larguras de <code>&lt;fx-column width&gt;</code> / <code>::part(col-campo)</code> são respeitadas e as colunas sem largura dividem o espaço restante. Equivalente ao token <code>--fx-table-layout: fixed</code>.",
		},
	],
	cssVars: [
		{
			name: "--fx-table-radius",
			type: "string",
			default: "var(--fx-radius-md)",
			desc: "Raio aplicado na moldura (tabela + paginação), na tabela, na toolbar e no pager. Definido pelo atributo <code>rounded</code> e sobrescrevível por CSS externo: <code>fx-table { --fx-table-radius: 20px; }</code>.",
		},
		{
			name: "--fx-table-text",
			type: "cor",
			default: "var(--fx-text-default)",
			desc: "Cor do texto das células do corpo (<code>td</code>). Tem <b>escopo da tabela</b>: não altera os demais textos do app (para isso existe <code>--fx-text-default</code>). Configurável pelo preset (<code>table.text</code>), global (<code>:root</code>) ou por tabela: <code>fx-table { --fx-table-text: #0f172a; }</code>.",
		},
		{
			name: "--fx-table-text-weight",
			type: "font-weight",
			default: "inherit",
			desc: "Peso do texto das células. Por padrão o <code>td</code> herda o peso do body da página (na doc 400, em apps que definem 500) — por isso o corpo pode parecer mais claro que o cabeçalho. <b>Não é token de tema</b> (o valor <code>inherit</code> não é representável como custom property): use CSS, <code>fx-table { --fx-table-text-weight: var(--fx-font-weight); }</code>.",
		},
		{
			name: "--fx-table-header-text",
			type: "cor",
			default: "var(--fx-table-text)",
			desc: "Cor do texto do cabeçalho (<code>th</code>). Por padrão acompanha <code>--fx-table-text</code> e também pode vir do preset (<code>table.header-text</code>): <code>fx-table { --fx-table-header-text: var(--fx-text-muted); }</code>.",
		},
		{
			name: "--fx-table-header-weight",
			type: "font-weight",
			default: "bold",
			desc: "Peso do cabeçalho (o <code>th</code> recebe <b>bold</b> do navegador). Configurável pelo preset (<code>table.header-weight</code>) ou por CSS: <code>fx-table { --fx-table-header-weight: 600; }</code>.",
		},
		{
			name: "--fx-table-layout",
			type: "auto | fixed",
			default: "auto",
			desc: "Modo de distribuição das colunas. <code>auto</code> dimensiona pelo conteúdo (padrão) e <code>fixed</code> respeita as larguras declaradas em <code>&lt;fx-column width&gt;</code> ou <code>::part(col-campo)</code>. Atalho por tabela: atributo <code>fixed-layout</code>. Ex.: <code>fx-table { --fx-table-layout: fixed; }</code>.",
		},
	],
	events: [
		{
			name: "fx-table-sort-change",
			type: `CustomEvent<{ field: string; direction: 'asc' | 'desc'; lazy: boolean }>`,
			desc: "Ao ordenar. Vue: `@fx-table-sort-change` · React: `onfx-table-sort-change`.",
		},
		{
			name: "fx-table-filter-change",
			type: `CustomEvent<{ field: string; value: string; lazy: boolean }>`,
			desc: "Ao filtrar uma coluna. Vue: `@fx-table-filter-change` · React: `onfx-table-filter-change`.",
		},
		{
			name: "fx-table-page-change",
			type: `CustomEvent<{ page: number; pages: number; rowsPerPage: number; total: number; lazy: boolean }>`,
			desc: "Ao trocar de página. Em lazy, re-busque a página no servidor. Vue: `@fx-table-page-change` · React: `onfx-table-page-change`.",
		},
		{
			name: "fx-table-row-click",
			type: `CustomEvent<{ row: any; index: number }>`,
			desc: "Clique na linha. Não é emitido quando o clique é numa ação declarativa (data-action). Vue: `@fx-table-row-click` · React: `onfx-table-row-click`.",
		},
		{
			name: "fx-table-action",
			type: `CustomEvent<{ action: string; row: any; index: number | null }>`,
			desc: "Clique num elemento com <code>data-action</code> dentro do HTML personalizado de uma célula (<code>&lt;fx-cell&gt;</code>). Como o conteúdo da célula é texto cru re-criado no shadow root, listeners do framework (<code>@click</code> do Vue) não se aplicam a ele — declare a ação e trate o evento: <code>&lt;button data-action=\"editar\"&gt;</code> + <code>@fx-table-action=\"onAction\"</code> (Vue) / <code>onfx-table-action</code> (React). O <code>row</code>/<code>index</code> identificam a linha clicada.",
		},
	],
	slots: [
		{
			name: "fx-column > <fx-cell>",
			desc: "Template HTML da célula da coluna. <b>Só funciona dentro de <fx-table></b>, como filho direto de <fx-column> — fora da tabela a tag é inerte. <b>Forma recomendada</b>: <fx-cell> é uma tag própria, sem significado especial para Vue, React, Angular ou Svelte — ao contrário de <template>, que esses frameworks interceptam e deixam a célula vazia. Aceita expressões {{ }} com pipes (currency, date, dateTime, number), condicionais ternários e acesso a row.campo. <b>O conteúdo é texto cru</b>: cada framework precisa neutralizar a própria sintaxe de template (veja <i>Regras por framework</i>). Ex.: <fx-cell v-pre>R$ {{ value | currency }}</fx-cell>",
		},
		{
			name: "fx-column > <template> (legado)",
			desc: "Forma antiga, ainda suportada em HTML puro — declarada DENTRO da coluna (o padrão template=\"#id\", com template solto fora da tabela, foi removido). Não use em Vue/React: o compilador transforma <template> em bloco e o innerHTML chega vazio.",
		},
		{
			name: "fx-column > conteúdo",
			desc: "Se não houver <fx-cell>, <template> nem template=\"#id\", o conteúdo direto do <fx-column> é usado como template. Ex.: <fx-column field=\"status\"><i class=\"pi pi-{{ row.ativo ? 'check' : 'times' }}\"></i> {{ value }}</fx-column>",
		},
		{
			name: "<fx-toolbar>",
			desc: "Toolbar opcional renderizada acima do header (substitui <template slot=\"toolbar\">). O conteúdo do <fx-toolbar> é projetado via slot: listeners do Vue/React (@click, v-model) e estilos do documento são preservados. Inputs com data-search-fields=\"campo1,campo2…\" viram busca global (filtrando por esses campos; sem o atributo, busca em todas as colunas). Demais elementos (botões etc.) aparecem como estão.",
		},
	],
	extraSections: [
		autofillSection(
			'Os inputs da linha de filtros (<code>&lt;fx-column filterable&gt;</code>) vivem no Shadow DOM e já saem com <code>autocomplete="off"</code>. Atenção: os inputs que VOCÊ coloca dentro de <code>&lt;fx-toolbar&gt;</code> ficam no light DOM (são projetados por <code>&lt;slot&gt;</code>) — declare <code>autocomplete="off"</code> neles.'
		),
		accentInsensitiveSearchSection(
			'A busca global da toolbar (<code>data-search-fields</code>) e os filtros por coluna (<code>&lt;fx-column filterable&gt;</code>) ignoram acentos e caixa: <code>goiania</code> encontra <b>Goiânia</b> e <code>sao</code> encontra <b>São Paulo</b>. Em <code>lazy</code> a comparação local não substitui a busca no servidor — o texto digitado segue no evento com o valor original.'
		),
		{
			title: "Largura das colunas (atributo, CSS do app ou layout fixo)",
			html: `<p>As colunas sem largura declarada dividem o espaço restante — nada é obrigatório.</p>
				<h4>1. Atributo na coluna</h4>
				<pre><code>&lt;fx-table fixed-layout&gt;
  &lt;fx-column field="nome" header="Nome" width="240" min-width="120"&gt;&lt;/fx-column&gt;
  &lt;fx-column field="cargo" header="Cargo" width="30%"&gt;&lt;/fx-column&gt;
  &lt;fx-column field="obs" header="Observações"&gt;&lt;/fx-column&gt;
&lt;/fx-table&gt;</code></pre>
				<p><code>width</code> aceita <code>240</code> (vira <code>240px</code>), <code>240px</code>, <code>30%</code>, <code>12rem</code>, <code>max-content</code>… e vai para o <code>&lt;col&gt;</code> interno. <code>min-width</code> é aplicado inline em <code>th</code>/<code>td</code>, porque os navegadores não honram <code>min-width</code> em <code>&lt;col&gt;</code>. Valores fora da allowlist (unidades CSS conhecidas) são ignorados.</p>
				<h4>2. CSS do app, por coluna (sem atributo)</h4>
				<p>Cada coluna publica parts com o nome do campo — o <code>&lt;col&gt;</code> existe sempre, mesmo sem <code>width</code>:</p>
				<pre><code>/* largura de uma coluna específica */
fx-table::part(col-nome) { width: 240px; }

/* só as células da coluna salário */
fx-table::part(cell-salario) { white-space: nowrap; font-variant-numeric: tabular-nums; }

/* só o cabeçalho da coluna status */
fx-table::part(header-status) { text-transform: uppercase; }</code></pre>
				<p>O sufixo vem do <code>field</code> (sem acentos, minúsculo, espaços viram <code>-</code>); sem <code>field</code>, do <code>header</code>; sem os dois, <code>col-&lt;índice&gt;</code>. Sempre existem também os parts genéricos <code>table</code>, <code>row</code>, <code>header</code> e <code>cell</code>.</p>
				<h4>3. auto × fixed</h4>
				<p>Sem <code>fixed-layout</code> o navegador dimensiona pelo <b>conteúdo</b> (<code>table-layout: auto</code>): a largura declarada é uma sugestão e o cabeçalho — que não quebra linha — pode esticar a coluna. Com <code>fixed-layout</code> (ou <code>--fx-table-layout: fixed</code> no tema) as larguras são respeitadas e o excedente é dividido entre as colunas sem largura; nesse modo o conteúdo que não couber pode transbordar, então combine com <code>::part(cell-campo) { overflow: hidden; text-overflow: ellipsis; }</code>.</p>
				<p><b>Alinhamento:</b> o <code>&lt;thead&gt;</code> e a linha de filtros têm <b>uma célula por coluna</b> (vazia quando a coluna não tem <code>header</code> ou não é <code>filterable</code>) — desde a 2.2.0 uma coluna do meio sem título não desloca mais o título nem o input de filtro das vizinhas.</p>`,
		},
		...FX_CELL_FRAMEWORK_SECTIONS,
	],
};
