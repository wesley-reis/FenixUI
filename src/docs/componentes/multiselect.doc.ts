/**
 * Documentação do componente <fx-multiselect>.
 *
 * Gerado a partir do split de src/docs/app.ts — edite aqui os metadados.
 */
import type { ComponentDoc } from '../types';
import { accentInsensitiveSearchSection, autofillSection, sizes } from '../shared';

export const multiselectDoc: ComponentDoc = {
	tag: "fx-multiselect",
	title: "Multiselect",
	group: "Formulário",
	lead: "Seleção múltipla com chips, pesquisa, limpeza, \"Selecionar todos\" e limite de chips no trigger (+N) — dropdown customizado (componente separado do fx-select). Escreva <option> nativos como filhos.",
	imports: ["import '@wrrdev/fenix-ui/multiselect';"],
	extraSections: [
		autofillSection(
			'O campo de busca do <code>searchable</code> vive no Shadow DOM e já sai com <code>autocomplete="off"</code>.'
		),
		accentInsensitiveSearchSection(
			'O campo <code>searchable</code> compara os rótulos das <code>&lt;option&gt;</code> ignorando acentos e caixa: <code>sao</code> encontra <b>São Paulo</b> e <code>parana</code> encontra <b>Paraná</b>.'
		),
	],
	demoHtml: (a) =>
		`<fx-multiselect ${a} placeholder="Estados">\n  <option value="sp">São Paulo</option>\n  <option value="rj">Rio de Janeiro</option>\n  <option value="mg">Minas Gerais</option>\n  <option value="ba">Bahia</option>\n</fx-multiselect>`,
	variantsHtml: () =>
		`<fx-multiselect searchable clearable placeholder="Pesquisável + limpar">
        <option value="a">Alpha</option><option value="b">Beta</option><option value="c">Gama</option>
      </fx-multiselect>
      <fx-multiselect values="b"><option value="a">Com valor inicial</option><option value="b">Beta</option></fx-multiselect>
      <fx-multiselect disabled><option value="a">Desabilitado</option></fx-multiselect>
      <h4>Selecionar todos / Desmarcar todos (show-select-all)</h4>
      <fx-multiselect show-select-all searchable clearable values="sp,rj" placeholder="Estados">
        <option value="sp">São Paulo</option><option value="rj">Rio de Janeiro</option><option value="mg">Minas Gerais</option><option value="ba">Bahia</option><option value="pr">Paraná</option><option value="rs">Rio Grande do Sul</option>
      </fx-multiselect>
      <p style="font-size:12px;color:var(--fx-text-muted);margin:0 0 8px">Checkbox no cabeçalho do popover com rótulo dinâmico (<b>Selecionar todos</b> ↔ <b>Desmarcar todos</b>, indeterminado quando parcial). Marcar aplica-se aos resultados filtrados quando a pesquisa está ativa; desmarcar limpa a seleção inteira. A limpeza rápida continua no <b>×</b> do campo (<code>clearable</code>).</p>
      <h4>Limite de chips no trigger (max-chips, padrão 4)</h4>
      <fx-multiselect values="a,b,c,d,e,f,g" placeholder="Selecione…">
        <option value="a">Alpha</option><option value="b">Beta</option><option value="c">Gama</option><option value="d">Delta</option><option value="e">Epsilon</option><option value="f">Zeta</option><option value="g">Eta</option>
      </fx-multiselect>
      <p style="font-size:12px;color:var(--fx-text-muted);margin:0 0 8px">Com muitas seleções o trigger <b>para de crescer</b>: mostra até <code>max-chips</code> chips e um chip <b>+N</b> (clicar nele abre o painel, onde o total continua no cabeçalho). Use <code>max-chips="0"</code> para mostrar todos.</p>
      <h4>Validação (error / success)</h4>
      <p style="font-size:12px;color:var(--fx-text-muted);margin:0 0 8px">Borda vermelha com <code>error</code>, verde com <code>success</code>. Combine com <code>fx-alert</code> no submit (ver página Formulários).</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <fx-multiselect error placeholder="error"><option value="a">Alpha</option></fx-multiselect>
        <fx-multiselect success placeholder="success"><option value="a">Alpha</option></fx-multiselect>
      </div>`,
	controls: [
		{
			kind: "select",
			attr: "size",
			label: "Tamanho",
			options: sizes,
			value: "md",
		},
		{
			kind: "text",
			attr: "placeholder",
			label: "Placeholder",
			hint: "Texto quando vazio",
		},
		{
			kind: "text",
			attr: "values",
			label: "Values (CSV)",
			hint: "ex.: sp,rj",
		},
		{
			kind: "text",
			attr: "no-results",
			label: "Msg. sem resultado",
			hint: "ex.: Nada encontrado",
		},
		{ kind: "toggle", attr: "searchable", label: "Pesquisa", on: true },
		{ kind: "toggle", attr: "clearable", label: "Limpar", on: true },
		{ kind: "toggle", attr: "show-select-all", label: "Selecionar todos", on: true },
		{
			kind: "text",
			attr: "max-chips",
			label: "Máx. de chips",
			hint: "padrão 4 · 0 = ilimitado",
		},
		{ kind: "toggle", attr: "disabled", label: "Desabilitado" },
		{ kind: "toggle", attr: "error", label: "Erro" },
		{ kind: "toggle", attr: "success", label: "Sucesso" },
		{ kind: "toggle", attr: "full", label: "Largura total (full)" },
	],
	attributes: [
		{
			name: "values",
			type: "string[] (CSV no atributo)",
			default: "[]",
			desc: "Valores selecionados; reflete ao alterar. Propriedade `values` aceita array.",
		},
		{
			name: "name",
			type: "string",
			default: "''",
			desc: "Nome do campo no FormData quando dentro de um <form>: UMA entrada por valor selecionado (form-associated).",
		},
		{
			name: "searchable",
			type: "boolean",
			default: "false",
			desc: "Exibe campo de pesquisa no popover.",
		},
		{
			name: "clearable",
			type: "boolean",
			default: "false",
			desc: "Botão <b>×</b> no trigger (campo) para limpar toda a seleção. O popover não tem botão de limpar — o × do campo cumpre esse papel.",
		},
		{
			name: "show-select-all",
			type: "boolean",
			default: "false",
			desc: "Checkbox no cabeçalho do popover com rótulo dinâmico: <b>Selecionar todos</b> ↔ <b>Desmarcar todos</b>. Marcado = tudo selecionado; <b>indeterminado</b> (traço) quando a seleção é parcial. Com a pesquisa ativa, marcar aplica-se aos resultados filtrados; desmarcar limpa a seleção inteira. Emite change/valuesChange normalmente.",
		},
		{
			name: "max-chips",
			type: "number",
			default: "4",
			desc: "Limite de chips visíveis no trigger: o restante vira um chip <b>+N</b> (clicar abre o painel; o total segue no cabeçalho). Use <code>0</code> para ilimitado (mostrar todos).",
		},
		{
			name: "placeholder",
			type: "string",
			default: `'Selecione…'`,
			desc: "Texto quando nada está selecionado.",
		},
		{
			name: "no-results",
			type: "string",
			default: `'Nenhum resultado'`,
			desc: "Mensagem quando a pesquisa não encontra nada.",
		},
		{
			name: "size",
			type: `'sm' | 'md' | 'lg'`,
			default: `'md'`,
			desc: "Tamanho do campo.",
		},
		{
			name: "disabled",
			type: "boolean",
			default: "false",
			desc: "Desabilita o componente.",
		},
		{
			name: "full",
			type: "boolean",
			default: "false",
			desc: "Largura 100% acompanhando o elemento pai (host vira block; largura fixa do trigger é sobrescrita). Sem full, a largura também é controlável por CSS externo, classes ou style inline no elemento (ver Variáveis CSS).",
		},
		{
			name: "error",
			type: "boolean",
			default: "false",
			desc: "Borda vermelha de validação (ex.: campo obrigatório vazio no submit). Combine com fx-alert para a mensagem (ver página Formulários).",
		},
		{
			name: "success",
			type: "boolean",
			default: "false",
			desc: "Borda verde de validação (campo válido).",
		},
	],
	events: [
		{
			name: "change",
			type: `CustomEvent<{ values: string[] }>`,
			desc: "Emitido ao adicionar/remover/limpar (composed).",
		},
	],
	slots: [
		{
			name: "(padrão)",
			desc: "Elementos <option> nativos, espelhados para dentro do componente.",
		},
	],
	cssVars: [
		{ name: "--fx-multiselect-width", type: "largura CSS", default: "240px", desc: "Largura padrão do trigger (aplicada no host). CSS externo, classes e style inline no elemento vencem o default." },
		{ name: "--fx-multiselect-width-sm / -lg", type: "largura CSS", default: "200px / 280px", desc: "Larguras padrão para size sm e lg." },
	],
};
