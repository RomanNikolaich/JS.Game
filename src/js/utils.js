/**
 * @todo
 * @param index - индекс поля
 * @param boardSize - размер квадратного поля (в длину или ширину)
 * @returns строка - тип ячейки на поле:
 *
 * top-left
 * top-right
 * top
 * bottom-left
 * bottom-right
 * bottom
 * right
 * left
 * center
 *
 * @example
 * ```js
 * calcTileType(0, 8); // 'top-left'
 * calcTileType(1, 8); // 'top'
 * calcTileType(63, 8); // 'bottom-right'
 * calcTileType(7, 7); // 'left'
 * ```
 * */
export function calcTileType(index, boardSize) {
  const row = Math.floor(index / boardSize);
  const col = index % boardSize;

  const isFirstRow = row === 0;
  const isLastRow = row === boardSize - 1;
  const isFirstCol = col === 0;
  const isLastCol = col === boardSize - 1;

  if (isFirstRow && isFirstCol) return 'top-left';
  if (isFirstRow && isLastCol) return 'top-right';
  if (isLastRow && isFirstCol) return 'bottom-left';
  if (isLastRow && isLastCol) return 'bottom-right';
  if (isFirstRow) return 'top';
  if (isLastRow) return 'bottom';
  if (isFirstCol) return 'left';
  if (isLastCol) return 'right';

  return 'center';
}

export function calcHealthLevel(health) {
  if (health < 15) {
    return 'critical';
  }

  if (health < 50) {
    return 'normal';
  }

  return 'high';
}
