import {
  towerPuzzleLevels,
  triangleCells,
  validateTowerPuzzleLevel,
} from '../src/data/towerPuzzle';

test('has ten triangle tower puzzle levels', () => {
  expect(towerPuzzleLevels).toHaveLength(10);
});

test('every level fills the whole triangle exactly once', () => {
  for (const level of towerPuzzleLevels) {
    expect(validateTowerPuzzleLevel(level)).toBe(true);
  }
});

test('triangle board has fifteen cells arranged in five rows', () => {
  expect(triangleCells).toHaveLength(15);
  expect(triangleCells.filter(cell => cell.row === 4)).toHaveLength(5);
});
