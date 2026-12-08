# FenixUI

**FenixUI** é um **design system** e **biblioteca de componentes UI** para a web,
feita com **Web Components nativos** (Custom Elements + **Shadow DOM**) e
**Design Tokens**. É **agnóstico de framework** — funciona em **Vue, React,
Angular, Svelte**, HTML puro, Java/JSP, PHP e .NET — e tem **tree-shaking por
componente**. Escrito em **TypeScript**, com temas claro/escuro e **0 dependências
de runtime**.

- 🧩 **Web Components** nativos (`<fx-button>`, `<fx-table>`, `<fx-datepicker>`…) — sem runtime de framework
- 🎨 **Design Tokens** (`--fx-*`) + temas **light** / **dark** personalizáveis (presets)
- 🌳 **Tree-shaking** por componente — importe só o que usar
- 🔤 **TypeScript** de primeira classe (props, uniões e tipos para JSX/Vue/React)
- ♿ **Acessibilidade** (ARIA, foco, teclado) desde a primeira versão
- 🪶 **Zero dependências de runtime** e sem scripts de instalação

Design System Web **nativo** — independente de framework.

## Instalação

```bash
npm i @wrrdev/fenix-ui
```

O pacote expõe **subpaths** por componente — importe apenas o que usa e o bundler aplica tree-shaking automático:

```ts
import '@wrrdev/fenix-ui/button';            // registra <fx-button>
import { FenixUI } from '@wrrdev/fenix-ui';  // API de tema/tokens (índice)

FenixUI.theme('dark');
```

