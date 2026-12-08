import { FxElement } from '../../core/base';
import { FX_EVENT } from '../../core/events';
import { css } from '../../core/css';
import { defineElement } from '../../core/define';
import { pageRange } from '../../core/page-range';
import { esc } from "../../core/sanitize";
import { FENIX_ICON_BASE_CSS, fenixIconHtml } from '../../icons/base-css';
import { loadFenixIconsFont } from '../../icons/font';
import { renderCell } from "./expr";
import "../select";

/**
 * <fx-table> — Tabela de dados estilo DataTable (dados + colunas configuráveis,
 * ordenação, filtros por coluna, paginação personalizável, busca global na toolbar
 * e modo lazy para busca no servidor).
 *
 * Colunas (light DOM):
 *   <fx-column field="nome" header="Nome" sortable filterable align="left">
 *     opcional: <fx-cell>R$ {{value}}</fx-cell> para render customizado
 *     ou conteúdo direto (HTML + {{ }}) como template alternativo
 *   </fx-column>
 *
 *   IMPORTANTE (frameworks): use <fx-cell>, NÃO <template>. A tag nativa
 *   <template> é reservada — o Vue 3 a transforma em bloco do compilador e o
 *   React gerencia os filhos, então o innerHTML chega vazio. <fx-cell> é uma
 *   tag própria, sem significado especial para nenhum framework. A forma
 *   antiga com <template> DENTRO da coluna continua funcionando por
 *   compatibilidade (HTML puro). O padrão `template="#id"` (template solto no
 *   documento referenciado por id) foi REMOVIDO — todo template vive dentro
 *   da própria tabela.
 *
 * ⚠️ REGRA DO v-pre (Vue) — o conteúdo do <fx-cell> é TEXTO CRU:
 *   {{ }} é avaliado pelo motor de expressões do <fx-table> (./expr.ts) e
 *   NÃO pelo Vue. Sem `v-pre`, o compilador do Vue consome a interpolação
 *   antes: emite `_toDisplayString(_ctx.value | _ctx.number)`, o conteúdo
 *   chega sem as chaves no innerHTML e o vue-tsc acusa `value`/`number`
 *   inexistentes no escopo. → SEMPRE use <fx-cell v-pre> no Vue.
 *
 *   Cada framework tem a sua neutralização (todas verificadas por compilador):
 *   - Vue 3 / Nuxt .... v-pre        <fx-cell v-pre>{{ value }}</fx-cell>
 *   - React / JSX ..... string JS     <fx-cell>{'{{ value }}'}</fx-cell>
 *                      (o `{{ }}` solto é ERRO de sintaxe no parser JSX)
 *   - Angular ......... ngNonBindable <fx-cell ngNonBindable>…</fx-cell>
 *   - Svelte .......... string JS ou entidades HTML
 *                      {'{{ value }}'}  ou  &lbrace;&lbrace; value &rbrace;&rbrace;
 *   - HTML/CDN/JSF/JSP  nada         <fx-cell>{{ value }}</fx-cell>
 *
 * Toolbar (opcional):
 *   <fx-toolbar>
 *     <input data-search-fields="nome,cargo" placeholder="Buscar…">
 *     <button>Nova ação</button>
 *   </fx-toolbar>
 *   (legado ainda aceito, DENTRO da tabela: <template slot="toolbar">…</template>)
 *
 * Dados: propriedade `data` (array de objetos) ou atributo `data` (JSON).
 *
 * Atributos: pagination, rows, rows-options, pagination-position (left|center|right),
 * striped, hover, empty-message, lazy, total, loading, loading-message,
 * sort-field, sort-order, rounded (none|sm|md|lg, padrão md; `radius` é alias),
 * no-borders-x (remove apenas as bordas laterais, mantendo topo e base),
 * fixed-layout (table-layout: fixed — respeita as larguras das colunas).
 * Eventos: fx-table-page-change, fx-table-sort-change, fx-table-row-click,
 * fx-table-filter-change, fx-table-action (todos composed).
 *
 * Ações declarativas nas células (HTML personalizado): o conteúdo do
 * <fx-cell> é texto cru re-criado dentro do shadow root, então listeners do
 * framework (@click do Vue) NÃO se aplicam a ele. Para botões/comandos use o
 * atributo `data-action`, que o <fx-table> delega e re-emite como
 * `fx-table-action` com { action, row, index } — o método do app é chamado
 * pelo handler do evento:
 *
 *   <fx-cell v-pre><button data-action="editar">Editar</button></fx-cell>
 *   <fx-table @fx-table-action="onAction">  (Vue)
 *
 * O HTML avaliado de cada célula é escrito num nó de LIGHT DOM (span
 * data-fx-cell-out) projetado no <td> via <slot>: por isso o CSS do documento
 * (Tailwind) atinge o conteúdo da célula.
 *
 * Largura das colunas (3 caminhos, todos opcionais):
 *   1. atributo na coluna — <fx-column width="240" min-width="120">
 *      (aceita `240` = 240px, `240px`, `20%`, `12rem`, `max-content`…);
 *   2. CSS do app por coluna — cada coluna publica parts com o nome do campo:
 *      fx-table::part(col-nome) { width: 240px }   (o <col> existe sempre)
 *      fx-table::part(cell-nome) { white-space: nowrap }
 *      fx-table::part(header-nome) { … }
 *   3. largura global — nenhuma: as colunas sem largura dividem o espaço.
 * Para as larguras serem determinísticas use `fixed-layout` no <fx-table>
 * (ou `--fx-table-layout: fixed`): no layout `auto` a largura é uma sugestão e
 * o conteúdo/cabeçalho pode esticar a coluna.
 */

/**
 * Normaliza um comprimento CSS vindo de atributo.
 *
 * `120` → `120px`; unidades conhecidas passam; qualquer outra coisa é ignorada
 * (o valor entra num `style` inline, então nada fora desta allowlist é aceito).
 */
function cssLength(value: string | null): string {
	const v = (value ?? '').trim();
	if (!v) return '';
	if (/^(auto|min-content|max-content)$/.test(v)) return v;
	if (/^\d+(\.\d+)?$/.test(v)) return `${v}px`;
	return /^\d+(\.\d+)?(px|%|rem|em|vw|vh|vmin|vmax|ch|ex|pt|cm|mm|in)$/.test(v) ? v : '';
}

