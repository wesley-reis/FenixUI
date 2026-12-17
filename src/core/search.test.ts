import { describe, it, expect } from 'vitest';
import { matchesSearch, normalizeSearch } from './search';

describe('core/search · normalizeSearch', () => {
  it('remove acentos e unifica a caixa', () => {
    expect(normalizeSearch('São Paulo')).toBe('sao paulo');
    expect(normalizeSearch('AÇÃO Ção')).toBe('acao cao');
    expect(normalizeSearch('ÁÉÍÓÚ ÂÊÎÔÛ ÃÕ Ç')).toBe('aeiou aeiou ao c');
    expect(normalizeSearch('Brasília')).toBe('brasilia');
  });

  it('apara espaços das pontas e trata valores não-string', () => {
    expect(normalizeSearch('  Goiânia  ')).toBe('goiania');
    expect(normalizeSearch(null)).toBe('');
    expect(normalizeSearch(undefined)).toBe('');
    expect(normalizeSearch(2025)).toBe('2025');
  });

  it('é idempotente para texto já normalizado', () => {
    expect(normalizeSearch(normalizeSearch('Ação'))).toBe('acao');
  });
});

describe('core/search · matchesSearch', () => {
  it('encontra com ou sem acento (nos dois sentidos)', () => {
    expect(matchesSearch('São Paulo', 'sao')).toBe(true);
    expect(matchesSearch('Sao Paulo', 'são')).toBe(true);
    expect(matchesSearch('Ação', 'acao')).toBe(true);
    expect(matchesSearch('acao', 'AÇÃO')).toBe(true);
    expect(matchesSearch('Brasília', 'brasilia')).toBe(true);
  });

  it('query vazia ou só espaços não filtra', () => {
    expect(matchesSearch('qualquer coisa', '')).toBe(true);
    expect(matchesSearch('qualquer coisa', '   ')).toBe(true);
  });

  it('retorna false para trecho inexistente', () => {
    expect(matchesSearch('São Paulo', 'rio')).toBe(false);
    expect(matchesSearch(null, 'x')).toBe(false);
  });
});
