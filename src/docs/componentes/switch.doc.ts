/**
 * Documentação do componente <fx-switch>.
 *
 * Gerado a partir do split de src/docs/app.ts — edite aqui os metadados.
 */
import type { ComponentDoc } from '../types';
import { sizes } from '../shared';

export const switchDoc: ComponentDoc = {
	tag: "fx-switch",
	title: "Switch",
	group: "Formulário",
	lead: 'Interruptor ligado/desligado com role="switch". O texto do slot é o rótulo clicável e o anel de foco respeita o token effect.focus-ring.',
	imports: ["import '@wrrdev/fenix-ui/switch';"],
	demoHtml: (a) => `<fx-switch ${a}>Notificações</fx-switch>`,
	variantsHtml: () => `<fx-switch>Interruptor</fx-switch>`,
	controls: [
		{
			kind: "select",
			attr: "size",
			label: "Tamanho",
			options: sizes,
			value: "md",
		},
		{ kind: "toggle", attr: "checked", label: "Ligado" },
		{ kind: "toggle", attr: "disabled", label: "Desabilitado" },
	],
	attributes: [
		{
			name: "checked",
			type: "boolean",
			default: "false",
			desc: "Estado ligado; reflete para o atributo ao clicar.",
		},
		{
			name: "value",
			type: "string",
			default: "'on'",
			desc: "Valor enviado ao FormData quando ligado (default 'on', como o checkbox nativo).",
		},
		{
			name: "name",
			type: "string",
			default: "''",
			desc: "Nome do campo no FormData quando dentro de um <form>: ligado envia value (ou 'on'), desligado não envia nada.",
		},
		{
			name: "disabled",
			type: "boolean",
			default: "false",
			desc: "Desabilita o interruptor.",
		},
		{
			name: "size",
			type: `'sm' | 'md' | 'lg'`,
			default: `'md'`,
			desc: "Tamanho da trilha.",
		},
	],
	events: [
		{
			name: "change",
			type: `CustomEvent<{ checked: boolean }>`,
			desc: "Emitido ao alternar (composed).",
		},
	],
	slots: [{ name: "(padrão)", desc: "Rótulo exibido ao lado da trilha." }],
	cssVars: [
		{
			name: "--fx-switch-track-w / -h",
			type: "comprimento CSS",
			default: "40px / 22px",
			desc: "Largura e altura da trilha. O atributo <code>size</code> é só um preset (32×18 · 40×22 · 48×26); declarar a variável no elemento vence o preset.",
		},
		{
			name: "--fx-switch-thumb",
			type: "comprimento CSS",
			default: "16px",
			desc: "Diâmetro do cursor (thumb).",
		},
		{
			name: "--fx-switch-pad",
			type: "comprimento CSS",
			default: "3px",
			desc: "Folga entre o thumb e a borda da trilha. O curso do thumb é calculado como <code>track-w − thumb − 2×pad</code>, então qualquer medida customizada continua alinhada.",
		},
	],
};