> 📦 npm: [`@wrrdev/fenix-ui`](https://www.npmjs.com/package/@wrrdev/fenix-ui) — **v2.2.0**, acesso público.
> Subpaths disponíveis: `./theme`, `./tokens`, `./jsx`, `./vue`, `./react`, `./button`, `./badge`, `./spinner`, `./select`, `./input`, `./switch`, `./textarea`, `./editor`, `./checkbox`, `./radio`, `./calendar`, `./datepicker`, `./multiselect`, `./table`, `./floatlabel`, `./dialog`, `./toast`, `./tooltip`, `./tabs`, `./progress`, `./skeleton`, `./alert`, `./drawer`, `./dropdown`, `./icon`, `./icons`, `./pagination`, `./autocomplete`, `./knob`, `./orderlist`, `./picklist`, `./auto-import` e o curinga `./components/*`.


## Consumo

### npm + bundler (recomendado — tree-shaking automático)

```ts
import '@wrrdev/fenix-ui/button';
import '@wrrdev/fenix-ui/badge';

const el = document.createElement('fx-button');
el.setAttribute('variant', 'primary');
el.textContent = 'Salvar';
document.body.append(el);
```

### CDN / HTML puro / JSP / .NET

Carregue o bundle **UMD** único: ele registra todos os componentes — **e a biblioteca de
ícones** — e expõe os globals `FenixUI` (tema, tokens, presets e ícones) e `FenixToast`
(toasts imperativos).

```html
<!-- jsDelivr (recomendado) — link direto para uso -->
<script src="https://cdn.jsdelivr.net/npm/@wrrdev/fenix-ui@latest/dist/fenix-ui.umd.min.js"></script>

<!-- alternativa: unpkg -->
<!-- <script src="https://unpkg.com/@wrrdev/fenix-ui@latest/dist/fenix-ui.umd.min.js"></script> -->

<!-- ou a última versão publicada -->
<script src="https://cdn.jsdelivr.net/npm/@wrrdev/fenix-ui/dist/fenix-ui.umd.min.js"></script>

<script>
  // tema claro/escuro em runtime (reflete em todos os componentes, incl. Shadow DOM)
  FenixUI.theme('dark');

  // toasts imperativo via global
  FenixToast.success('Salvo!', 'Registro atualizado.');
</script>

<!-- pronto: estas tags já funcionam -->
<fx-button variant="danger" size="sm">Excluir</fx-button>
<fx-badge variant="success">Aprovado</fx-badge>
<fx-toast></fx-toast>

<!-- ícones: a fonte (fenix-icons.woff2) é copiada ao lado do UMD e o @font-face
     é resolvido contra a URL do script — funciona de qualquer página/caminho -->
<i class="fx-icon fx-icon-home"></i>
<fx-icon name="settings" size="lg"></fx-icon>
<fx-button icon="search">Buscar</fx-button>
<fx-input icon="mail" placeholder="E-mail"></fx-input>

<!-- subset (opcional): derruba a fonte de ~5 MB para dezenas de KB.
     Use um caminho absoluto do SEU servidor (começando com / ou https://) -->
<script>
  FenixUI.setFenixIconsFontUrl('/fonts/fenix-icons-subset.woff2');
</script>

<!--
  🔗 Links diretos para CDN (versão 2.2.0):
  • https://cdn.jsdelivr.net/npm/@wrrdev/fenix-ui@latest/dist/fenix-ui.umd.min.js
  • https://unpkg.com/@wrrdev/fenix-ui@latest/dist/fenix-ui.umd.min.js
-->
```

> **Validar no seu projeto:** `exemplos/cdn-icons.html` é uma página de smoke test do CDN
> (abra direto no navegador ou sirva por HTTP). Ela traz um painel de diagnóstico — URL do
> `@font-face` injetado, URL que o navegador realmente usa, status HTTP da fonte,
> `document.fonts` e os globals do UMD — e todos os usos documentados de ícone. Com
> `?bundle=../dist/fenix-ui.umd.min.js` ela testa um build local.

### Auto Import (plugin Vite/Rollup)

Cansado de importar componente por componente? O plugin `FenixAutoImport` percorre seus arquivos
(`.ts`, `.js`, `.tsx`, `.jsx`, `.vue`, `.html`, `.svelte`) em busca de tags `fx-*` conhecidas e injeta
o `import` do subpath de cada componente **automaticamente** — mantendo o tree-shaking: só entra no
bundle o que é usado, e ele não duplica imports já existentes.
- **Vue / Svelte (SFC):** o import entra **dentro do `<script>`** — com CRLF (Windows) e mesmo em
  arquivos que só têm `<template>` (o plugin cria o bloco `<script>`).
- **Vue:** nos arquivos `.vue` o plugin injeta também `import '@wrrdev/fenix-ui/vue'`, a augmentação
  que habilita autocomplete/validação dos atributos `fx-*` no Volar/vue-tsc — sem passo manual no
  `main.ts` (desligue com `FenixAutoImport({ vueTypes: false })`).
- **Ícones:** `<fx-icon name="home" />` injeta `@wrrdev/fenix-ui/icon` (componente com `name` tipado
  e `@font-face` leve); a classe `class="fx-icon fx-icon-home"` injeta `@wrrdev/fenix-ui/icons` (CSS
  completo, com as ~4.300 classes por glifo).

### Instale

```bash
npm i @wrrdev/fenix-ui
npm i -D vite   # ou rollup/webpack
```

### Configure no build

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { FenixAutoImport } from '@wrrdev/fenix-ui/auto-import';

export default defineConfig({
  plugins: [FenixAutoImport()],
});
```

> Opcional: `FenixAutoImport({ packageName: '@minha-empresa/ui' })` reescreve todos os subpaths
> para apontar a outro escopo (útil em monorepos/forks). O padrão é `@wrrdev/fenix-ui`.

### Use sem importar

```html
<!-- Vue / React / Svelte / HTML -->
<fx-button variant="primary">Salvar</fx-button>
<fx-select clearable>
  <option value="sp">São Paulo</option>
</fx-select>

<!-- O plugin injeta estes imports por você: -->
<!-- import '@wrrdev/fenix-ui/button'; -->
<!-- import '@wrrdev/fenix-ui/select'; -->
```

### Componentes suportados

| Tag | Subpath injetado |
|-----|------------------|
| `fx-button` | `@wrrdev/fenix-ui/button` |
| `fx-badge` | `@wrrdev/fenix-ui/badge` |
| `fx-spinner` | `@wrrdev/fenix-ui/spinner` |
| `fx-select` | `@wrrdev/fenix-ui/select` |
| `fx-multiselect` | `@wrrdev/fenix-ui/multiselect` |
| `fx-input` | `@wrrdev/fenix-ui/input` |
| `fx-switch` | `@wrrdev/fenix-ui/switch` |
| `fx-calendar` | `@wrrdev/fenix-ui/calendar` |
| `fx-datepicker` | `@wrrdev/fenix-ui/datepicker` |
| `fx-checkbox` | `@wrrdev/fenix-ui/checkbox` |
| `fx-radio` | `@wrrdev/fenix-ui/radio` |
| `fx-table` | `@wrrdev/fenix-ui/table` |
| `fx-floatlabel` | `@wrrdev/fenix-ui/floatlabel` |
| `fx-textarea` | `@wrrdev/fenix-ui/textarea` |
| `fx-editor` | `@wrrdev/fenix-ui/editor` |
| `fx-dialog` | `@wrrdev/fenix-ui/dialog` |
| `fx-drawer` | `@wrrdev/fenix-ui/drawer` |
| `fx-toast` | `@wrrdev/fenix-ui/toast` |
| `fx-tooltip` | `@wrrdev/fenix-ui/tooltip` |
| `fx-tabs` | `@wrrdev/fenix-ui/tabs` |
| `fx-tab-panel` | `@wrrdev/fenix-ui/tabs` |
| `fx-progress` | `@wrrdev/fenix-ui/progress` |
| `fx-skeleton` | `@wrrdev/fenix-ui/skeleton` |
| `fx-alert` | `@wrrdev/fenix-ui/alert` |
| `fx-dropdown` | `@wrrdev/fenix-ui/dropdown` |
| `fx-dropdown-item` | `@wrrdev/fenix-ui/dropdown` |
| `fx-pagination` | `@wrrdev/fenix-ui/pagination` |
| `fx-autocomplete` | `@wrrdev/fenix-ui/autocomplete` |
| `fx-icon` | `@wrrdev/fenix-ui/icon` |
| `fx-icon` / `fx-icon-*` (classe) | `@wrrdev/fenix-ui/icons` |
| `fx-knob` | `@wrrdev/fenix-ui/knob` |
| `fx-accordion` / `fx-accordion-panel` | `@wrrdev/fenix-ui/accordion` |

### Compatibilidade com frameworks

| Framework | Suporte |
|-----------|---------|
| Vue 3 / Nuxt | ✅ via Vite/Rollup (inclusive SFC) |
| React / Next | ✅ via Vite/Rollup/Webpack (transform genérico) |
| HTML puro / JSP / .NET / PHP | ✅ use o bundle CDN (`fenix-ui.umd.min.js`) que registra tudo |

## Temas em runtime (sem recompilar)

```ts
FenixUI.theme('dark');                                  // claro | escuro
FenixUI.setTokens({ color: { primary: '#0d9488' } });   // override parcial profundo
FenixUI.resetTheme();
```

Os tokens viram CSS Custom Properties (`--fx-color-primary`, `--fx-radius-md`, …) no `:root`,
atravessando o Shadow DOM. Todo componente reage automaticamente.

### Configuração completa (`FenixUI.configure`)

Alternativa a chamar `theme()`/`setTokens()` separadamente — define tema e tokens numa chamada só:

```ts
import { FenixUI } from '@wrrdev/fenix-ui';

FenixUI.configure({
  theme: 'light',                 // 'light' | 'dark'
  tokens: {
    color: {
      primary: '#0d9488',         // sobrescreve apenas o primary (merge profundo)
    },
    effect: {
      ripple: '1',                // '0' desativa o ripple do fx-button
      'focus-ring': 'none',       // campos sem anel de foco/sobra
      // error-ring/success-ring acompanham o focus-ring automaticamente:
      // desligado, a validação error/success mostra só a borda (sem brilho).
    },
    table: {
      text: '#0f172a',            // corpo do fx-table (padrão: acompanha text.default)
      'header-weight': '600',     // cabeçalho mais leve que o bold do navegador
    },
    z: {
      toast: '2000',              // camada das notificações (padrão: 1200)
      // overlay: '1090',         // overlay desfocado dos drawers (padrão: 1090)
      // modal: '1100',           // painéis de drawer/dialog (padrão: 1100)
    },
  },
});
```

Grupos de tokens disponíveis: `color`, `surface`, `text`, `border`, `font`, `space`,
`radius`, `size`, `shadow`, `motion`, `effect`, `table` e `z` (veja `@wrrdev/fenix-ui/tokens`).

> 📖 Referência completa de cada token (valores claro/escuro, o que cada um controla e
> exemplo de uso): [**Tokens de tema**](https://wesley-reis.github.io/FenixUI/#/tokens).
> Ajustes finos por componente (`--fx-input-width`, `--fx-table-text-weight`, …):
> [**Variáveis de componente**](https://wesley-reis.github.io/FenixUI/#/component-vars).

### Presets prontos (temas padrão)

O FenixUI já vem com temas prontos — **não é preciso definir nada**. Basta aplicar:

```ts
import { applyPreset } from '@wrrdev/fenix-ui';

applyPreset('seiya');          // aplica o preset Seiya em modo claro
applyPreset('shiryu', 'dark'); // preset + modo escuro
```

Presets disponíveis: `ikki` (padrão), `seiya`, `shiryu`, `hyoga`, `shun`, `aiolia`.

```ts
import { listPresets } from '@wrrdev/fenix-ui';

listPresets(); // [{ name, label, tokens }, ...] — inclui os presets customizados
```

**Criando seu próprio preset** (fica registrado junto aos padrões):

```ts
import { defineCustomPreset, applyPreset } from '@wrrdev/fenix-ui';

defineCustomPreset('minha-marca', 'Minha Marca', {
  color: { primary: '#7c3aed', secondary: '#a78bfa' },
  radius: { md: '14px' },
});

applyPreset('minha-marca'); // ✅ disponível como qualquer preset nativo
```

**Sobrescrevendo apenas uma config de um preset** (merge profundo — o restante herda):

```ts
import { applyPreset, FenixUI } from '@wrrdev/fenix-ui';

applyPreset('shiryu', 'dark');                          // aplica o tema base
FenixUI.setTokens({ color: { primary: '#0ea5e9' } });   // sobrescreve só o primary
```

> Presets sobrescrevem **apenas** os tokens informados — o restante herda do tema base (claro/escuro).

### Tipagem / autocomplete no TypeScript

A partir da v1.x, importar a lib (ou o subpath `@wrrdev/fenix-ui/jsx`) habilita no TypeScript:

- **autocomplete + validação de atributos** de `fx-*` em TSX/JSX (React, Preact, Vue JSX);
- tipos nomeados por componente (`FxButtonProps`, `FxInputProps`, …) e uniões (`FxSize`, `FxButtonVariant`, …);
- tipagem imperativa de `document.createElement('fx-button')` via `HTMLElementTagNameMap`.

```tsx
import '@wrrdev/fenix-ui'; // registra componentes + habilita as tipagens JSX

<fx-button variant="primary" size="lg" loading>Salvar</fx-button>
```

Se o autocomplete ainda não aparecer, garanta que o `tsconfig` do seu projeto tem
`"moduleResolution": "bundler"` (ou `"node16"`/`"nodenext"`) para resolver os `exports` do pacote.

#### React

- **`"jsx": "react-jsx"` (padrão no Create React App, Vite e Next):** importe o subpath `./react`
  **uma única vez** no `main.tsx` — o namespace `React.JSX` não herda a augmentação global de `JSX`:

```tsx
import '@wrrdev/fenix-ui/react'; // tipa fx-* em React.JSX (react-jsx)

<fx-button variant="primary" size="lg" loading>Salvar</fx-button>
```

- **`"jsx": "react"` clássico / Preact / Vue JSX:** basta `import '@wrrdev/fenix-ui/jsx'`
  (ou importar a lib inteira), que faz a augmentação do namespace global `JSX`.

> Requer `@types/react` instalado no projeto para resolver a augmentação do módulo `react`.

#### Angular

Importe os subpaths dos componentes usados (ou use o plugin Auto Import) e adicione
`CUSTOM_ELEMENTS_SCHEMA` ao componente — templates Angular não são typecheckados como TSX,
mas o código TypeScript imperativo é tipado via `HTMLElementTagNameMap`:

```ts
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import '@wrrdev/fenix-ui/stepper';
import '@wrrdev/fenix-ui/button';

@Component({
  selector: 'app-demo',
  template: `
    <fx-stepper active="0" show-numbers>
      <div slot="step-0" step-title="Dados">Conteúdo do passo.</div>
    </fx-stepper>
  `,
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // permite tags fx-* no template
})
export class DemoComponent {}
```

#### TypeScript puro / HTML / JSF

Importar a lib (ou qualquer subpath) habilita a tipagem imperativa — `document.createElement('fx-*')`,
classes, propriedades e eventos ficam conhecidos do compilador:

```ts
import '@wrrdev/fenix-ui/button';

const btn = document.createElement('fx-button'); // tipado via HTMLElementTagNameMap
btn.setAttribute('variant', 'primary');
```

Veja a página **Tipagens** da documentação para o guia completo por framework.

#### Vue 3 / Nuxt

No Vue, o autocomplete dos atributos `fx-*` nos templates é habilitado por um módulo próprio.
Importe o subpath `./vue` **uma única vez** no `main.ts`:

```ts
import '@wrrdev/fenix-ui/vue'; // habilita autocomplete de fx-* nos templates SFC
```

> Com o plugin `FenixAutoImport` este import é injetado automaticamente em cada arquivo `.vue`
> (com os tipos) — o passo manual no `main.ts` continua valendo para projetos sem o plugin.

**Configuração essencial do Vue 3** — diga ao compilador que `fx-*` são Web Components:

```ts
import { createApp } from 'vue';
import App from './App.vue';
import '@wrrdev/fenix-ui';           // registra todos os componentes
import '@wrrdev/fenix-ui/vue';       // tipos + autocomplete
import { defineFxTooltipDirective } from '@wrrdev/fenix-ui/tooltip';
defineFxTooltipDirective();         // diretiva fx-tooltip="texto"

const app = createApp(App);
app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('fx-');
app.mount('#app');
```

Requisitos:

- `vue` ≥ 3.5 (usa `IntrinsicElementAttributes`);
- Volar / vue-tsc (já incluído no `@vue/language-tools` usado pelo VS Code + Volar);
- no `tsconfig`, `"moduleResolution": "bundler"`.

#### Reduzindo o peso da fonte de ícones (opcional)

A fonte embarca **todos** os ~4.300 glifos, o que dá ~5 MB. O download é
**antecipado** — ao usar qualquer ícone a lib já injeta `<link rel="preload">`
e usa a Font Loading API, e mantém o glifo **escondido até a fonte carregar**
(sem o flash do nome como texto). O `font-display` (default `swap`) é
configurável via `setFenixIconsFontDisplay()`. Se o seu app usa apenas algumas
dezenas de ícones, gere um *subset* e aponte a biblioteca para ele:

```ts
import { setFenixIconsFontUrl } from '@wrrdev/fenix-ui/icons';

setFenixIconsFontUrl('/fonts/fenix-icons-subset.woff2');
```

Isso derruba a fonte para algumas dezenas de KB. **A tipagem não muda**:
`FenixIconName` continua sugerindo todos os nomes no editor — garanta apenas
que o subset contenha os glifos que o app usa. Chame a função antes do primeiro
`<fx-icon>` ser montado; use `setFenixIconsFontUrl('')` para voltar ao padrão.

Para quem usa os ícones por **classe** (`class="fx-icon fx-icon-…"`), as ~4.300
regras CSS por ícone também podem ser carregadas **sob demanda**, só as usadas:

```ts
import { loadFenixIconClasses } from '@wrrdev/fenix-ui/icons';
loadFenixIconClasses(['home', 'settings', 'delete']);
```

**Baixar a fonte (self-host / CDN / offline).** Por CDN a fonte já vem ao lado do
bundle; se você precisa hospedá-la no seu servidor (intranet/offline, ou CSP que
bloqueia o domínio do CDN em `font-src`), baixe o `fenix-icons.woff2` da **mesma
versão** do bundle e aponte para ele:

- jsDelivr: `https://cdn.jsdelivr.net/npm/@wrrdev/fenix-ui@<versão>/dist/fenix-icons.woff2`
- unpkg: `https://unpkg.com/@wrrdev/fenix-ui@<versão>/dist/fenix-icons.woff2`
- ou copie de `node_modules/@wrrdev/fenix-ui/dist/icons/fenix-icons.woff2`

```html
<script>
  FenixUI.setFenixIconsFontUrl('/assets/fonts/fenix-icons.woff2');
</script>
```

A fonte deriva do **Material Symbols Rounded** (Apache 2.0) e pode ser redistribuída.

Com isso o editor mostra as propriedades de cada componente (`variant`, `size`, `loading`, …)
nos templates. Para além do autocomplete, **validar** valores inválidos (ex.: `variant="foo"`),
ative o modo estrito do Volar no `tsconfig.json`:

```jsonc
{
  "vueCompilerOptions": {
    "strictTemplates": true
  }
}
```

> Sem `strictTemplates`, o Vue não reporta atributos desconhecidos de elementos nativos
> (comportamento padrão do Volar) — mas o autocomplete das propriedades continua funcionando.
>
> **Para Nuxt:** `isCustomElement` é opção de compilação — configure em `nuxt.config.ts`
> (`vue: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('fx-') } }`) e use um
> plugin `plugins/fenix-ui.client.ts` apenas para os imports (componentes, tema e tipos Volar).

## Componentes (fase 1)

| Elemento     | Atributos principais                          | Slots        |
|--------------|-----------------------------------------------|--------------|
| `fx-button`  | `variant` (forma: solid/outline/ghost), `severity` (cor: primary/secondary/success/warning/danger/info), `size`, `disabled`, `loading`, `type`, `full` | default, `icon` |
| `fx-badge`   | `severity` (cor: primary/success/warning/danger/info), `round` | default |
| `fx-input`   | `type` (text/number/password), `value`, `name`, `size`, `placeholder`, `disabled`, `readonly`, `min/max/step`, `autocomplete` (default `off`), `icon` | — |
| `fx-select`  | `value`, `size` (sm/md/lg), `disabled`, `placeholder` — filhos `<option>` nativos | `(padrão)` |
| `fx-switch`  | `checked`, `disabled`, `size` (sm/md/lg)      | `(padrão)`   |
| `fx-spinner` | `size` (sm/md/lg)                             | —            |

Todos os componentes com tamanho usam **`md` como padrão** (valores inválidos caem para `md`).
Escala alinhada ao mercado (Material/Ant): **sm ≈ 32px · md ≈ 40px (padrão) · lg ≈ 48px**.

> **Padrão da lib — forma × cor:** `variant` define a **forma** (nunca cor) e `severity` define a **cor** (nunca forma), em todos os componentes (button, badge, chip, alert, progress…). Combinam livremente: `<fx-button variant="outline" severity="danger">`. Por retrocompatibilidade, os valores de cor antigos em `variant` (ex.: `variant="danger"`) continuam funcionando como *alias* de sólido + cor. Veja o guia de [migração](https://wesley-reis.github.io/FenixUI/#/migration).

### Largura dos campos de formulário

Os campos (`fx-input`, `fx-textarea`, `fx-autocomplete`, `fx-select`, `fx-multiselect`,
`fx-datepicker`, `fx-calendar`) têm uma largura padrão no **host**, e ela **respeita CSS
externo**: qualquer largura definida no elemento — folha de estilo, classe do framework
(ex.: `w-full`/`w-32` do Tailwind) ou `style` inline — vence o default **para cima e para
baixo**, sem precisar do atributo `full`:

```html
<fx-input style="width: 320px"></fx-input>
<fx-input class="w-full"></fx-input>
<fx-input type="number" min="1" max="10" style="width: 84px"></fx-input>
```

O mínimo confortável é o **valor padrão** (não um `min-width`): por isso um `select` ou um
`datepicker` estreito funciona. O default global é trocável por tokens —
`--fx-input-width`, `--fx-textarea-width`, `--fx-autocomplete-width`,
`--fx-multiselect-width`, `--fx-select-width`, `--fx-datepicker-width` e
`--fx-calendar-width` (com sufixos `-sm`/`-lg`). Pisos opcionais:
`--fx-select-min-width` e `--fx-datepicker-min-width` (ambos **0** por padrão). O atributo
`full` continua como atalho para largura 100% (também em `fx-calendar` e
`fx-toggle-button-group`).

### Autofill / gerenciadores de senha

O controle nativo de todo componente de formulário vive no **Shadow DOM** — o navegador
enxerga o `<input>`/`<textarea>` interno, nunca o atributo escrito no host. Como o default
da spec é `autocomplete="on"`, sem tratamento o Chrome autopreenche campos comuns (busca de
tabela, filtros, diálogos) com o usuário/senha salvos e ainda oferece “Salvar senha?”.

A partir da v2.1.4 o autofill é tratado em duas camadas:

- **preventiva** — `fx-input` e `fx-textarea` **repassam** `autocomplete`, `name` e `id` ao campo
  interno, com default **`off`** (o atributo declarado no host vence). Os campos internos de
  busca/filtro (`fx-select`/`fx-multiselect` com `searchable`, linha de filtros do `fx-table`,
  `fx-datepicker`, `fx-orderlist`, `fx-picklist` e diálogos do `fx-editor`) também saem com
  `autocomplete="off"`, e o `fx-autocomplete` mantém `off` fixo;
- **garantia** — valor colocado no campo **sem edição do usuário** (autofill, gerenciador de
  senha, script) é **desfeito**: o campo volta ao valor do host e nada é propagado (nem
  `value`/`FormData`, nem `input`/`valueChange`/`change`). É o que resolve o caso em que o
  `off` não basta — o Chrome **ignora** `off` em `type="password"`.

O autofill só é **aceito** quando o host declara intenção: token semântico em `autocomplete`
ou o atributo `emit-autofill`. Nesse caminho o valor é adotado, sincroniza `value`/FormData,
emite `autofill` e **também** `input`/`valueChange` — ou seja, o `v-model` acompanha o
preenchimento (nada de handler extra para sincronizar).

```html
<!-- busca/filtro: fora do autofill — o preenchimento é desfeito -->
<fx-input autocomplete="off" placeholder="Buscar por usuário AD"></fx-input>

<!-- login: par semântico — o Chrome IGNORA `off` em type="password" -->
<fx-input id="usuario" name="usuario" autocomplete="username"></fx-input>
<fx-input type="password" name="senha" autocomplete="current-password"></fx-input>
```

> `name`, `id` e `autocomplete` ficam no **campo**, não no `fx-floatlabel` (que é só layout e
> espelha apenas atributos de apresentação: `full`, `icon`, `icon-pos`, `error`/`success`).
> Em `fx-table`, os inputs que você coloca dentro de `<fx-toolbar>` ficam no light DOM
> (projetados por `<slot>`) — marque `autocomplete="off"` neles.
>
> **Limites:** o desfazer é reativo — depende de o navegador disparar `input` ao preencher
> (Chrome/Edge/Firefox disparam). Escolher uma credencial no dropdown do gerenciador em um campo
> **bloqueado** não cola nada (esse fluxo não dispara `beforeinput`): declare o token semântico
> onde o autofill é desejado. Simulação programática
> (`el.value = 'x'; dispatchEvent(new Event('input'))`) também é desfeita — use `emit-autofill`
> quando precisar adotar o valor.

Eventos: o `click` do botão é nativo; já os eventos de componente são `CustomEvent`s
**composed** (atravessam o Shadow DOM). **Os nomes nunca competem entre componentes**:

- **eventos de valor** — `input`, `change`, `valueChange`, `checkedChange`,
  `valuesChange`, `autofill` — existem **apenas** nos componentes form-associated
  (`fx-input`, `fx-select`, `fx-checkbox`…) e são o que o `v-model` (Vue),
  `[(value)]` (Angular) e `onInput` (React) consomem;
- **todos os demais** são eventspaced no padrão **`fx-<componente>-<ação>`**
  (ex.: `fx-tabs-change`, `fx-dialog-open`, `fx-table-row-click`).

Como o nome carrega o componente, a mesma string nunca é emitida por dois
componentes — então um `<fx-input>` dentro de um `<fx-tabs>` **não** dispara mais
o handler de troca de aba (antes ambos emitiam `change` e o valor digitado
"vencia"):

```html
<fx-tabs id="abas"><!-- … --></fx-tabs>
<script>
  document.querySelector('#abas')
    .addEventListener('fx-tabs-change', (e) => console.log(e.detail.value));
</script>
```

Sintaxe por stack: Vue `@fx-tabs-change` · React 19 `onfx-tabs-change` ·
Angular/Svelte/HTML `addEventListener('fx-tabs-change', …)`. A lista completa e a
fonte única dos nomes ficam em `FX_EVENT`/`FX_COMPONENT_EVENTS`
(`src/core/events.ts`) e na página **Tipagens** da documentação.

### Autofill do navegador × two-way binding (input/change)

`fx-input`, `fx-textarea` e `fx-autocomplete` só emitem **`input`** (v-model do Vue),
**`change`** e **`valueChange`** em **edição do usuário** (teclado, IME, colar, recortar,
arrastar, undo/redo) **ou em autofill declarado** (token semântico de `autocomplete` /
`emit-autofill`). Valor externo sem intenção declarada é **desfeito** — o campo volta ao
valor do host, `value`/`FormData` não mudam e nenhum evento sai. Com o autofill declarado,
`value`/FormData são sincronizados, sai `autofill` **e** saem `input`/`valueChange`, então o
`v-model` do Vue acompanha sem handler extra:

```html
<!-- Vue: v-model já é o two-way binding (o compilador usa value + input) -->
<fx-input v-model="usuario" autocomplete="username"></fx-input>
```

```ts
// Sem framework: o FormData do <form> já tem o valor autofillado.
form.addEventListener('submit', (e) => { e.preventDefault(); console.log(new FormData(form)); });
```

**Por que assim:** a plataforma não tem um sinal interoperável de autofill — a spec
deixa cada navegador sintetizar os eventos que quiser ([whatwg/html#3016](https://github.com/whatwg/html/issues/3016))
e Chrome/Safari não disparam `beforeinput` no autofill ([WebKit 217692](https://bugs.webkit.org/show_bug.cgi?id=217692) /
[Chromium 40673974](https://issues.chromium.org/issues/40673974)), enquanto o Firefox
marca o autofill com `insertReplacementText` não cancelável. O FenixUI usa uma única
regra (prova positiva de edição: `beforeinput`) em todos os navegadores — ver
`src/core/user-edit.ts`.

> **`emit-autofill`**: atributo booleano que aceita o valor externo (autofill/script) e
> propaga `input`/`change`/`valueChange` como se fosse edição — útil para testes/automação
> e para quem depende do v-model atualizado pelo navegador.
>
> **Atenção em testes/automação:** simular digitação com
> `el.value = 'x'; el.dispatchEvent(new Event('input'))` **não** emite `input` e o valor é
> **desfeito** (esse é exatamente o caminho do autofill). Dispare `beforeinput` antes do
> `input`, use teclado real (`page.keyboard.type()`) ou o atributo `emit-autofill`.

### Two-way binding por framework (Web Components)

O evento `input` é o que o **Vue** usa no `v-model`; `valueChange` é o par do **Angular**.
A sintaxe que **funciona** muda por stack — as demais dão a impressão de funcionar e
quebram em silêncio:

| Stack | Forma correta | Observação |
|-------|---------------|------------|
| **Vue 3 / Nuxt** | `<fx-input v-model="valor" />` | Com `isCustomElement`, o `v-model` vira `:value` + `@input` e lê a propriedade `value` do host. Não escreva `:value` + `@input` na mão. |
| **React 18 / 19** | `<fx-input value={valor} onInput={(e) => setValor(e.currentTarget.value)} />` | React não tem açúcar de two-way (o estado é do componente). O evento `input` é genérico e chega em custom elements em qualquer versão; o React 18 **não** dispara `onChange` em custom element. |
| **Angular** | `<fx-input [value]="valor" (valueChange)="valor = $event.detail.value" />` | **`[(value)]` não funciona**: o açúcar vira `[value]` + `(valueChange)="valor = $event"` e o `$event` é o **CustomEvent**, não o `detail`. `ngModel` também não funciona em Web Components. |
| **Svelte 4 / 5** | `<fx-input value={valor} on:input={(e) => valor = e.detail.value} />` | **`bind:value` não compila** em custom element — o compilador do Svelte restringe o binding a `<input>`/`<textarea>`/`<select>`. |
| **HTML / JS puro** | `el.addEventListener('input', (e) => valor = e.detail.value)` | Sem framework não há binding; alternativa é o `FormData` do `<form>` (o componente é form-associated). |

Em `fx-checkbox`/`fx-switch`/`fx-radio` o two-way é por `checked` + `change`
(`:checked="estado"` + `@change` no Vue) — o `v-model` de elemento usa `value` + `input`,
não `checked`.

### Tokens de efeito (configuráveis por preset)

```ts
FenixUI.setTokens({
  effect: {
    ripple: '0',        // desativa o efeito ripple do fx-button
    'focus-ring': 'none', // campos sem anel de foco/sobra
    // 'error-ring' e 'success-ring' acompanham o focus-ring (desligado ⇒
    // validação error/success apenas com a borda, sem brilho) — ou defina
    // explicitamente um brilho próprio.
  },
});
```

Presets sobrescrevem **apenas** os tokens informados — o restante herda do tema base (claro/escuro).


> 📏 Convenções: elemento `fx-{component}` · token `--fx-{grupo}-{chave}` · tema `light | dark`
> Sem dependência de Tailwind/Vue/React; acessibilidade desde a primeira implementação.
