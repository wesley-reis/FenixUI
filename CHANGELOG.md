# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) ·
Versionamento [SemVer](https://semver.org/lang/pt-BR/).
Histórico anterior à 1.2.0: [releases do GitHub](https://github.com/wesley-reis/FenixUI/releases).

## [Não lançado]

### Corrigido

- **Busca/filtro ignoram acentos e caixa em todos os componentes de pesquisa**:
  digitar `sao` encontra **São Paulo** e `acao` encontra **Ação** — e o contrário
  também vale. A comparação passou a usar um helper compartilhado
  (`src/core/search.ts`: **NFD** + remoção de diacríticos + caixa baixa), aplicado
  ao `fx-select` e `fx-multiselect` (`searchable`), `fx-autocomplete`, `fx-table`
  (filtros por coluna **e** busca global da toolbar), `fx-orderlist` e
  `fx-picklist`. O texto original continua intacto na exibição e um filtro só com
  espaços volta a valer como "sem filtro".

### Adicionado

- **Documentação · construtor de tema: preset exportado com TODAS as configurações**:
  o arquivo `.fenix-preset.json` baixado (página Temas e aba Preset do drawer) e o
  JSON exibido agora trazem **todos** os grupos de tokens (`color`, `surface`,
  `text`, `border`, `font`, `space`, `radius`, `size`, `shadow`, `motion`,
  `effect`, `table`, `z`) como modelo completo, já com os valores escolhidos no
  customizador. O preview ao vivo e o preset registrado no seletor continuam
  **parciais** (acompanham claro/escuro); os anéis de validação
  (`effect.error-ring`/`success-ring`) ficam de fora por serem derivados de
  `effect.focus-ring`.
- **`fx-table` — ações declarativas nas células (`data-action` → `fx-table-action`)**:
  o HTML personalizado do `<fx-cell>` é texto cru re-criado no shadow root, então
  listeners do framework (`@click` do Vue) não se aplicam a ele. Agora qualquer
  elemento com `data-action="nome"` dentro da célula dispara o evento namespaced
  `fx-table-action` (`detail: { action, row, index }`) — Vue `@fx-table-action`,
  React 19 `onfx-table-action` (tipado via `FxEventDetailMap`). Clique em ação
  **não** emite `fx-table-row-click`; o row-click passa a ser delegado no host
  (sem rebinding por render, o caminho rápido fica ainda mais leve).
- **`fx-table` — CSS do documento (Tailwind) atinge o HTML das células**: o HTML
  avaliado de cada célula com template (`<fx-cell>`, `<template>`, `template="#id"`)
  é escrito num nó de **light DOM** (`span[data-fx-cell-out]`) e projetado no
  `<td>` via `<slot>` — o mesmo mecanismo do `<fx-toolbar>`. Classes Tailwind e
  folhas do app agora estilizam o conteúdo das células; o fallback do slot mantém
  o mesmo HTML (comportamento visual idêntico).
- **`fx-accordion-header` — projeção via slot (Tailwind + listeners do framework)**:
  o painel deixa de copiar o `innerHTML` do header para o shadow root e passa a
  projetá-lo com `slot="custom-header"` (`display: contents`). O conteúdo continua
  no light DOM: classes Tailwind do app estilizam o cabeçalho e `@click` do Vue
  funciona. Clique em elemento interativo do header (button, a, input, … ou
  `data-fx-no-toggle`) **não** abre/fecha o painel; o restante do cabeçalho
  continua togglando. Header inserido dinamicamente depois da conexão é capturado.

### Adicionado

- **`fx-multiselect` — "Selecionar todos / Desmarcar todos" (`show-select-all`)**:
  novo **checkbox** no cabeçalho do popover com rótulo dinâmico (marcado = tudo
  selecionado → "Desmarcar todos"; **indeterminado** quando parcial), opt-in
  pelo atributo `show-select-all`. Com a pesquisa ativa, marcar aplica-se aos
  resultados filtrados; desmarcar limpa a seleção inteira. Emite
  `change`/`valuesChange` normalmente. O texto "Limpar tudo" foi **removido** do
  popover — a limpeza fica no × do campo (`clearable`), evitando dois controles
  para a mesma ação.
- **`fx-multiselect` — limite de chips no trigger (`max-chips`)**: com muitas
  seleções o trigger **para de crescer** — exibe até `max-chips` chips (padrão
  **4**) e um chip **+N** com o restante (clicar nele abre o painel, onde o
  total segue no cabeçalho). `max-chips="0"` restaura o comportamento antigo
  (ilimitado). Também exposto no playground e nos exemplos da doc.

### Removido (BREAKING)

- **`fx-table` — templates soltos no documento (`template="#id"` e `toolbar="#id"`)**:
  referenciar um `<template>`/elemento declarado FORA da tabela por id era frágil e
  espalhava o markup da tabela pelo código. Todo template de célula agora vive
  DENTRO da tabela — `<fx-cell>` (recomendado) ou `<template>` legado dentro da
  coluna — e a toolbar em `<fx-toolbar>` (projeção via slot, listeners do
  framework preservados). Os atributos `template` (em `<fx-column>`) e `toolbar`
  (em `<fx-table>`) são ignorados: coluna sem template interno cai no valor puro
  do campo; `toolbar="#…"` não renderiza toolbar.

### Corrigido

- **`fx-accordion-header` ausente nas tipagens Vue/IntelliSense**: a tag não
  aparecia no autocomplete/validação de templates (Volar) porque faltava em
  `GlobalComponents` e `IntrinsicElementAttributes` (`src/core/vue.ts`) e no
  `HTMLElementTagNameMap` (`src/core/jsx.ts`). O teste-guarda de cobertura de
  tipagens agora inclui a subtag (`extraTags`) para impedir regressão.
- **Doc do `fx-table` corrigida**: a nota que dizia que `esc()` impede o uso de
  `class` e que `template="#id"` habilitava Tailwind estava incorreta — o que
  isolava o CSS era o clone no shadow root (resolvido pela projeção via slot).

### Melhorado

- **Performance/UX do carregamento dos ícones**: o download da fonte agora é
  **antecipado** (a lib injeta `<link rel="preload">` e usa a Font Loading API
  assim que um ícone é usado) e o glifo fica **escondido até a fonte carregar**
  — sem o "flash" do nome do ícone como texto. O `font-display` do `@font-face`
  passou a ser configurável via `setFenixIconsFontDisplay()` (default `swap`).
- **URL da fonte determinística no build ESM**: `vite.config.ts` agora emite a
  fonte como `fenix-icons.woff2` (sem hash), junto de `dist/icons/…`. Isso elimina
  o duplo hash (`fenix-icons-<hash>-<hash>.woff2`) aplicado pelo bundler do
  consumidor, reduz o pacote (sai a cópia intermediária em `dist/assets/`) e
  viabiliza preload estático.
- **Classes de ícone sob demanda**: novo `loadFenixIconClasses(names)` injeta
  apenas as regras `.fx-icon-<nome>::before` usadas, em vez das ~4.300 do
  `@wrrdev/fenix-ui/icons`. Também exportados `buildFenixIconsClassCss()` e
  `preloadFenixIconsFont()`.

### Corrigido

- **Ícones no bundle CDN/UMD (`fenix-ui.umd.min.js`)**: o `@font-face` saía com
  `url('./fenix-icons.woff2')` — caminho relativo que um `<style>` inline resolve
  contra a PÁGINA, não contra o script. Em qualquer página fora da raiz (ex.:
  `/app/home.jsp`) a fonte dava **404** e os ícones apareciam como **texto**
  (`home`, `search`). A URL agora é absolutizada contra a URL do script que
  carregou o bundle (`document.currentScript`, com fallback para a base do
  documento). Vale para `<fx-icon>`, para a classe `fx-icon fx-icon-<nome>` e
  para o atributo `icon` de todos os componentes.
- **Global `FenixUI` ausente no bundle CDN/UMD**: o entry `src/cdn.ts` não tinha
  exports, então o Rollup não gerava global nenhum e `FenixUI.theme('dark')`
  (snippet do README/doc) falhava com `ReferenceError` — só `FenixToast` era
  exposto, por atribuição explícita em `toast.ts`. O bundle passa a expor
  `FenixUI.theme`/`setTokens`/`configure`/`resetTheme`,
  `FenixUI.applyPreset`/`defineCustomPreset`/`listPresets` e
  `FenixUI.setFenixIconsFontUrl` (subset de ícones).
- **`fx-drawer` — header sem título e conteúdo passando por cima dele**: o
  header (com o ✕) só era renderizado quando havia `title`, então um drawer sem
  título ficava sem nenhum jeito de fechar pelo mouse. O header passa a ser
  renderizado sempre (o `<span class="title">` só recebe texto se houver
  título). O `z-index: 1` do header virou o token `--fx-drawer-header-z`
  (**20**): o Shadow DOM não cria stacking context, então o `.loading-overlay`
  do `fx-table` (`z-index: 10`) pintava por cima do header sticky.
- **`fx-toast` atrás do modal com overlay desfocado**: a região dos toasts era
  criada com `z-index: 1100` fixo no inline style — exatamente o valor de
  `--fx-z-modal`, então o overlay do drawer/dialog (que entra depois no DOM)
  cobria a notificação. A região passa a usar o token `--fx-z-toast` (**1200**)
  por uma regra `[data-fx-toast-region]`, continuando reativa ao tema.
- **`fx-button` variante `outline` "acinzentado"**: o fundo era `transparent`,
  deixando a superfície cinza do card/página aparecer através do botão. Agora o
  `outline` tem fundo sólido claro (`--fx-button-outline-bg`, padrão
  `--fx-surface-background`) com hover em `color-mix` de 10% da cor primária.
- **`fx-pagination` / `fx-table` — botões de página e seletor de itens**:
  - o botão de **número** podia ser comprimido pelo flex, "comendo" o último
    dígito (ex.: `11640` → `1164`). Agora os números **crescem** com o valor
    (`white-space: nowrap` + `flex: 0 0 auto`) sobre um **piso enxuto**
    (`--fx-pagination-btn-min`, padrão `calc(var(--fx-size-sm) - 8px)`), e as
    **setas** (primeira/anterior/próxima/última) seguem quadradas.
  - o **`<fx-select>` "por página"** do `fx-pagination` herdava o `min-width`
    padrão de **180px** (só o `::part(trigger)` era apertado, o que não encolhe
    o host) e deixava o rodapé desproporcional. Agora o limite é aplicado **no
    host** (`--fx-select-min-width`/`-sm: 56px`), como no rodapé do `fx-table`.

### Alterado

- **Supply chain (Socket) — dependências de runtime zeradas**: `postcss` era
  declarado em `dependencies`, mas **não é usado** em nenhum ponto (nenhum
  `import`/`require`, sem `postcss.config.*`, e o `dist` não emite CSS). Foi
  movido para `devDependencies` → o pacote publicado passa a ter **0 dependências
  de runtime** (o consumidor deixa de baixar um pacote inútil).
- **`prepack` → `sync-readme`**: o hook de ciclo de vida `prepack` (que só
  sincronizava a versão do README) virou o script normal `sync-readme`, chamado
  pelo `build`, pelo `publish` e pelo `ci.yml`. **Sem impacto para quem
  instala/usa** — `prepack` nunca rodou no `npm install` do consumidor.
- **`SECURITY.md` agora é uma política de divulgação de vulnerabilidades**
  (como reportar, versões suportadas, prazos). O **runbook interno de CI/CD**
  (Trusted Publishing, branch protection, environments) saiu do repositório
  público e passou a viver em um repositório **privado** de runbooks.

### Adicionado

- **SEO / descoberta**: `index.html` passa a trazer `description`, `keywords`,
  `author`, `robots`, `theme-color`, `canonical`, **Open Graph**, **Twitter
  Card** e **JSON-LD** (`SoftwareApplication`); `public/` ganhou `robots.txt`,
  `sitemap.xml` e imagem social; `package.json` com keywords em inglês/técnicas
  e `author`; README com abertura rica em palavras-chave.

- **`fx-datepicker` `picker`** (`"date"` | `"time"` | `"datetime"`, padrão
  `date`): escolhe o que o popover exibe — só o calendário, só a hora (valor
  `HH:mm:ss`) ou data + hora (valor `YYYY-MM-DDTHH:mm:ss`). O atributo legado
  `show-time` continua aceito como alias de `picker="datetime"`. O bloco de hora
  foi redesenhado: controle segmentado com rótulos **Hora/Min/Seg**, números
  tabulares, anel de foco no grupo e ação **Agora**. O **placeholder** agora
  acompanha o contexto: usa o `format` quando definido ou, por padrão,
  `dd/mm/aaaa` · `hh:mm:ss` (hora) · `dd/mm/aaaa hh:mm:ss` (data + hora).
- **`fx-tooltip` com acessores tipados** (`content`/`position`): segue o padrão
  dos demais componentes, habilitando autocomplete/validação no TS imperativo
  (a tipagem de JSX/Vue já existia).

- **`exemplos/cdn-icons.html`**: página de smoke test do CDN com painel de
  diagnóstico (URL do `@font-face`, status HTTP da fonte, `document.fonts`,
  globais do UMD) e todos os usos documentados de ícone — `<fx-icon>`, classe
  `fx-icon fx-icon-<nome>`, ligadura, `fx-button`/`fx-input` com
  `icon`/`icon-pos`/`slot="icon"` e demais componentes.
- **`absolutizeFontUrl()`** exportada por `@wrrdev/fenix-ui/icons` — helper que
  absolutiza caminhos relativos de fonte (usado pelo bundle CDN e disponível
  para reuso).
- **Harnesses de smoke test**:
  - `npm run test:cdn` (`scripts/cdn-smoke.mjs`, jsdom + servidor local) — carrega
    o UMD numa página em subpasta e valida que o `@font-face` resolve para a
    pasta do bundle e que o global `FenixUI` existe. Aceita outra URL/path de
    bundle como argumento.
  - `npm run test:consumer` (build Vite de um consumidor real, em
    `exemplos/consumer-smoke/`) — cobre o caminho "instalado via bundler", que
    não pode regredir: precisa copiar/reescrever o `.woff2` no bundle final.
- **`fx-drawer` — atributo `dismissible`** (padrão `true`):
  `dismissible="false"` remove o ✕ do header e bloqueia o fechamento por clique
  no overlay e por `ESC` — o drawer passa a fechar apenas por código
  (`open = false`).
- **Tokens novos**: `z.overlay` (`--fx-z-overlay`, padrão **1090** — camada do
  overlay desfocado dos drawers, abaixo dos painéis modais),
  `--fx-drawer-header-z` (padrão **20**, camada do header sticky do `fx-drawer`)
  e `--fx-button-outline-bg` (padrão `var(--fx-surface-background)`, fundo da
  variante `outline` do `fx-button`). Todos aparecem em *Tokens de tema*,
  *Variáveis de componente* e nos docs de `fx-drawer`/`fx-button`/`fx-toast`.

## [2.2.0] — 2026-12-08

### Alterado (BREAKING)

- **`<fx-tooltip>` (componente) passa a renderizar a bolha na camada do `<body>`**
  — a mesma usada pela diretiva (`#fx-tooltip-layer`). O posicionamento deixou de
  ser `absolute` dentro do Shadow DOM e virou `fixed` na camada, calculado a partir
  do `getBoundingClientRect()` do host. Para quem consome:
  - **`::part(bubble)` não se aplica mais** (a bolha está fora da shadow tree).
    Estilize por variáveis: `--fx-tooltip-bg`, `--fx-tooltip-color`,
    `--fx-tooltip-font-size`, `--fx-tooltip-padding-x`, `--fx-tooltip-padding-y`,
    `--fx-tooltip-radius`, `--fx-tooltip-shadow` e `--fx-tooltip-max-width` —
    declaradas no próprio `<fx-tooltip>`, elas são copiadas para a bolha;
  - o `:host` deixou de ser `position: relative` (não é mais necessário);
  - o atributo interno `data-fixed` não existe mais (era o modo de escape antigo).
- **Flip automático da dica**: quando não há espaço do lado pedido, ela troca para
  o lado oposto em vez de ficar por cima do próprio alvo depois do clamp.

### Corrigido

- **`fx-tooltip` recortado por ancestral com `overflow` — agora nos DOIS caminhos
  (componente e diretiva)**: a bolha vive numa camada única no `<body>`, então card
  com `overflow: hidden` (inclusive o `rounded-xl overflow-hidden` de balões de
  chat) e container com scroll não cortam mais a dica.
- **Dica "descolada" do alvo dentro de ancestral com containing block**:
  `transform`, `filter`, `backdrop-filter`, `contain`, `content-visibility`,
  `container-type` e `will-change` fazem um ancestral virar containing block de
  `position: fixed`. Com a camada no `<body>` — e subindo para o `<html>` quando o
  próprio `<body>` cria containing block — as coordenadas de viewport valem sempre.
- **Diretiva `fx-tooltip` movia o elemento-alvo (ex.: ícone)**: `init()` injetava
  `position: relative` no próprio elemento e a bolha era filha dele — o que mudava
  o layout/posição do ícone. A diretiva não toca mais no estilo do alvo.
- **`destroyFxTooltipDirective()`** passou a limpar de verdade: remove o layer, o
  `<style>` compartilhado e os listeners de `scroll`/`resize`, e não instancia o
  manager quando a diretiva nunca foi inicializada (importante no HMR do Vue).
- **`fx-table` — cabeçalho e linha de filtros desalinhados com as colunas**: o
  `<th>` era omitido para colunas sem `header` e a linha de filtros só gerava
  célula para as colunas `filterable` — com colunas mistas, o título (e o input
  de filtro) aparecia sob a coluna errada. Agora as duas linhas são **1:1** com
  as colunas (célula vazia quando não há título/filtro), o que também mantém o
  `<colgroup>` alinhado com o corpo.
- **`fx-select` e `fx-datepicker` ignoravam `style`/classe que diminuíssem a
  largura**: o tamanho vinha de um `min-width` (200px/180px no select; 150–360px
  hardcoded no datepicker, por size/mode/picker), então `style="width: 90px"` ou
  `w-24` eram simplesmente vencidos pelo piso. Agora o "tamanho confortável" é o
  **próprio `width` padrão** (via var) e o `min-width` é opt-in
  (`--fx-select-min-width`, `--fx-datepicker-min-width`, padrão **0**) — largura
  explícita vence para cima **e** para baixo. No select o default deixou de ser
  `max-content`: rótulos longos passam a ser cortados com `…` e quem quiser o
  comportamento antigo usa `--fx-select-width: max-content`.
- **`fx-calendar` não acompanhava a largura do container**: o grid era
  `repeat(7, 34px)` fixo, então `class="w-full"`/`style` não mudavam nada. As
  colunas agora são `minmax(var(--fx-calendar-cell, 34px), 1fr)` (meses/anos com
  `--fx-calendar-cell-lg`) e o host ganhou `--fx-calendar-width` + `full`.

### Adicionado

- **Token `z.tooltip` (`--fx-z-tooltip`, padrão 1300)** — camada das dicas, acima
  do modal (1100) e do toast (1200). Suba com
  `setTokens({ z: { tooltip: '2000' } })` se o app empilhar toasts mais alto.
- **Variáveis `--fx-tooltip-*`** para estilo da bolha (ver acima) e
  **`aria-describedby`** ligado ao alvo enquanto a dica está visível (o valor
  anterior do atributo é restaurado ao esconder).
- **`src/core/floating.ts`**: camada, CSS e cálculo de posição compartilhados entre
  componente e diretiva — uma única fonte para os dois caminhos.
- **`hasFixedContainingBlockAncestor()`** em `src/core/dom.ts` (detecção de
  containing block para `fixed`), com teste próprio.
- **Documentação · página Migração atualizada para a 2.2.0**: três seções novas —
  tooltip (`::part(bubble)` → `--fx-tooltip-*`), largura dos campos (o piso virou
  valor padrão, com o que fazer no `fx-select`) e `fx-table` (largura por coluna,
  aditiva) — mais as linhas correspondentes em *Depreciações* e a seção "Largura
  dos campos de formulário" do README, que agora lista `datepicker`/`calendar` e
  os tokens novos.
- **Largura dos campos por CSS/classe (contrato único)**: a largura padrão de
  `fx-input`, `fx-textarea`, `fx-autocomplete`, `fx-multiselect`, `fx-select`,
  `fx-datepicker` e `fx-calendar` vive no `:host` como
  `width: var(--fx-<comp>-width, …)` e o controle interno acompanha com
  `width: 100%`. Como regras do documento vencem `:host`, `style="width: 84px"`
  e `class="w-20"` funcionam em qualquer direção — o caso do input que só recebe
  um número de 1 a 10. Nenhum campo usa mais `min-width` numérico como piso.
- **`full` em `fx-calendar` e `fx-toggle-button-group`**: o host estica até o
  pai; no toggle as opções dividem o espaço (`flex: 1`).
- **Tokens públicos de tamanho nos controles** (o atributo `size` virou apenas
  preset, a variável no elemento vence): `--fx-switch-track-w/-h`,
  `--fx-switch-thumb` e `--fx-switch-pad` (o curso do thumb é calculado pelas
  medidas), `--fx-knob-size`, `--fx-rating-star`, `--fx-slider-track-h` e
  `--fx-slider-thumb`.
- **`fx-table` — largura das colunas em três caminhos**: novo `<colgroup>` 1:1
  com as colunas, alimentado por `width`/`min-width` na `<fx-column>`
  (`width="240"` vira `240px`; aceita `30%`, `12rem`, `max-content`…; `min-width`
  vai inline em `th`/`td` porque `<col>` não honra a propriedade). Cada coluna
  passa a publicar parts por campo — `::part(col-nome)`, `::part(header-nome)` e
  `::part(cell-nome)` — então o CSS/Tailwind do app consegue mirar uma coluna
  específica, inclusive a largura, **sem** atributo. Para as larguras serem
  determinísticas, o novo atributo `fixed-layout` (ou o token
  `--fx-table-layout: fixed`) liga `table-layout: fixed`; no padrão `auto` o
  navegador continua dimensionando pelo conteúdo.

## [2.0.0] — 2026-11-10

### Alterado (BREAKING)

- **Eventos: nomes nunca mais competem entre componentes.** Eventos de Web
  Component são `CustomEvent` `composed`/`bubbles` e sobem a árvore até qualquer
  ancestral. Como vários componentes usavam nomes genéricos (`change`, `select`,
  `open`, `complete`…), um evento disparado num filho era capturado pelo listener
  de um componente pai — o caso clássico do `<fx-input>` (digitação → `change`)
  dentro de um `<fx-tabs>` (troca de aba → `change`): o handler da aba recebia o
  texto digitado no input. Agora:
  - **eventos de valor** (`input`, `change`, `valueChange`, `checkedChange`,
    `valuesChange`, `autofill`) existem **só** nos componentes form-associated e
    seguem alimentando o two-way binding (`v-model`, `[(value)]`, `onInput`);
  - **todos os demais** são namespaced em `fx-<componente>-<ação>`
    (ex.: `fx-tabs-change`, `fx-dialog-open`), então a mesma string **nunca** é
    emitida por dois componentes.
  Fonte única dos nomes: `src/core/events.ts` (`FX_EVENT` / `FX_COMPONENT_EVENTS`),
  protegido pelo teste-guarda `src/core/events.test.ts`.

  | Componente | Antes | Agora |
  |---|---|---|
  | fx-tabs | `change` | `fx-tabs-change` |
  | fx-accordion | `change` | `fx-accordion-change` |
  | fx-accordion-panel | `fx-accordion-toggle` | `fx-accordion-panel-toggle` |
  | fx-alert | `dismiss` | `fx-alert-dismiss` |
  | fx-breadcrumb | `select` | `fx-breadcrumb-select` |
  | fx-calendar | `change` | `fx-calendar-change` |
  | fx-carousel | `change` | `fx-carousel-change` |
  | fx-chip | `remove`, `chip-click` | `fx-chip-remove`, `fx-chip-click` |
  | fx-confirmpopup | `accept`, `reject` | `fx-confirmpopup-accept`, `fx-confirmpopup-reject` |
  | fx-dialog | `open`, `close` | `fx-dialog-open`, `fx-dialog-close` |
  | fx-drawer | `open`, `close` | `fx-drawer-open`, `fx-drawer-close` |
  | fx-dropdown | `select` | `fx-dropdown-select` |
  | fx-menu | `select` | `fx-menu-select` |
  | fx-orderlist | `reorder`, `selection-change` | `fx-orderlist-reorder`, `fx-orderlist-selection-change` |
  | fx-pagination | `page-change` | `fx-pagination-page-change` |
  | fx-password-strength | `change` | `fx-password-strength-change` |
  | fx-picklist | `move-to-source`, `move-to-target`, `selection-change-source`, `selection-change-target` | `fx-picklist-move-to-source`, `fx-picklist-move-to-target`, `fx-picklist-selection-change-source`, `fx-picklist-selection-change-target` |
  | fx-popover | `show`, `hide` | `fx-popover-show`, `fx-popover-hide` |
  | fx-progress | `complete` | `fx-progress-complete` |
  | fx-stepper | `change`, `complete` | `fx-stepper-change`, `fx-stepper-complete` |
  | fx-table | `sort-change`, `filter-change`, `page-change`, `row-click` | `fx-table-sort-change`, `fx-table-filter-change`, `fx-table-page-change`, `fx-table-row-click` |
  | fx-tree | `select` | `fx-tree-select` |
  | fx-autocomplete | `select` | `fx-autocomplete-select` |
  | fx-datepicker | `invalid` | `fx-datepicker-invalid` |
  | fx-editor | `ready`, `focus`, `blur`, `editor-error` | `fx-editor-ready`, `fx-editor-focus`, `fx-editor-blur`, `fx-editor-error` |
  | fx-fileupload | `select`, `remove`, `complete` | `fx-fileupload-select`, `fx-fileupload-remove`, `fx-fileupload-complete` |

  Sintaxe por stack (ex.: `fx-tabs-change`): Vue `@fx-tabs-change` · React 19
  `onfx-tabs-change` · Angular/Svelte/HTML `addEventListener('fx-tabs-change', …)`.

### Adicionado

- **Handlers de evento tipados por framework** (`src/core/jsx.ts`): `FxEventHandlers<Tag>`
  + `FxEventDetailMap` adicionam a cada `Fx*Props` as props de handler nas duas
  convenções — Vue `onFxTabsChange` e React 19 `onfx-tabs-change` — com `e.detail`
  tipado. Vale para `@wrrdev/fenix-ui/jsx`, `/vue` e `/react`.
- **`fx-drawer`** passa a emitir `fx-drawer-open` (simetria com `fx-dialog`).
- Páginas **Tipagens** e **Migração** e as tabelas de **Eventos** de cada componente
  agora mostram a sintaxe do handler por framework.

### Corrigido

- O handler de um componente pai não é mais disparado por eventos de componentes
  filhos (ex.: digitar num `<fx-input>` dentro de um `<fx-tabs>` não aciona mais o
  listener de troca de aba).

### Notas de migração

- Troque o nome do evento nas escutas conforme a tabela acima. **Não há alias**:
  manter o nome antigo reintroduziria exatamente a colisão.
- Os eventos de **valor** (`input`, `change`, `valueChange`, `checkedChange`,
  `valuesChange`, `autofill`) **não mudam** — `v-model`, `[(value)]` e `onInput`
  seguem idênticos.


## [1.6.0] — 2026-11-05

### Adicionado

- **Padrão forma × cor (atributo `severity`)**: `variant` passa a significar
  **forma** (nunca cor) e `severity` **cor** (nunca forma) em todos os
  componentes com cor. Combinam livremente — ex.: `<fx-button variant="outline"
  severity="danger">`. Vale para `fx-button`, `fx-badge`, `fx-chip`, `fx-alert`
  e `fx-progress`; `fx-toast` aceita `severity` como alias (mapa `danger`↔`error`)
  e `fx-avatar` ganha `mode` (o antigo `variant` vira alias legado).
- **Tipos novos**: `FxSeverity` (união canônica de cores), `FxButtonSeverity` e
  `FxAvatarMode`, exportados pela entrada principal e por `/jsx`, `/vue` e `/react`.
- **Página "Migração" na documentação** (`#/migration`): tabela do que mudou por
  componente, antes/depois, depreciações e a versão.
- **Download/self-host da fonte de ícones documentado**: nova seção *"Baixar a
  fonte (self-host, CDN ou offline)"* em `#/icons`, com as URLs diretas do
  `fenix-icons.woff2` (jsDelivr/unpkg), os caminhos em `dist/`/`node_modules` e o
  `setFenixIconsFontUrl()` — para apps offline/intranet ou com CSP que bloqueia o
  CDN. Também citado na doc de `fx-icon`, na página de CDN e no README.

### Alterado

- **`fx-button` — `outline` e `ghost` aceitam qualquer cor**: a cor deixou de ser
  fixa (primária) e passa a vir de `--_btn-color` (`severity`). `variant` agora é
  a forma: `solid` (padrão) · `outline` · `ghost`.

### Corrigido

- **`fx-button` com `loading` + ícone**: o ícone padrão e o spinner apareciam
  juntos. Agora o ícone é ocultado durante o `loading` e o spinner aparece **no
  lugar do ícone** (respeitando `icon-pos`); sem ícone, o spinner cai no default
  (após o rótulo). Ao término, o ícone volta. O spinner ganhou `role="status"` e
  `aria-label="Carregando"`.

### Depreciado (mantido por compatibilidade)

- Valores de **cor** em `variant` (`primary`…`info`) no `fx-button`, `fx-badge`,
  `fx-chip`, `fx-alert` e `fx-progress` — equivalem a forma sólida + `severity=<cor>`.
- `<fx-avatar variant>` (modo image/text/icon) — use `mode`.

### Notas de migração

- Nada quebra: os usos antigos continuam funcionando como *alias*. Recomenda-se
  passar a cor por `severity` e a forma por `variant`. Guia completo em `#/migration`.

## [1.5.0] — 2026-10-23

### Adicionado

- **`type` do `fx-input` documentado e tipado como `'text' | 'number' | 'password'`**:
  qualquer outro valor (`email`, `tel`, `url`, `search`, `date`, `time`,
  `datetime-local`, `month`, `week`, `color`, `file`, `checkbox`, …) normaliza
  para `text` — para esses casos use o `<input>` nativo. Código, `FxInputType`,
  docs e playground agora contam a mesma história.
- **Seção “Two-way binding por framework”** na doc do `fx-input` e no README:
  a sintaxe que **funciona** em cada stack (Vue `v-model`, React `value` +
  `onInput`, Angular `[value]` + `(valueChange)`, Svelte `value` + `on:input`,
  HTML `addEventListener`) e o motivo de as demais falharem em silêncio.

### Alterado

- **Autofill do navegador passa a ser BLOQUEADO por padrão em `fx-input`,
  `fx-textarea` e `fx-autocomplete`**: valor colocado no campo **sem edição do
  usuário** (autofill, gerenciador de senha, script) é **desfeito** — o campo
  volta ao valor do host e nada é propagado (nem `value`/`FormData`, nem
  `input`/`valueChange`/`change`). Antes o valor era adotado e só os eventos de
  valor eram suprimidos, o que deixava o campo visualmente preenchido com
  credenciais salvas. O autofill só é **aceito** quando o host declara intenção:
  token semântico em `autocomplete` (`username`, `current-password`,
  `new-password`, `one-time-code`, `email`, `street-address`, … — ver
  `isSemanticAutocompleteToken` em `src/core/user-edit.ts`) ou o atributo
  `emit-autofill`.
- **`emit-autofill`** passa a significar “aceita o valor externo e propaga os
  eventos de valor como edição” (antes: “restaura o comportamento anterior”).
  Útil para testes/automação (`el.value = x; dispatchEvent(new Event('input'))`)
  e para quem depende do v-model atualizado pelo navegador.
- **`type` do `fx-input` limitado a `text`, `number` e `password`**: os demais
  tipos caem em `text` (ver Notas de migração).
- **Snippets da documentação**: o Vue agora gera `v-model`, o Angular
  `[value]` + `(valueChange)="x = $event.detail.value"`, o React `value` +
  `onInput` e o Svelte `value` + `on:input`.

### Corrigido

- **Campo preenchido com credenciais salvas** (`fx-input`/`fx-textarea`/
  `fx-autocomplete`): o preenchimento externo não fica mais no campo — era o
  sintoma que sobrava depois da v1.4.0, já que `autocomplete="off"` não impede o
  Chrome de preencher `type="password"` e o gerenciador de senha segue a
  heurística “primeiro campo de texto = usuário”.
- **Login sem valor no v-model depois do autofill**: com o token semântico
  (`username`/`current-password`) o autofill declarado emite `input`/
  `valueChange`, então o `v-model` do Vue acompanha o preenchimento — não é mais
  preciso capturar `@input` **e** `@autofill` para sincronizar a variável.
- **Documentação do two-way binding do Angular**: o repositório afirmava em
  ~25 lugares que `[(value)]`/`[(checked)]` funcionam em Web Components.
  **Não funcionam** — o açúcar vira `x = $event` e o `$event` é o `CustomEvent`,
  não o `detail`. JSDoc, docs e README passaram a mostrar
  `[value]` + `(valueChange)="x = $event.detail.value"` (e `[checked]` +
  `(checkedChange)` em checkbox/switch/radio).
- **Documentação do Svelte**: registrado que `bind:value` **não compila** em
  custom element (o compilador restringe o binding a
  `input`/`textarea`/`select`) — use `value` + `on:input` com `e.detail.value`.
- **`fx-autocomplete`**: valor externo é desfeito (antes era adotado) e a lista
  não abre.

### Notas de migração

- `<fx-input type="password">` continua **suportado** (é o único type além de
  `text`/`number`). Os demais types passam a renderizar `text` — se você
  dependia de `email`/`tel`/`date`/… no `fx-input`, use o `<input>` nativo.
- Quem dependia do valor autofillado **sem** declarar token semântico: declare o
  token (`autocomplete="username"`, `"current-password"`, `"email"`…) ou use
  `emit-autofill`.
- Testes/automação que simulavam digitação com
  `el.value = 'x'; dispatchEvent(new Event('input'))` precisam disparar
  `beforeinput` antes (ou usar `emit-autofill`).

## [1.4.0] — 2026-10-22

### Adicionado

- **Evento `autofill`** (`composed`, `detail: { value }`) em `fx-input`,
  `fx-textarea` e `fx-autocomplete`: valor colocado no campo **sem** edição do
  usuário (autofill do navegador, gerenciador de senha, script) agora tem
  evento próprio, sem acionar `input`/`valueChange`/`change`.
- **`emit-autofill`** (atributo booleano, por campo): restaura o comportamento
  anterior — eventos de valor também quando o valor vem do autofill.

### Corrigido

- **`fx-input`, `fx-textarea` e `fx-autocomplete`: `input` disparado por
  autofill/restauração do navegador** — o v-model do Vue (e o `[(value)]` do
  Angular) recebia valores que o usuário não digitou (ex.: o username do login
  salvo). Os eventos de valor agora só saem em edição real do usuário (prova
  positiva de `beforeinput`), de forma igual em todos os navegadores; o valor
  autofillado continua sincronizado em `value`/`FormData` e levanta a label do
  `fx-floatlabel`. Regra e limitações em `src/core/user-edit.ts` e na seção
  “Autofill do navegador × v-model” do README.
- `fx-input`/`fx-textarea`: o `change` sintetizado pelo autofill é absorvido
  junto do `input` (o `change` do blur após digitação continua saindo).
- **Callbacks diferidos disparando após o teardown do ambiente** (erro que
  derrubava a esteira com todos os testes verdes): o flush agendado pelo
  `MutationObserver` da diretiva `fx-tooltip` rodava depois de o jsdom ser
  desmontado e explodia com `ReferenceError: HTMLElement is not defined` —
  reportado como "Unhandled Errors" e exit code 1. Os callbacks diferidos de
  `fx-tooltip`, `fx-carousel`, `fx-editor`, `fx-toast`, `fx-dialog` e
  `fx-drawer` agora checam `isDomAvailable()` (`src/core/dom.ts`) antes de
  tocar o DOM, e o flush do tooltip é cancelado no `destroy()`. Cobertura nova:
  `src/components/teardown-safety.test.ts` (globais do DOM zerados + timers
  pendentes drenados — falha determinística, sem depender de timing).

> **Complementa a v1.3.0** (que passou a repassar `autocomplete`/`name`/`id` ao
> campo interno, com `off` como default): mesmo declarando os tokens semânticos
> no login (`username`, `current-password`) — quando o autofill é desejado — o
> valor injetado pelo navegador não aciona mais o v-model sem aviso; o app
> decide o que fazer pelo evento `autofill`.

## [1.3.0] — 2026-10-22

### Adicionado

- **`fx-input` · atributo `autocomplete`** (default `'off'`): o valor é repassado ao
  `<input>` interno — que é o campo que o navegador enxerga, já que o controle real vive no
  Shadow DOM. `name` e `id` do host também descem para o campo interno (ajudam a
  classificação do navegador). Com isso é possível desligar o autofill em buscas/filtros e
  declarar os tokens semânticos (`username`, `current-password`, `new-password`,
  `one-time-code`, `email`, `street-address`, …) no login e no cadastro.
- **`fx-textarea` · atributo `autocomplete`** (default `'off'`), com o mesmo repasse de
  `name`/`id` ao `<textarea>` interno.
- **Tipagem**: `autocomplete?: string` em `FxInputProps` e `FxTextareaProps` (Volar/TSX).
- **Documentação**: seção *“Autofill e gerenciadores de senha”* em `fx-input` (tabela de
  tokens, caso do login e exemplo) e nota em `fx-textarea`, `fx-floatlabel`, `fx-select`,
  `fx-multiselect`, `fx-autocomplete`, `fx-table`, `fx-datepicker`, `fx-orderlist`,
  `fx-picklist` e `fx-editor`. Novo controle *Autocomplete (autofill)* no playground do
  `fx-input`.

### Alterado

- **Campos internos de busca/filtro passam a sair com `autocomplete="off"`**: `fx-select` e
  `fx-multiselect` (`searchable`), linha de filtros do `fx-table`, `fx-datepicker`
  (exibição e hora), `fx-orderlist`, `fx-picklist` e diálogos do `fx-editor`. **Mudança de
  comportamento intencional** — evita que o gerenciador de senhas preencha campos comuns com
  o usuário salvo (heurística “primeiro campo de texto = usuário”).
- **`fx-input`/`fx-textarea`**: o campo interno passa a ter `autocomplete="off"` por padrão.
  Quem depende de autofill declara o token semântico no host (o atributo declarado vence).
  Observação: o Chrome ignora `off` em `type="password"` — use `current-password` (login) ou
  `new-password` (cadastro/troca).

### Corrigido

- Campos comuns (busca de tabela, filtros, diálogos) deixam de ser preenchidos pelo
  gerenciador de senhas quando o app tem um formulário de login na mesma sessão.

## [1.2.0] — 2026-10-21

### Adicionado

- **Tokens de tema**: novo grupo `table` — `table.text`, `table.header-text` e
  `table.header-weight`. Configurável por preset, JSON (`fenix-preset/v1`) ou
  `FenixUI.setTokens()`; os valores padrão usam `var(--fx-*)`, então claro/escuro
  continuam automáticos.
- **Documentação · Tokens de tema** (`#/tokens`): referência completa de todos os
  tokens (`--fx-*`) com valor claro/escuro, descrição, exemplo de `setTokens()`
  por grupo, valores ativos no tema atual e JSON de preset completo.
- **Documentação · Variáveis de componente** (`#/component-vars`): índice gerado
  a partir das `cssVars` de cada componente.
- **Customizador de tema (drawer)**: campos de texto (principal/secundário/
  desabilitado), tipografia (tamanho/peso) e tabela (corpo/cabeçalho/peso), com
  preview de tabela; esses tokens passam a sair no JSON baixado.
- **Menu “Exemplos”** na documentação: “Formulários” deixou de ficar em “Guia”.
- Busca do header passa a encontrar as páginas do guia/exemplos.

### Alterado

- **`fx-floatlabel`**: o destaque da label agora segue `:host([focus])` (foco ou
  dropdown aberto) em vez de `[active]` (valor **ou** foco). Com valor e sem foco
  a label volta à cor neutra, acompanhando a borda do campo. **Mudança visual
  intencional.**
- **`fx-table`**: texto do corpo/cabeçalho documentado por tokens
  (`--fx-table-*`); peso do corpo deixa de herdar o `font-weight` do body da
  página nos exemplos da documentação.
- **Temas** (`#/theming`): seção “Como alterar” com preset × `setTokens()` × CSS,
  precedência/merge e tabela de métodos com coluna “Exemplo”.

### Corrigido

- `fx-floatlabel`: label ficava primária com valor e sem foco (assimetria em
  relação à borda do campo).
- `fx-floatlabel` `variant="in"`: os estados `error`/`success` perdiam a cor para
  a regra `[variant="in"][active]` (especificidade).
- `fx-floatlabel`: dropdown aberto sem foco perdia o destaque; `open` agora entra
  no estado `focus`.
- `fx-floatlabel`: o `focusout` usava `setTimeout(60)` fixo; agora é um timer de
  0 ms cancelável no `focusin` e no `disconnectedCallback()`.
- `fx-table`: células do corpo podiam parecer mais claras que o cabeçalho por
  herdarem o peso de fonte da página (ver tokens acima).
