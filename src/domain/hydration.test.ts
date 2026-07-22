import { describe, expect, test } from 'bun:test';
import { calculateSuggestedGoal, progress, timeToMinute } from './hydration';

describe('calculateSuggestedGoal', () => {
  test('calcula 35 ml por kg para homem', () => expect(calculateSuggestedGoal(70, 'man')).toBe(2450));
  test('reduz 7% para mulher e arredonda em 50 ml', () => expect(calculateSuggestedGoal(70, 'woman')).toBe(2300));
  test('não ajusta quando sexo não é informado', () => expect(calculateSuggestedGoal(70, null)).toBe(2450));
  test('rejeita peso fora do intervalo', () => expect(() => calculateSuggestedGoal(20, 'woman')).toThrow());
});

describe('progress', () => {
  test('não retorna quantidade restante negativa', () => expect(progress(2500, 2000)).toEqual({ percentage: 125, remainingMl: 0, completed: true }));
});

describe('timeToMinute', () => {
  test('converte um horário válido', () => expect(timeToMinute('08:30')).toBe(510));
  test('rejeita horário inválido', () => expect(timeToMinute('25:00')).toBeNull());
});