/** Sufixo de `part` por coluna (`cell-nome`, `col-salario`) a partir do campo. */
function colPart(field: string, header: string, index: number): string {
	const base = (field || header)
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return base || `col-${index}`;
}

export class FxTable extends FxElement {
	static override styles = css`
		${FENIX_ICON_BASE_CSS}
		:host {
			display: block;
			font-family: var(--fx-font-family);
			font-size: var(--fx-font-size);
			color: var(--fx-text-default);
			background: var(--fx-surface-background);
			/* Raio da moldura (tabela + paginação). O atributo "rounded"
			   sobrescreve este valor e o consumidor também pode sobrescrever
			   por CSS: fx-table { --fx-table-radius: 20px; }. */
			--fx-table-radius: var(--fx-radius-md);
		}
		/* Arredondamento das bordas — "none" deixa tudo reto, como nos demais
		   tokens de radius do design system. "rounded" é o nome atual; "radius"
		   segue aceito como alias para ficar consistente com o <fx-card>. */
		:host([rounded="none"]),
		:host([radius="none"]) {
			--fx-table-radius: var(--fx-radius-none, 0);
		}
		:host([rounded="sm"]),
		:host([radius="sm"]) {
			--fx-table-radius: var(--fx-radius-sm);
		}
		:host([rounded="md"]),
		:host([radius="md"]) {
			--fx-table-radius: var(--fx-radius-md);
		}
		:host([rounded="lg"]),
		:host([radius="lg"]) {
			--fx-table-radius: var(--fx-radius-lg);
		}
		/* Moldura: uma única borda envolvendo a tabela E a paginação, para que
		   o pager não fique "solto" fora do contorno da tabela. */
		.frame {
			border: 1px solid var(--fx-border-default);
			border-radius: var(--fx-table-radius);
			background: var(--fx-surface-background);
		}
		/* Com toolbar no topo, quem desenha a borda superior é a própria
		   toolbar — a moldura desenha apenas o contorno restante. */
		.frame.has-toolbar {
			border-top: none;
		}
		/* "no-borders-x": mantém somente as bordas de topo e de base
		   (tabela encaixada em um layout que já desenha as laterais). */
		:host([no-borders-x]) .frame,
		:host([no-borders-x]) .toolbar {
			border-left: none;
			border-right: none;
		}
		.table-wrap {
			position: relative;
		}
		.scroll {
			overflow-x: auto;
			/* O topo acompanha o raio da moldura; a base fica reta porque o
			   rodapé (.pager) é quem a desenha. */
			border-radius: var(--fx-table-radius) var(--fx-table-radius) 0 0;
		}
		/* Sem paginação não existe rodapé: a moldura fecha embaixo. */
		:host(:not([pagination])) .scroll {
			border-radius: var(--fx-table-radius);
		}
		table {
			width: 100%;
			border-collapse: collapse;
			/* Distribuição das colunas. "auto" (padrão) dimensiona pelo conteúdo;
			   "fixed" respeita as larguras declaradas (<fx-column width> / <col>).
			   Ligue por atributo (fixed-layout) ou pelo token. */
			table-layout: var(--fx-table-layout, auto);
		}
		:host([fixed-layout]) table {
			table-layout: fixed;
		}
		th {
			text-align: left;
			padding: var(--fx-space-sm) var(--fx-space-md);
			background: var(--fx-surface-surface);
			border-bottom: 2px solid var(--fx-border-default);
			white-space: nowrap;
			user-select: none;
			/* Cor/peso do cabeçalho por token de TABELA. Sem isso o th herda
			   --fx-text-default do host e o peso vem do UA (bold). */
			color: var(
				--fx-table-header-text,
				var(--fx-table-text, var(--fx-text-default))
			);
			font-weight: var(--fx-table-header-weight, bold);
		}
		th.sortable {
			cursor: pointer;
		}
		th.sortable:hover {
			color: var(--fx-color-primary);
		}
		.sort-ind {
			font-size: calc(var(--fx-font-size) - 4px);
			margin-left: var(--fx-space-3xs, 2px);
			opacity: 0.45;
			transition: opacity var(--fx-motion-duration-fast)
				var(--fx-motion-easing);
		}
		th.sortable:hover .sort-ind {
			opacity: 0.85;
		}
		.sort-ind.active {
			opacity: 1;
			color: var(--fx-color-primary);
		}
		.filter-row th {
			padding: var(--fx-space-3xs, 4px) var(--fx-space-md) var(--fx-space-sm);
			border-bottom-width: 1px;
		}
		.filter {
			width: 100%;
			box-sizing: border-box;
			font: inherit;
			font-size: calc(var(--fx-font-size) - 2px);
			color: var(--fx-text-default);
			background: var(--fx-surface-background);
			border: 1px solid var(--fx-border-default);
			border-radius: var(--fx-radius-sm);
			padding: var(--fx-space-3xs, 4px) var(--fx-space-xs);
			outline: none;
		}
		.filter:focus {
			border-color: var(--fx-color-primary);
			box-shadow: var(--fx-effect-focus-ring, none);
		}
		td {
			padding: var(--fx-space-sm) var(--fx-space-md);
			border-bottom: 1px solid var(--fx-border-default);
			/* Texto do corpo: token próprio para não depender de
			   --fx-text-default (que afeta TODOS os textos do app) e para
			   não herdar o font-weight do body da página — era isso que
			   fazia a célula parecer mais clara que o cabeçalho. */
			color: var(--fx-table-text, var(--fx-text-default));
			font-weight: var(--fx-table-text-weight, inherit);
		}
		tbody tr {
			cursor: pointer;
			transition: background-color var(--fx-motion-duration-fast)
				var(--fx-motion-easing);
		}
		/* Listrado: alterna a superfície (cinza). Antes usava
		   --fx-surface-background, que é a MESMA cor do fundo do :host e
		   portanto pintava branco sobre branco (listrado invisível). */
		:host([striped]) tbody tr:nth-child(even) {
			background: var(--fx-surface-surface, #f8fafc);
		}
		/* O hover é opt-in via atributo (o clique na linha continua sempre ativo). */
		:host([hover]) tbody tr:hover {
			background: color-mix(
				in srgb,
				var(--fx-color-primary) 8%,
				transparent
			);
		}
		.empty {
			text-align: center;
			padding: var(--fx-space-xl);
			color: var(--fx-text-muted);
		}
		.pager {
			display: flex;
			align-items: center;
			gap: var(--fx-space-sm);
			flex-wrap: wrap;
			/* O rodapé é parte da moldura: borda só no topo (separando da
			   tabela) e o mesmo padding horizontal das células. Antes ele
			   ficava fora do contorno, sem borda e sem respiro lateral. */
			padding: var(--fx-space-sm) var(--fx-space-md);
			border-top: 1px solid var(--fx-border-default);
			border-radius: 0 0 var(--fx-table-radius) var(--fx-table-radius);
			background: var(--fx-surface-background);
		}
		:host([pagination-position="center"]) .pager {
			justify-content: center;
		}
		:host([pagination-position="right"]) .pager {
			justify-content: flex-end;
		}
		.pager .info {
			color: var(--fx-text-muted);
			font-size: calc(var(--fx-font-size) - 2px);
		}
		.pg-btn {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			/* Setas (primeira/anterior/próxima/última): botão quadrado. */
			min-width: var(--fx-size-sm);
			height: var(--fx-size-sm);
			/* Sem encolhimento pelo flex: o último dígito de páginas grandes
			   era "comido" quando o botão comprimia abaixo do conteúdo. */
			flex: 0 0 auto;
			box-sizing: border-box;
			white-space: nowrap;
			font: inherit;
			font-size: calc(var(--fx-font-size) - 2px);
			color: var(--fx-text-default);
			background: var(--fx-surface-background);
			border: 1px solid var(--fx-border-default);
			border-radius: var(--fx-radius-sm);
			padding: var(--fx-space-3xs, 4px) var(--fx-space-sm);
			cursor: pointer;
			transition: border-color var(--fx-motion-duration-fast)
				var(--fx-motion-easing);
		}
		/* Números de página: piso enxuto (1–2 dígitos não ficam folgados) que
		   ainda CRESCE para valores longos (ex.: 11640). Ajusta só os números —
		   o <fx-select> de itens por página permanece como está. */
		.pg-btn[part="page"] {
			min-width: var(--fx-pagination-btn-min, calc(var(--fx-size-sm) - 8px));
		}
		/* O glifo precisa de 1px a mais que o dígito: a altura de traço do ícone é
		   maior que a do número, então igualar os dois font-size deixa a seta
		   visivelmente maior que o texto. */
		.pg-btn .fx-icon {
			font-size: calc(var(--fx-font-size) - 1px);
		}
		.pg-btn:hover:not(:disabled):not([aria-current="page"]) {
			border-color: var(--fx-color-primary);
			color: var(--fx-color-primary);
		}
		.pg-btn:disabled {
			opacity: 0.5;
			cursor: not-allowed;
		}
		.pg-btn[aria-current="page"] {
			background: var(--fx-color-primary);
			border-color: var(--fx-color-primary);
			color: #fff;
			font-weight: var(--fx-font-weight);
		}
		/* Elipse da janela de páginas (1 … 499 [500] 501 … 1000): ocupa o
		   mesmo espaço de um botão para o rodapé não "pular" ao navegar,
		   mas não é clicável. */
		.pager .ellipsis {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			min-width: var(--fx-pagination-btn-min, calc(var(--fx-size-sm) - 8px));
			height: var(--fx-size-sm);
			flex: 0 0 auto;
			box-sizing: border-box;
			color: var(--fx-text-muted);
			font-size: calc(var(--fx-font-size) - 2px);
			user-select: none;
		}
		/* O seletor "Por página" só mostra números, então não pode herdar a
		   largura padrão do <fx-select> (200px / 180px em size="sm"), que
		   deixava o rodapé da paginação desproporcional. O limite tem que ser
		   no HOST — apertar só ::part(trigger) não funciona, porque o
		   trigger é width:100% e continua herdando o min-width do host.
		   O painel (dropdown) continua largo (220px) em select.ts. */
		fx-select.rows-sel {
			vertical-align: middle;
			/* Não deixa o flex do .pager esticar nem esmagar o controle. */
			flex: none;
			width: auto;
			--fx-select-min-width: 56px;
			--fx-select-min-width-sm: 56px;
		}
		fx-select.rows-sel::part(trigger) {
			min-width: 0;
			min-height: var(--fx-size-sm);
			/* Padding curto: sobra espaço para o número + caret. */
			padding: 0 var(--fx-space-xs);
			border-radius: var(--fx-radius-sm);
			font-size: calc(var(--fx-font-size) - 2px);
		}
		.toolbar {
			display: flex;
			align-items: center;
			gap: var(--fx-space-sm);
			flex-wrap: wrap;
			padding: var(--fx-space-sm) var(--fx-space-md);
			border: 1px solid var(--fx-border-default);
			border-bottom: none;
			border-radius: var(--fx-table-radius) var(--fx-table-radius) 0 0;
			background: var(--fx-surface-background);
		}
		.toolbar:empty {
			display: none;
		}
		/* <fx-toolbar> é apenas um invólucro no light DOM: o slot projeta
		   seus filhos (com listeners do Vue preservados) direto no flex. */
		::slotted(fx-toolbar) {
			display: contents;
		}
		.loading-overlay {
			position: absolute;
			inset: 0;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: var(--fx-space-sm);
			background: color-mix(
				in srgb,
				var(--fx-surface-background) 85%,
				transparent
			);
			backdrop-filter: blur(2px);
			z-index: 10;
			border-radius: var(--fx-table-radius) var(--fx-table-radius) 0 0;
		}
		.tbl-spinner {
			width: 32px;
			height: 32px;
			border: 3px solid var(--fx-border-default);
			border-top-color: var(--fx-color-primary);
			border-radius: 50%;
			animation: tbl-spin 1s linear infinite;
		}
		@keyframes tbl-spin {
			to {
				transform: rotate(360deg);
			}
		}
		.loading-text {
			color: var(--fx-text-muted);
			font-size: calc(var(--fx-font-size) - 1px);
		}
	`;

