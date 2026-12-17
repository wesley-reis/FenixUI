/**
 * Normalização de texto para BUSCA (tolerante a acentos e caixa).
 *
 * `toLowerCase().includes()` falha em português: "sao paulo" não encontra
 * "São Paulo" e "acao" não encontra "Ação". O `NFD` separa a letra do sinal
 * diacrítico, o regex remove os sinais e o resultado é comparado em caixa
 * baixa — o texto original continua intacto para exibição.
 *
 * Usado por fx-select/fx-multiselect (`searchable`), fx-autocomplete,
 * fx-table (filtros por coluna + busca global), fx-orderlist e fx-picklist.
 */
export function normalizeSearch(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * `haystack` contém `query` ignorando acentos/caixa?
 *
 * Conveniência para listas pequenas. Em listas grandes (fx-table), normalize
 * a query UMA vez e compare com `normalizeSearch(valor).includes(query)` —
 * evita repetir o NFD por célula a cada tecla.
 */
export function matchesSearch(haystack: unknown, query: unknown): boolean {
  const q = normalizeSearch(query);
  return q === '' || normalizeSearch(haystack).includes(q);
}
