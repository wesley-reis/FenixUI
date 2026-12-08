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
			title: "Independência de layout (overflow e transform)",
			html: `<p>O componente <b>e</b> a diretiva renderizam a bolha numa <b>camada única no <code>&lt;body&gt;</code></b> (<code>#fx-tooltip-layer</code>) com <code>position: fixed</code>. Por isso a dica aparece inteira mesmo quando um ancestral tem <code>overflow: hidden</code> — card, balão de chat, container com scroll — e não "descola" do alvo quando um ancestral usa <code>transform</code>, <code>filter</code>, <code>backdrop-filter</code>, <code>contain</code>, <code>content-visibility</code> ou <code>container-type</code>.</p>
				<p>A dica <b>não altera</b> o elemento-alvo: não injeta <code>position</code> nem a bolha como filho, então ícones e botões ficam exatamente na posição original. A seta é reposicionada para apontar ao centro do alvo, a dica acompanha scroll/resize e troca de lado (<i>flip</i>) quando não há espaço.</p>
				<p><b>Acessibilidade:</b> enquanto a dica está visível, o alvo recebe <code>aria-describedby</code> apontando para a bolha (<code>role="tooltip"</code>); ao esconder, o valor anterior do atributo é restaurado.</p>
				<p><b>Estilo:</b> como a bolha vive fora do Shadow DOM, <code>::part(bubble)</code> não se aplica mais — use as variáveis <code>--fx-tooltip-*</code> (tabela acima). Declará-las no próprio <code>&lt;fx-tooltip&gt;</code> (ou no elemento que recebe a diretiva) funciona: elas são copiadas para a bolha.</p>`,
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
	slots: [
		{
			name: "padrão",
			desc: "Elemento que dispara a dica (hover/foco). Na diretiva, a dica é aplicada no próprio elemento que tem o atributo.",
		},
	],
	cssVars: [
		{
			name: "--fx-tooltip-max-width",
			default: "320px",
			desc: "Largura máxima da bolha. Pode ser declarada no <fx-tooltip> ou no elemento-alvo da diretiva.",
		},
		{
			name: "--fx-tooltip-bg",
			default: "var(--fx-text-default)",
			desc: "Fundo da bolha (e da seta).",
		},
		{
			name: "--fx-tooltip-color",
			default: "var(--fx-surface-background)",
			desc: "Cor do texto da dica.",
		},
		{
			name: "--fx-tooltip-font-size",
			default: "calc(var(--fx-font-size) - 2px)",
			desc: "Tamanho da fonte.",
		},
		{
			name: "--fx-tooltip-padding-x",
			default: "var(--fx-space-md)",
			desc: "Espaçamento horizontal interno.",
		},
		{
			name: "--fx-tooltip-padding-y",
			default: "var(--fx-space-xs)",
			desc: "Espaçamento vertical interno.",
		},
		{
			name: "--fx-tooltip-radius",
			default: "var(--fx-radius-sm)",
			desc: "Raio da borda da bolha.",
		},
		{
			name: "--fx-tooltip-shadow",
			default: "var(--fx-shadow-md)",
			desc: "Sombra da bolha.",
		},
		{
			name: "--fx-z-tooltip",
			default: "1300",
			desc: "Camada da dica (token global z.tooltip) — acima de modais (1100) e toasts (1200).",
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