	static override get observedAttributes(): string[] {
		return [
			"pagination",
			"rows",
			"rows-options",
			"striped",
			"hover",
			"empty-message",
			"pagination-position",
			"lazy",
			"total",
			"loading",
			"loading-message",
			"sort-field",
			"sort-order",
			"rounded",
			"radius",
			"no-borders-x",
		];
	}

	private _data: Record<string, unknown>[] = [];
	private _total?: number;
	private page = 0;
	private sortField = "";
	private sortDir: 1 | -1 = 1;
	private filters: Record<string, string> = {};
	private globalSearch = "";
	private _columnObserver?: MutationObserver;
	/** Inputs da toolbar slotted já receberam listener (não recria a cada render). */
	private _boundToolbarInputs = new WeakSet<HTMLInputElement>();
	/** Linhas visíveis do último render (resolvem o `row` do row-click/action). */
	private _viewRows: Record<string, unknown>[] = [];
	/**
	 * Placeholders de célula no light DOM (Fase slots): slotName → elemento.
	 * O HTML avaliado é injetado NESTES nós (light DOM), então o CSS do
	 * documento (Tailwind) atinge o conteúdo — o <slot> do <td> apenas
	 * projeta o nó para dentro da célula.
	 */
	private _cellOuts = new Map<string, HTMLElement>();
	/** Delegação de clique (row-click + fx-table-action) já anexada ao host. */
	private _clickBound = false;
	/** Último HTML escrito em cada placeholder (evita reescrita idêntica). */
	private _cellOutHtml = new WeakMap<HTMLElement, string>();

