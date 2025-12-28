import GameController from '../js/GameController.js';
import Bowman from '../js/characters/Bowman.js';
import Swordsman from '../js/characters/Swordsman.js';
import Magician from '../js/characters/Magician.js';
import Vampire from '../js/characters/Vampire.js';
import Undead from '../js/characters/Undead.js';
import Daemon from '../js/characters/Daemon.js';


describe('GameController.formatCharacterInfo', () => {
  // ✅ Правильный мок stateService
  const mockStateService = {
    load: () => null, // или {} — главное, чтобы метод существовал
  };

  // ✅ GamePlay не нужен для formatCharacterInfo, но передаём пустой объект, чтобы не было ошибки при обращении к this.gamePlay
  const mockGamePlay = {};

  test('bowman', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const bowman = new Bowman(1);
    expect(gameController.formatCharacterInfo(bowman)).toBe('🎖1 ⚔25 🛡25 ❤50');
  });

  test('magician', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const magician = new Magician(1);
    expect(gameController.formatCharacterInfo(magician)).toBe('🎖1 ⚔10 🛡40 ❤50');
  });

  test('vampire', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const vampire = new Vampire(1);
    expect(gameController.formatCharacterInfo(vampire)).toBe('🎖1 ⚔25 🛡25 ❤50');
  });

  test('daemon', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const daemon = new Daemon(1);
    expect(gameController.formatCharacterInfo(daemon)).toBe('🎖1 ⚔10 🛡10 ❤50');
  });

  test('undead', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const undead = new Undead(1);
    expect(gameController.formatCharacterInfo(undead)).toBe('🎖1 ⚔40 🛡10 ❤50');
  });

  test('swordsman', () => {
    const gameController = new GameController(mockGamePlay, mockStateService);
    const swordsman = new Swordsman(1);
    expect(gameController.formatCharacterInfo(swordsman)).toBe('🎖1 ⚔40 🛡10 ❤50');
  });
});


describe('GameController attack and move ranges', () => {
  let controller;

  beforeEach(() => {
    const mockGamePlay = {
      drawUi: jest.fn(),
      redrawPositions: jest.fn(),
      addCellClickListener: jest.fn(),
      addCellEnterListener: jest.fn(),
      addCellLeaveListener: jest.fn(),
      selectCell: jest.fn(),
      deselectCell: jest.fn(),
      setCursor: jest.fn(),
      showCellTooltip: jest.fn(),
      hideCellTooltip: jest.fn(),
    };
    controller = new GameController(mockGamePlay, { load: () => null });
  });

  test('Swordsman has moveRange=4 and attackRange=1', () => {
    const swordsman = new Swordsman(1);
    expect(swordsman.moveRange).toBe(4);
    expect(swordsman.attackRange).toBe(1);
  });

  test('Bowman has moveRange=2 and attackRange=2', () => {
    const bowman = new Bowman(1);
    expect(bowman.moveRange).toBe(2);
    expect(bowman.attackRange).toBe(2);
  });

  test('Magician has moveRange=1 and attackRange=4', () => {
    const magician = new Magician(1);
    expect(magician.moveRange).toBe(1);
    expect(magician.attackRange).toBe(4);
  });

  test('getAvailablePositions works correctly for center=27, range=1', () => {
    const result = controller.getAvailablePositions(27, 1);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([19, 26, 28, 35]));
  });

  test('getAvailablePositions works for edge cases', () => {
    const result = controller.getAvailablePositions(0, 2);
    expect(result).toContain(1); // right
    expect(result).toContain(8); // down
    expect(result).toContain(9); // diagonal
    expect(result).toContain(2); // right-right
    expect(result).toContain(16); // down-down
    expect(result).not.toContain(0); // not self
  });
});
