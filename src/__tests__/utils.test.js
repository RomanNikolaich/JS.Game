// src/__tests__/utils.test.js
import { calcTileType } from '../js/utils.js';

describe('calcTileType', () => {
  test('работает на поле 8x8', () => {
    expect(calcTileType(0, 8)).toBe('top-left');        // верхний левый
    expect(calcTileType(7, 8)).toBe('top-right');        // верхний правый
    expect(calcTileType(56, 8)).toBe('bottom-left');       // нижний левый
    expect(calcTileType(63, 8)).toBe('bottom-right');       // нижний правый

    expect(calcTileType(3, 8)).toBe('top');
    expect(calcTileType(60, 8)).toBe('bottom');
    expect(calcTileType(16, 8)).toBe('left');
    expect(calcTileType(23, 8)).toBe('right');

    expect(calcTileType(18, 8)).toBe('center');
  });

  test('работает на поле 5x5', () => {
    expect(calcTileType(0, 5)).toBe('top-left');
    expect(calcTileType(4, 5)).toBe('top-right');
    expect(calcTileType(20, 5)).toBe('bottom-left');       // 20 = 4*5 + 0 → нижний левый
    expect(calcTileType(24, 5)).toBe('bottom-right');       // 24 = 4*5 + 4 → нижний правый

    expect(calcTileType(12, 5)).toBe('center');       // центр 5x5 — это 12
  });
});