	get data(): Record<string, unknown>[] {
		return this._data;
	}
	set data(value: Record<string, unknown>[]) {
		this._data = Array.isArray(value) ? value : [];
		this.render();
	}

	get total(): number {
		return this._total ?? this._data.length;
	}
	set total(value: number) {
		this._total = value;
		this.setAttribute("total", String(value));
	}

	get rowsPerPage(): number {
		const r = Number(this.getAttr("rows", "10"));
		return r > 0 ? r : 10;
	}
	set rowsPerPage(value: number) {
		this.setAttribute("rows", String(value));
	}

	get lazy(): boolean {
		return this.hasAttr("lazy");
	}
	set lazy(value: boolean) {
		this.toggleAttr("lazy", Boolean(value));
	}

	get pagination(): boolean {
		return this.hasAttr("pagination");
	}
	set pagination(value: boolean) {
		this.toggleAttr("pagination", Boolean(value));
	}

	get striped(): boolean {
		return this.hasAttr("striped");
	}
	set striped(value: boolean) {
		this.toggleAttr("striped", Boolean(value));
	}

	get hover(): boolean {
		return this.hasAttr("hover");
	}
	set hover(value: boolean) {
		this.toggleAttr("hover", Boolean(value));
	}

	get loading(): boolean {
		return this.hasAttr("loading");
	}
	set loading(value: boolean) {
		this.toggleAttr("loading", Boolean(value));
	}

	/**
	 * Vue não cameliza atributos de elementos customizados:
	 * `:no-borders-x="false"` procura a propriedade LITERAL
	 * `'no-borders-x'` — o accessor literal evita o contorno `.attr`.
	 */
	get 'no-borders-x'(): boolean {
		return this.hasAttr("no-borders-x");
	}
	set 'no-borders-x'(value: boolean) {
		this.toggleAttr("no-borders-x", Boolean(value));
	}

	/**
	 * Layout fixo das colunas (`table-layout: fixed`), que faz as larguras
	 * declaradas em `<fx-column width>` / `<col>` serem respeitadas ao pé da
	 * letra. Sem ele o navegador dimensiona pelo conteúdo (`auto`).
	 */
	get fixedLayout(): boolean {
		return this.hasAttr("fixed-layout");
	}
	set fixedLayout(value: boolean) {
		this.toggleAttr("fixed-layout", Boolean(value));
	}

	private get columns(): {
		field: string;
		header: string;
		sortable: boolean;
		filterable: boolean;
		align: string;
		width: string;
		minWidth: string;
		part: string;
		template?: HTMLElement;
		directTemplate?: string;
	}[] {
		return [...this.querySelectorAll("fx-column")].map((c, i) => {
			const tpl = this._resolveCellTemplate(c);
			const direct = tpl ? undefined : c.innerHTML.trim();
			const align = c.getAttribute("align") ?? "left";
			const field = c.getAttribute("field") ?? "";
			const header = c.getAttribute("header") ?? "";
			return {
				field,
				header,
				sortable: c.hasAttribute("sortable"),
				filterable: c.hasAttribute("filterable"),
				align: ["left", "center", "right", "justify", "start", "end"].includes(align) ? align : "left",
				// `width` vai para o <col> (colgroup); `min-width` vai inline no
				// th/td, porque <col> não honra min-width nos browsers.
				width: cssLength(c.getAttribute("width")),
				minWidth: cssLength(c.getAttribute("min-width")),
				part: colPart(field, header, i),
				template: tpl ?? undefined,
				directTemplate: direct || undefined,
			};
		});
	}

	/** `style` de `th`/`td`: alinhamento + piso de largura opcional. */
	private _cellStyle(c: { align: string; minWidth: string }): string {
		return c.minWidth ? `text-align:${c.align};min-width:${c.minWidth}` : `text-align:${c.align}`;
	}

