/**
 * Documentação do componente <fx-accordion>.
 *
 * Gerado a partir do split de src/docs/app.ts — edite aqui os metadados.
 */
import type { ComponentDoc } from '../types';

export const accordionDoc: ComponentDoc = {
	tag: "fx-accordion",
	title: "Accordion",
	group: "Navegação",
	lead: "Conjunto de painéis expansíveis no estilo PrimeVue. No modo padrão, abrir um painel fecha os outros; com o atributo `multiple`, vários painéis podem ficar abertos ao mesmo tempo. O título de cada painel usa o atributo `header` (texto simples) ou, para HTML livre (badges, botões, ícones…), o elemento `<fx-accordion-header>` como filho direto do <fx-accordion-panel>.",
	imports: [
		'import { defineFxAccordion, defineFxAccordionPanel, defineFxAccordionHeader } from "@wrrdev/fenix-ui/accordion";',
		"defineFxAccordion();",
		"defineFxAccordionPanel();",
		"defineFxAccordionHeader();",
	],
	demoHtml: (a) =>
		`<fx-accordion ${a} style="max-width:640px">
			<fx-accordion-panel value="p1" header="What is this service about?">
				This service provides a simple way to organize content into collapsible sections, keeping the interface clean while information stays accessible.
			</fx-accordion-panel>
			<fx-accordion-panel value="p2" header="Is my data secure?">
				Yes. All data is encrypted in transit and at rest, following industry best practices for security and privacy.
			</fx-accordion-panel>
			<fx-accordion-panel value="p3" header="Can I upgrade or downgrade my plan later?">
				Absolutely. You can change your subscription plan at any time from your account settings. Changes take effect immediately, and any billing adjustments are handled automatically.
			</fx-accordion-panel>
		</fx-accordion>`,
	variantsHtml: () =>
		`<div style="display:flex;flex-direction:column;gap:24px;max-width:640px">
			<div>
				<strong>Single (padrão — abre um, fecha os outros)</strong>
				<fx-accordion>
					<fx-accordion-panel value="a1" header="Primeiro painel">Conteúdo do primeiro painel.</fx-accordion-panel>
					<fx-accordion-panel value="a2" header="Segundo painel">Conteúdo do segundo painel.</fx-accordion-panel>
				</fx-accordion>
			</div>
			<div>
				<strong>Multiple (mantém os outros abertos)</strong>
				<fx-accordion multiple>
					<fx-accordion-panel value="m1" header="Painel A">Conteúdo do painel A.</fx-accordion-panel>
					<fx-accordion-panel value="m2" header="Painel B">Conteúdo do painel B.</fx-accordion-panel>
					<fx-accordion-panel value="m3" header="Painel C" disabled>Painel desabilitado.</fx-accordion-panel>
				</fx-accordion>
			</div>
			<h4>Header personalizado com HTML (fx-accordion-header)</h4>
			<fx-accordion style="max-width:640px"><fx-accordion-panel value="h1"><fx-accordion-header><div style="display:flex;align-items:center;gap:10px"><strong style="font-size:14px">Pedido #1234</strong><span style="background:#f59e0b;color:#fff;padding:2px 8px;border-radius:12px;font-size:11px">Novo</span></div></fx-accordion-header>Conteúdo do painel com cabeçalho personalizado.</fx-accordion-panel><fx-accordion-panel value="h2"><fx-accordion-header><div style="display:flex;align-items:center;gap:10px"><span style="background:#ef4444;color:#fff;padding:2px 8px;border-radius:12px;font-size:11px">Urgente</span><span style="flex:1"></span><button type="button" style="padding:4px 10px;border:1px solid var(--fx-border-default);border-radius:4px;background:var(--fx-surface-background);cursor:pointer">Abrir</button></div></fx-accordion-header>Conteúdo do segundo painel.</fx-accordion-panel></fx-accordion>
			<p class="small-note">*O conteúdo do <code>&lt;fx-accordion-header&gt;</code> é <b>projetado via slot</b> (não clonado): o nó continua no light DOM, então <b>classes Tailwind e CSS do documento estilizam o header</b> e listeners do framework (<code>@click</code> do Vue) funcionam. Clique em elementos interativos (button, a, input, …) <b>não abre/fecha o painel</b> — o toggle acontece apenas no restante do cabeçalho. Para excluir um elemento não-interativo do toggle, use <code>data-fx-no-toggle</code>.</p>
		</div>`,
	controls: [
		{
			kind: "toggle",
			attr: "multiple",
			label: "Múltiplo",
			on: false,
		},
	],
	attributes: [
		{
			name: "value",
			type: "string",
			default: "''",
			desc: "Valor(es) ativo(s) do accordion, separados por vírgula no modo multiple. Ex.: value=\"p1\" ou value=\"p1,p2\".",
		},
		{
			name: "multiple",
			type: "boolean",
			default: "false",
			desc: "Permite manter vários painéis abertos ao mesmo tempo.",
		},
	],
	events: [
		{
			name: "fx-accordion-change",
			type: "CustomEvent<{ value: string[] }>",
			desc: "Emitido quando o conjunto de painéis abertos muda. Vue: `@fx-accordion-change` · React: `onfx-accordion-change`.",
		},
		{
			name: "fx-accordion-panel-toggle",
			type: "CustomEvent<{ panel: HTMLElement }>",
			desc: "Emitido pelo <fx-accordion-panel> ao clicar no cabeçalho. Vue: `@fx-accordion-panel-toggle` · React: `onfx-accordion-panel-toggle`.",
		},
	],
};
