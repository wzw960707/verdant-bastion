export const BOARD_COLS = 9, BOARD_ROWS = 5

export function isBoardCell(col: number, row: number) {
  return Number.isInteger(col) && Number.isInteger(row)
    && col >= 0 && col < BOARD_COLS && row >= 0 && row < BOARD_ROWS
}