	/**
	 * Resolve o template de célula de uma `<fx-column>`, em ordem de prioridade:
	 *
	 * 1. `<fx-cell>` — **recomendado**. Tag própria, sem significado especial
	 *    para Vue/React/Angular/Svelte: nenhum framework a intercepta, então o
	 *    `innerHTML` sempre chega intacto ao componente. O conteúdo-fonte fica
	 *    no light DOM da tabela (invisível); o que o usuário vê é o HTML
	 *    avaliado, escrito no placeholder `span[data-fx-cell-out]` e projetado
	 *    no `<td>` via `<slot>` nomeado.
	 *
	 *    ⚠️ O conteúdo é TEXTO CRU para o motor de expressões: o `{{ }}` NÃO é
	 *    interpretado pelo framework hospedeiro. Cada um precisa neutralizar a
	 *    própria sintaxe antes (ver o cabeçalho do arquivo): `v-pre` no Vue,
	 *    `{'{{ }}'}` no JSX, `ngNonBindable` no Angular, string/entidades no
	 *    Svelte. Sem isso o template não chega ao `renderCell`.
	 * 2. `<template>` dentro da coluna — forma **legada**, mantida por
	 *    compatibilidade (HTML puro). Em Vue 3 ela vira um bloco do compilador
	 *    e em React os filhos são gerenciados pelo framework; nos dois casos o
	 *    `innerHTML` chega vazio e a célula não renderiza. Prefira `<fx-cell>`.
	 *
	 * O padrão `template="#id"` (template solto no documento referenciado por
	 * id) foi REMOVIDO: o atributo é ignorado e todo template de célula vive
	 * dentro da própria tabela.
	 */
	private _resolveCellTemplate(c: Element): HTMLElement | null {
		const cell = c.querySelector<HTMLElement>(":scope > fx-cell");
		if (cell) return cell;
		return c.querySelector<HTMLElement>("template");
	}

	private get toolbarTemplate(): HTMLElement | null {
		// `<fx-toolbar>` (projeção via slot, listeners preservados) > legado
		// `<template slot="toolbar">` (DENTRO da tabela, por clone de innerHTML).
		const bar = this.querySelector<HTMLElement>(":scope > fx-toolbar");
		if (bar) return bar;
		return this.querySelector<HTMLElement>('template[slot="toolbar"]');
	}

	protected override connectedCallback(): void {
		this._parseDataAttribute();
		this._parseSortAttributes();
		// O pager usa glifos da Fenix Icons: garante o @font-face mesmo quando o
		// app não importou `@wrrdev/fenix-ui/icons` (idempotente).
		loadFenixIconsFont();
		super.connectedCallback();
		this._bindClickDelegation();
		this._columnObserver = new MutationObserver((muts) => {
			// Mutações feitas pelos próprios placeholders de célula
			// (data-fx-cell-out) são bookkeeping do render: ignorar para não
			// entrar em loop. Mutações de atributo são as colunas observadas.
			const externa = muts.some((m) => {
				if (m.type !== "childList") return true;
				if (m.target instanceof Element && m.target.hasAttribute("data-fx-cell-out")) return false;
				const nodes = [...m.addedNodes, ...m.removedNodes];
				if (!nodes.length) return true;
				return nodes.some(
					(n) => !(n instanceof Element && n.hasAttribute("data-fx-cell-out")),
				);
			});
			if (externa) this.render();
		});
		this._columnObserver.observe(this, {
			childList: true,
			subtree: true,
			// Colunas com header/field/align/sortable/filterable/width alterados
			// em runtime também precisam re-renderizar.
			attributes: true,
			attributeFilter: ["header", "field", "align", "sortable", "filterable", "width", "min-width"],
		});
	}

	protected override disconnectedCallback(): void {
		this._columnObserver?.disconnect();
		// Placeholders de célula são bookkeeping do render: removê-los evita
		// duplicidade quando a tabela sai e volta do DOM.
		this._cellOuts.forEach((el) => el.remove());
		this._cellOuts.clear();
		super.disconnectedCallback();
	}

	/** Ordenação inicial via `sort-field` / `sort-order` (documentados na API). */
	private _parseSortAttributes(): void {
		const field = this.getAttr("sort-field");
		if (field) this.sortField = field;
		const order = this.getAttr("sort-order");
		if (order === "asc" || order === "desc") this.sortDir = order === "asc" ? 1 : -1;
	}

	private _parseDataAttribute(): void {
		if (!this._data.length) {
			try {
				const json = this.getAttr("data");
				if (json) this._data = JSON.parse(json);
			} catch {
				/* atributo invalido - ignora */
			}
		}
		const totalAttr = this.getAttr("total");
		if (totalAttr) {
			const n = Number(totalAttr);
			if (!isNaN(n)) this._total = n;
		}
	}

	private computeRows(): { rows: Record<string, unknown>[]; total: number } {
		let out = [...this._data];

		for (const [field, term] of Object.entries(this.filters)) {
			if (!term) continue;
			const t = term.toLowerCase();
			out = out.filter((r) =>
				String(r[field] ?? "")
					.toLowerCase()
					.includes(t),
			);
		}

		if (this.globalSearch) {
			const t = this.globalSearch.toLowerCase();
			const searchFields = this._getSearchFields();
			out = out.filter((r) => {
				const fields = searchFields.length ? searchFields : Object.keys(r);
				return fields.some((f) =>
					String(r[f] ?? "")
						.toLowerCase()
						.includes(t),
				);
			});
		}

		const total = this.lazy ? this.total : out.length;

		if (this.sortField) {
			out.sort((a, b) => {
				const av = a[this.sortField],
					bv = b[this.sortField];
				if (typeof av === "number" && typeof bv === "number")
					return (av - bv) * this.sortDir;
				return (
					String(av ?? "").localeCompare(String(bv ?? ""), "pt-BR") *
					this.sortDir
				);
			});
		}

		if (this.hasAttr("pagination") && !this.lazy) {
			const start = this.page * this.rowsPerPage;
			out = out.slice(start, start + this.rowsPerPage);
		}

		return { rows: out, total };
	}

	private _getSearchFields(): string[] {
		const input = this.root.querySelector<HTMLInputElement>(
			"[data-search-fields]",
		);
		if (!input) return [];
		const attr = input.getAttribute("data-search-fields");
		if (attr === null) return [];
		return attr
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
	}

	/**
	 * Assinatura da "casca" da tabela: tudo que NÃO depende das linhas
	 * (colunas, toolbar, filtros, paginação, loading).
	 *
	 * Serve para o caminho rápido: quando só `data` muda, a casca é idêntica e
	 * podemos trocar apenas o `<tbody>`, sem recriar `<style>`, `<thead>`,
	 * toolbar e paginação — nem religar todos os listeners.
	 */
	private _shellKey = '';

