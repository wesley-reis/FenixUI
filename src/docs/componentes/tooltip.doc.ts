/**
 * Documentação do componente <fx-tooltip> e diretiva fx-tooltip.
 *
 * Gerado a partir do split de src/docs/app.ts — edite aqui os metadados.
 *
 * ## Uso como Componente (Wrapper)
 * O componente <fx-tooltip> envolve um elemento filho e exibe o tooltip ao passar o mouse.
 *
 * ## Uso como Diretiva (Atributo)
 * A diretiva permite aplicar tooltip em qualquer elemento HTML usando atributos:
 *   - fx-tooltip="texto" - Define o conteúdo do tooltip
 *   - fx-tooltip-position="top|bottom|left|right" - Define a posição
 *   - fx-tooltip-html - Se presente, trata o conteúdo como HTML
 *
 * Para usar a diretiva, importe e inicialize:
 *   import { defineFxTooltipDirective } from '@wrrdev/fenix-ui/tooltip';
 *   defineFxTooltipDirective();
 *
 * Depois use em qualquer elemento:
 *   <div fx-tooltip="Texto simples">Div com tooltip</div>
 *   <button fx-tooltip="Clique" fx-tooltip-position="bottom">Botão</button>
 */
import type { ComponentDoc } from '../types';

export const tooltipDoc: ComponentDoc = {
	tag: "fx-tooltip",
	title: "Tooltip",
	group: "Feedback",
	lead: "Dica contextual que aparece ao passar o mouse ou focar no elemento. Pode ser usada como componente wrapper ou como diretiva em qualquer elemento HTML.",
	imports: [
		"import '@wrrdev/fenix-ui/tooltip';",
		"// Para usar como diretiva (atributo fx-tooltip):",
		"import { defineFxTooltipDirective } from '@wrrdev/fenix-ui/tooltip';",
	],
	extraSections: [
		{
			title: "Tipagem (TypeScript)",
			html: `
				<p>Os atributos do componente têm <b>acessores tipados</b> — o mesmo padrão dos demais componentes FenixUI —, além das props de JSX/Vue. Assim há autocomplete e validação tanto na tag quanto no código imperativo:</p>
				<pre><code>const tip = document.createElement('fx-tooltip'); // FxTooltip
tip.content = 'Salvar';       // string
tip.position = 'bottom';      // 'top' | 'bottom' | 'left' | 'right'
document.body.appendChild(tip);</code></pre>
				<p>Na forma de componentes o conteúdo é o slot padrão: <code>&lt;fx-tooltip content="Salvar" position="bottom"&gt;…&lt;/fx-tooltip&gt;</code>. Na diretiva (<code>fx-tooltip="…"</code>) o conteúdo e a posição vêm dos atributos <code>fx-tooltip</code>, <code>fx-tooltip-position</code> e <code>fx-tooltip-html</code>.</p>
			`,
		},
		{
			title: "Independência de layout (overflow)",
			html: `<p>A dica é renderizada numa <b>camada própria no <code>&lt;body&gt;</code></b> com <code>position: fixed</code>, então aparece inteira mesmo quando um ancestral tem <code>overflow: hidden</code> (card, container com scroll). A seta é reposicionada para apontar ao centro do alvo e a dica acompanha scroll/resize.</p>
				<p>A diretiva <code>fx-tooltip</code> também <b>não altera</b> o elemento-alvo — não injeta <code>position</code> nem a bolha como filho —, mantendo ícones e botões exatamente na posição original.</p>`,
		},
	],
	initNote: "O componente <fx-tooltip> funciona automaticamente com o import. A diretiva (atributo fx-tooltip='texto') requer inicialização explícita: chame <code>defineFxTooltipDirective()</code> uma vez na aplicação para ativar o MutationObserver que observa elementos com o atributo fx-tooltip. O observer trabalha em lote (um passe por frame), então em listas dinâmicas um tooltip recém-inserido pode aparecer no frame seguinte. Para desligar a diretiva e liberar listeners, chame <code>destroyFxTooltipDirective()</code>.",
	demoHtml: (a) =>
		`<div style="display:flex;flex-direction:column;gap:24px">
			<!-- Componente wrapper dinâmico (controles interativos) -->
			<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:16px;background:var(--fx-surface-background);border-radius:var(--fx-radius-md)">
				<fx-tooltip ${a}><fx-button size="sm">Passe o mouse</fx-button></fx-tooltip>
			</div>
			<!-- Diretiva: uso em elementos HTML -->
			<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
				<div fx-tooltip="Tooltip em uma div" style="padding:12px 16px;background:var(--fx-surface-surface);border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm);cursor:default">Div com tooltip</div>
				<span fx-tooltip="Tooltip em um span" style="padding:8px 12px;background:var(--fx-color-primary);color:#fff;border-radius:var(--fx-radius-sm);cursor:default">Span com tooltip</span>
				<span fx-tooltip="<strong>Negrito</strong> e <em>itálico</em>" fx-tooltip-html style="padding:8px 12px;background:var(--fx-color-success);color:#fff;border-radius:var(--fx-radius-sm);cursor:default">HTML tooltip</span>
			</div>
		</div>`,
	variantsHtml: () =>
		`<div style="display:flex;gap:24px;flex-wrap:wrap;padding:20px 10px 40px">
			<!-- Componente wrapper -->
			<fx-tooltip content="Acima" position="top"><fx-badge>top</fx-badge></fx-tooltip>
			<fx-tooltip content="Abaixo" position="bottom"><fx-badge>bottom</fx-badge></fx-tooltip>
			<fx-tooltip content="Esquerda" position="left"><fx-badge>left</fx-badge></fx-tooltip>
			<fx-tooltip content="Direita" position="right"><fx-badge>right</fx-badge></fx-tooltip>
			<!-- Diretiva em elementos diversos -->
			<div fx-tooltip="Tooltip na div" fx-tooltip-position="top" style="padding:10px 14px;background:var(--fx-surface-surface);border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm)">Div (top)</div>
			<span fx-tooltip="Tooltip no span" fx-tooltip-position="bottom" style="padding:10px 14px;background:var(--fx-surface-surface);border:1px solid var(--fx-border-default);border-radius:var(--fx-radius-sm)">Span (bottom)</span>
		</div>`,
	controls: [
		{
			kind: "text",
			attr: "content",
			label: "Conteúdo",
			value: "Texto da dica",
		},
		{
			kind: "select",
			attr: "position",
			label: "Posição",
			options: ["top", "bottom", "left", "right"],
			value: "top",
		},
	],
	attributes: [
		{
			name: "content",
			type: "string",
			default: "''",
			desc: "Texto exibido.",
		},
		{
			name: "position",
			type: `'top' | 'bottom' | 'left' | 'right'`,
			default: "'top'",
			desc: "Posição relativa ao alvo.",
		},
	],
	directiveInfo: {
		name: "fx-tooltip",
		description: "Diretiva que permite aplicar tooltip em qualquer elemento HTML",
		attributes: [
			{
				name: "fx-tooltip",
				type: "string",
				required: true,
				description: "Conteúdo do tooltip (texto ou HTML)",
			},
			{
				name: "fx-tooltip-position",
				type: "'top' | 'bottom' | 'left' | 'right'",
				default: "'top'",
				description: "Posição do tooltip relativa ao elemento",
			},
			{
				name: "fx-tooltip-html",
				type: "boolean",
				default: "false",
				description: "Se presente, trata o conteúdo como HTML",
			},
		],
		examples: [
			'<div fx-tooltip="Texto simples">Div com tooltip</div>',
			'<button fx-tooltip="Clique aqui" fx-tooltip-position="bottom">Botão</button>',
			'<span fx-tooltip="<strong>HTML</strong> personalizado" fx-tooltip-html>Texto</span>',
		],
	},
};
