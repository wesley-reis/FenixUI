/** Helpers e listas compartilhados pelos arquivos *.doc.ts da documentação. */

export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Formas (dimensão `variant`) — o `variant` nunca carrega cor. */
export const buttonVariants = ['solid', 'outline', 'ghost'];
/**
 * Cores semânticas (dimensão `severity`) — padrão da lib.
 * Cor é sempre `severity`; forma é sempre `variant`.
 */
export const buttonSeverities = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];
/** Alias genérico de cores semânticas para os demais componentes. */
export const severities = [...buttonSeverities];
/** Cores do badge (dimensão `severity`). Sem cor => neutro. */
export const badgeVariants = ['primary', 'success', 'warning', 'danger', 'info'];
export const sizes = ['sm', 'md', 'lg'];

/**
 * Seção de API "Autofill e gerenciadores de senha".
 *
 * Usada pelos componentes cujo controle NATIVO vive no Shadow DOM: o
 * `autocomplete` declarado no host (light DOM) não chega sozinho ao campo
 * interno, e o default da spec é `on` — o navegador passa a autopreencher
 * campos comuns (busca, filtro, diálogo) com o usuário/senha salvos.
 *
 * `detail` é o texto específico do componente; a segunda linha traz a regra
 * geral e o link para a seção completa em `fx-input`.
 */
export function autofillSection(detail: string): { title: string; html: string } {
  return {
    title: 'Autofill e gerenciadores de senha',
    html:
      `<p>${detail}</p>` +
      '<p>Regra geral: o controle nativo vive no <b>Shadow DOM</b>, então <code>autocomplete</code> precisa ser repassado ao campo interno — sem isso o navegador aplica o default <code>on</code> e autopreenche o campo com credenciais salvas (heurística “primeiro campo de texto = usuário”), além de oferecer <b>“Salvar senha?”</b>. Valor colocado no campo <b>sem edição do usuário</b> (autofill/gerenciador de senha/script) é <b>desfeito</b>: o campo volta ao valor do host e nada é propagado. A tabela de tokens, a regra de bloqueio e o passo a passo do login estão em <a href="#/fx-input">fx-input</a>.</p>',
  };
}

/**
 * Seção de API "Busca sem acento".
 *
 * Os campos de pesquisa/filtro da lib normalizam o texto em `core/search.ts`
 * (NFD + remoção de diacríticos + caixa baixa): "sao" encontra "São Paulo" e
 * "acao" encontra "Ação", nos dois sentidos.
 *
 * `detail` é o texto específico do componente; a segunda linha traz a regra
 * geral da comparação.
 */
export function accentInsensitiveSearchSection(detail: string): { title: string; html: string } {
  return {
    title: 'Busca sem acento',
    html:
      `<p>${detail}</p>` +
      '<p>A comparação usa <code>normalizeSearch</code> (<b>NFD</b> + remoção de diacríticos + caixa baixa): digitar <code>sao</code> encontra <b>São Paulo</b> e <code>goiania</code> encontra <b>Goiânia</b> — e o contrário também vale. O texto original continua intacto na exibição; só a comparação é normalizada.</p>',
  };
}

/** Formata HTML em múltiplas linhas com indentação para facilitar a leitura. */
export const VOID_TAGS = /^(input|br|hr|img|meta|link)\b/i;
export function formatHtml(src: string): string {
  const tokens = src
    .trim()
    .replace(/>\s+</g, '><')
    .match(/<[^>]+>|[^<]+/g);
  if (!tokens) return src;
  const lines: string[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    const pad = '  '.repeat(depth);
    if (tk.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push('  '.repeat(depth) + tk);
      continue;
    }
    if (!tk.startsWith('<')) {
      const text = tk.trim();
      if (text) lines.push(pad + text);
      continue;
    }
    // tag de abertura
    const name = (tk.match(/^<([a-zA-Z-]+)/)?.[1] ?? '').toLowerCase();
    const isVoid = VOID_TAGS.test(name) || tk.endsWith('/>');
    const next = tokens[i + 1];
    if (!isVoid && next === `</${name}>`) {
      // elemento com conteúdo simples abre e fecha na mesma linha
      lines.push(`${pad}${tk}${next}`);
      i++;
      continue;
    }
    lines.push(pad + tk);
    if (!isVoid) depth++;
  }
  return lines.join('\n');
}