	protected override render(): void {
		const cols = this.columns.filter((c) => c.field || c.template || c.directTemplate);
		const { rows, total } = this.computeRows();
		// As linhas visíveis resolvem o `detail.row` do row-click e do action.
		this._viewRows = rows;
		const paginated = this.hasAttr("pagination");
		const pages = Math.max(1, Math.ceil(total / this.rowsPerPage));
		if (this.page >= pages) this.page = pages - 1;

		const toolbar = this.toolbarTemplate;
		// <fx-toolbar> usa <slot>: os nós continuam no light DOM e os
		// listeners do framework (@click, v-model) sobrevivem. A forma legada
		// (<template slot="toolbar">, dentro da tabela) segue por clone.
		const toolbarSlotted = toolbar?.localName === "fx-toolbar";
		const toolbarHasContent = Boolean(
			toolbar &&
				(toolbarSlotted
					? toolbar.children.length > 0 || (toolbar.textContent ?? "").trim() !== ""
					: toolbar.innerHTML.trim() !== ""),
		);
		if (toolbarSlotted && toolbarHasContent) {
			toolbar.setAttribute("slot", "fx-toolbar");
		}
		const toolbarHtml = toolbarHasContent
			? `<div class="toolbar" part="toolbar">${
					toolbarSlotted ? '<slot name="fx-toolbar"></slot>' : toolbar!.innerHTML
				}</div>`
			: "";

		// <colgroup> 1:1 com as colunas: carrega a largura declarada na
		// <fx-column width> e dá ao app um alvo de CSS por coluna
		// (`::part(col-<campo>)`) mesmo sem declarar atributo nenhum.
		const colgroupHtml = cols.length
			? `<colgroup>${cols.map((c) => `<col part="col col-${c.part}"${c.width ? ` style="width:${c.width}"` : ""}>`).join("")}</colgroup>`
			: "";

		// Uma célula de cabeçalho POR COLUNA: coluna sem `header` (ações no fim,
		// ou uma coluna do meio sem título) mantém o alinhamento com o corpo e
		// com o <colgroup> — antes o <th> era omitido e a linha "andava".
		const headHtml = cols
			.map((c) => {
				const isSorted = this.sortField === c.field;
				const ind = isSorted
					? this.sortDir === 1
						? "\u25B2"
						: "\u25BC"
					: c.sortable
						? "\u21C5"
						: "";
				const activeClass = isSorted ? "active" : "";
				const sortable = c.sortable && Boolean(c.header);
				const label = c.header
					? `${esc(c.header)}${ind ? `<span class="sort-ind ${activeClass}">${ind}</span>` : ""}`
					: "";
				return `<th part="header header-${c.part}"${sortable ? ' class="sortable"' : ""} style="${this._cellStyle(c)}" data-field="${esc(c.field)}">${label}</th>`;
			})
			.join("");

		const hasHeader = cols.some((c) => c.header);

		// Linha de filtros também 1:1 com as colunas: só as `filterable` recebem
		// input, mas todas recebem a célula — antes, com colunas mistas, o input
		// de uma coluna aparecia sob o cabeçalho da anterior.
		const filterRow = hasHeader && cols.some((c) => c.filterable)
			? `<tr class="filter-row">${cols.map((c) => `<th part="filter-cell" style="${this._cellStyle(c)}">${c.filterable ? `<input class="filter" autocomplete="off" data-field="${esc(c.field)}" placeholder="${esc("Filtrar…")}" value="${esc(this.filters[c.field] ?? "")}">` : ""}</th>`).join("")}</tr>`
			: "";


		/**
		 * Células com template usam SLOT + placeholder no light DOM:
		 *
		 * - O <td> contém `<slot name="r{i}c{j}">` com o HTML já avaliado como
		 *   FALLBACK (mesmo conteúdo do placeholder — se ele ainda não existir,
		 *   a célula sai idêntica).
		 * - O HTML avaliado é escrito num <span data-fx-cell-out> no LIGHT DOM
		 *   da tabela, atribuído ao slot. Por ser um nó de light DOM projetado,
		 *   ele recebe o CSS do DOCUMENTO (Tailwind etc.) — era isso que o
		 *   innerHTML direto no shadow root não conseguia.
		 *
		 * O `{{ }}` continua sendo avaliado pelo motor da tabela (expr.ts), e
		 * os elementos continuam clones (listeners do framework não se aplicam
		 * a eles): ações declarativas usam `data-action` → `fx-table-action`.
		 */
		const cellOuts = new Map<string, string>();
		const bodyHtml = rows.length
			? rows
					.map((row, i) => {
						const tds = cols
							.map((c, j) => {
								const tpl = c.template?.innerHTML ?? c.directTemplate;
								if (!tpl) {
									return `<td part="cell cell-${c.part}" style="${this._cellStyle(c)}">${esc(String(row[c.field] ?? ""))}</td>`;
								}
								const html = renderCell(tpl, row, c.field);
								const slotName = `r${i}c${j}`;
								cellOuts.set(slotName, html);
								return `<td part="cell cell-${c.part}" style="${this._cellStyle(c)}"><slot name="${slotName}">${html}</slot></td>`;
							})
							.join("");
						return `<tr part="row" data-index="${i}">${tds}</tr>`;
					})
					.join("")
			: `<tr><td class="empty" colspan="${cols.length || 1}">${esc(this.getAttr("empty-message", "Nenhum registro encontrado"))}</td></tr>`;

	// Janela de páginas: primeira + última + vizinhas da atual, com elipse no
	// miolo. Sem isso, com 1.000 páginas o rodapé renderizava 1.000 botões.
	const pageButtons = pageRange(this.page + 1, pages)
		.map((item) =>
			item === "ellipsis"
				? `<span class="ellipsis" part="ellipsis" aria-hidden="true">…</span>`
				: `<button type="button" class="pg-btn" part="page" data-pg="${item - 1}"${item === this.page + 1 ? ' aria-current="page"' : ""}>${item}</button>`,
		)
		.join("");

		const pagerHtml = !paginated
			? ""
			: `
      <div class="pager" part="pager">
        <span class="info">Página ${this.page + 1} de ${pages} · ${total} registros</span>
        <button type="button" class="pg-btn" part="first" aria-label="Primeira página" data-pg="first" ${this.page === 0 ? "disabled" : ""}>${fenixIconHtml("first_page")}</button>
        <button type="button" class="pg-btn" part="prev" aria-label="Página anterior" data-pg="prev" ${this.page === 0 ? "disabled" : ""}>${fenixIconHtml("navigate_before")}</button>
        ${pageButtons}
        <button type="button" class="pg-btn" part="next" aria-label="Próxima página" data-pg="next" ${this.page >= pages - 1 ? "disabled" : ""}>${fenixIconHtml("navigate_next")}</button>
        <button type="button" class="pg-btn" part="last" aria-label="Última página" data-pg="last" ${this.page >= pages - 1 ? "disabled" : ""}>${fenixIconHtml("last_page")}</button>
        <label class="info">${esc("Por página:")}
          <fx-select class="rows-sel" size="sm" placement="top" value="${this.rowsPerPage}" aria-label="Itens por página">${this.getAttr(
					"rows-options",
					"5,10,20,50",
				)
					.split(",")
					.map((n) => n.trim())
					.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`)
					.join("")}</fx-select>
        </label>
      </div>`;

		const loading = this.hasAttr("loading");
		const loadingHtml = loading
			? `<div class="loading-overlay" part="loading-overlay"><div class="tbl-spinner" part="spinner"></div><span class="loading-text">${esc(this.getAttr("loading-message", "Carregando…"))}</span></div>`
			: "";

		// Caminho rápido: se a casca não mudou (só `data` foi substituído),
		// troca APENAS o <tbody>. Evita recriar <style>/<thead>/toolbar/pager e
		// religar todos os listeners a cada atribuição de `data` — que é o
		// gargalo em tabelas grandes (busca por tecla, paginação, reload).
		const shellKey = [
			toolbarHtml,
			colgroupHtml,
			headHtml,
			filterRow,
			pagerHtml,
			loadingHtml,
			cols.length,
		].join("|");
		if (shellKey === this._shellKey) {
			const tbody = this.root.querySelector("tbody");
			if (tbody) {
				tbody.innerHTML = bodyHtml;
				this._syncCellOuts(cellOuts);
				// A toolbar slotted vive no light DOM: mesmo no caminho rápido
				// pode ter recebido um input novo do framework.
				this._bindSlottedToolbarSearch(toolbar);
				this._restoreToolbarSearch();
				return;
			}
		}
		this._shellKey = shellKey;

		this.setTemplate(`
      ${toolbarHtml}
      <div class="frame${toolbarHasContent ? " has-toolbar" : ""}" part="frame">
        <div class="table-wrap">
          <div class="scroll">
            <table part="table">
              ${colgroupHtml}
              ${hasHeader ? `<thead><tr>${headHtml}</tr>${filterRow}</thead>` : ""}
              <tbody>${bodyHtml}</tbody>
            </table>
          </div>
          ${loadingHtml}
        </div>
        ${pagerHtml}
      </div>
    `);

		// Ordenação.
		this.root
			.querySelectorAll<HTMLTableCellElement>("th.sortable")
			.forEach((th) => {
				th.addEventListener("click", () => {
					const f = th.dataset.field!;
					if (this.sortField === f)
						this.sortDir = this.sortDir === 1 ? -1 : 1;
					else {
						this.sortField = f;
						this.sortDir = 1;
					}
					this.render();
					this.dispatchEvent(
						new CustomEvent(FX_EVENT.tableSortChange, {
							bubbles: true,
							composed: true,
							detail: {
								field: this.sortField,
								direction: this.sortDir === 1 ? "asc" : "desc",
								lazy: this.lazy,
							},
						}),
					);
				});
			});

		// Filtros (preserva foco/caret ao digitar).
		this.root.querySelectorAll<HTMLInputElement>(".filter").forEach((inp) => {
			inp.addEventListener("input", () => {
				const field = inp.dataset.field!;
				const value = inp.value;
				const pos = inp.selectionStart;
				this.filters[field] = value;
				this.page = 0;
				this.render();
				this.dispatchEvent(
					new CustomEvent(FX_EVENT.tableFilterChange, {
						bubbles: true,
						composed: true,
						detail: { field, value, lazy: this.lazy },
					}),
				);
				const again = this.root.querySelector<HTMLInputElement>(
					`.filter[data-field="${esc(field)}"]`,
				);
				if (again) {
					again.focus();
					again.setSelectionRange(pos, pos);
				}
			});
			inp.addEventListener("click", (e) => e.stopPropagation());
		});

		// Busca global da toolbar (clone no shadow + inputs slotted persistentes).
		this.root
			.querySelectorAll<HTMLInputElement>("[data-search-fields]")
			.forEach((inp) => this._bindSearchInput(inp, false));
		if (toolbarSlotted && toolbar) {
			this._bindSlottedToolbarSearch(toolbar);
		}

		// Paginação.
		this.root
			.querySelectorAll<HTMLButtonElement>(".pg-btn")
			.forEach((btn) => {
				btn.addEventListener("click", () => {
					const pg = btn.dataset.pg!;
					this.page =
						pg === "first"
							? 0
							: pg === "prev"
								? Math.max(0, this.page - 1)
								: pg === "next"
									? Math.min(pages - 1, this.page + 1)
									: pg === "last"
										? pages - 1
										: Number(pg);
					this.render();
					this.dispatchEvent(
						new CustomEvent(FX_EVENT.tablePageChange, {
							bubbles: true,
							composed: true,
							detail: {
								page: this.page + 1,
								pages,
								rowsPerPage: this.rowsPerPage,
								total,
								lazy: this.lazy,
							},
						}),
					);
				});
			});
		this.root
			.querySelector<HTMLElement>("fx-select.rows-sel")
			?.addEventListener("change", (e) => {
				const value = Number((e as CustomEvent).detail?.value);
				if (!value || value === this.rowsPerPage) return;
				this.rowsPerPage = value;
				this.page = 0;
				this.render();
			});

		// Clique na linha + ações declarativas: delegação única no host
		// (instalada no connectedCallback), sem rebinding por render.
		this._syncCellOuts(cellOuts);

		this._restoreToolbarSearch();
	}

	/**
	 * Delegação ÚNICA de clique no host (anexada uma vez), cobrindo:
	 *
	 * 1. **`fx-table-action`** — o clique atingiu um elemento com `data-action`
	 *    dentro do HTML personalizado de uma célula (`<fx-cell>`). Como o
	 *    conteúdo da célula é texto cru re-criado no shadow root, listeners do
	 *    framework (`@click` do Vue) não se aplicam a ele: a ação é declarativa
	 *    e o app trata o evento namespaced. `detail: { action, row, index }`.
	 * 2. **`fx-table-row-click`** — clique numa linha (`tr[data-index]`) que
	 *    NÃO seja uma ação declarativa (o botão da célula não dispara
	 *    row-click).
	 *
	 * A escuta fica no host (e não por `<tr>`): sobrevive às trocas de
	 * `<tbody>` do caminho rápido sem rebinding e funciona tanto para cliques
	 * no shadow tree quanto para os elementos slotted dos placeholders
	 * (o evento cruza o slot na flattened tree dos navegadores).
	 */
	private _bindClickDelegation(): void {
		if (this._clickBound) return;
		this._clickBound = true;
		this.addEventListener("click", (e) => {
			const path = e.composedPath();
			if (this._dispatchActionFromPath(path)) return;
			this._dispatchRowClickFromPath(path);
		});
	}

	/**
	 * Se o caminho do clique contém um `[data-action]`, emite
	 * `fx-table-action` ({ action, row, index }) e devolve `true` — o chamador
	 * NÃO deve emitir row-click. Separdo do listener para ser testável: a
	 * flattened tree completa (com o <tr>) só existe nos navegadores.
	 */
	private _dispatchActionFromPath(path: EventTarget[]): boolean {
		const isDataAction = (n: EventTarget | null): n is HTMLElement =>
			n instanceof HTMLElement && n.hasAttribute("data-action");
		const trigger = path.find(isDataAction);
		if (!trigger) return false;
		const tr = path.find(
			(n): n is HTMLTableRowElement =>
				n instanceof HTMLTableRowElement && n.dataset.index !== undefined,
		);
		const index = tr ? Number(tr.dataset.index) : null;
		this.dispatchEvent(
			new CustomEvent(FX_EVENT.tableAction, {
				bubbles: true,
				composed: true,
				detail: {
					action: trigger.getAttribute("data-action") ?? "",
					row: index != null ? (this._viewRows[index] ?? null) : null,
					index,
				},
			}),
		);
		return true;
	}

	/** Emite `fx-table-row-click` se o caminho do clique contém uma linha. */
	private _dispatchRowClickFromPath(path: EventTarget[]): void {
		const tr = path.find(
			(n): n is HTMLTableRowElement =>
				n instanceof HTMLTableRowElement && n.dataset.index !== undefined,
		);
		if (!tr) return;
		const index = Number(tr.dataset.index);
		const row = this._viewRows[index];
		if (!row) return;
		this.dispatchEvent(
			new CustomEvent(FX_EVENT.tableRowClick, {
				bubbles: true,
				composed: true,
				detail: { row, index },
			}),
		);
	}

	/**
	 * Sincroniza os placeholders de célula no light DOM com o HTML avaliado
	 * deste render. Nós novos são criados (slot + data-fx-cell-out +
	 * display:contents para não criar caixa própria); conteúdo igual não é
	 * reescrito (evita mutação → observer → render redundante); sobras são
	 * removidas.
	 */
	private _syncCellOuts(htmls: Map<string, string>): void {
		const doc = this.ownerDocument ?? document;
		for (const [name, html] of htmls) {
			let el = this._cellOuts.get(name);
			if (!el || !el.isConnected) {
				el = doc.createElement("span");
				el.setAttribute("slot", name);
				el.setAttribute("data-fx-cell-out", "");
				// O invólucro não pode interferir no layout do <td>.
				el.style.display = "contents";
				this.appendChild(el);
			}
			if (this._cellOutHtml.get(el) !== html) {
				el.innerHTML = html;
				this._cellOutHtml.set(el, html);
			}
			this._cellOuts.set(name, el);
		}
		for (const [name, el] of [...this._cellOuts]) {
			if (!htmls.has(name)) {
				el.remove();
				this._cellOuts.delete(name);
			}
		}
	}

	/** Liga (uma vez) os inputs de busca de um <fx-toolbar> slotted. */
	private _bindSlottedToolbarSearch(toolbar: HTMLElement | null): void {
		if (!toolbar || toolbar.localName !== "fx-toolbar") return;
		toolbar
			.querySelectorAll<HTMLInputElement>("[data-search-fields]")
			.forEach((inp) => {
				if (this._boundToolbarInputs.has(inp)) return;
				this._boundToolbarInputs.add(inp);
				this._bindSearchInput(inp, true);
			});
	}

	/**
	 * Liga um input da toolbar à busca global.
	 * `persistent` = input slotted (não é recriado pelo render): o foco volta
	 * no próprio nó. Inputs clonados são substituídos, então o foco é
	 * restaurado no clone novo do shadow.
	 */
	private _bindSearchInput(inp: HTMLInputElement, persistent: boolean): void {
		inp.addEventListener("input", () => {
			this.globalSearch = inp.value;
			this.page = 0;
			const pos = inp.selectionStart;
			this.render();
			const again = persistent && inp.isConnected
				? inp
				: this.root.querySelector<HTMLInputElement>("[data-search-fields]");
			if (again) {
				again.focus();
				again.setSelectionRange(pos, pos);
			}
		});
	}

	private _restoreToolbarSearch(): void {
		const shadow = this.root.querySelector<HTMLInputElement>(
			"[data-search-fields]",
		);
		if (shadow && this.globalSearch) shadow.value = this.globalSearch;

		const toolbar = this.toolbarTemplate;
		if (toolbar?.localName === "fx-toolbar") {
			toolbar
				.querySelectorAll<HTMLInputElement>("[data-search-fields]")
				.forEach((input) => {
					if (this.globalSearch && input.value !== this.globalSearch) {
						input.value = this.globalSearch;
					}
				});
		}
	}
}

export function defineFxTable(): typeof FxTable {
  return defineElement('fx-table', FxTable);
}
