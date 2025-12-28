// src/__tests__/GameController.load.test.js

// Мокаем alert, так как его нет в Node.js
global.alert = jest.fn();

// Импорты
import GameController from '../js/GameController.js';
import GameStateService from '../js/GameStateService.js';
import GamePlay from '../js/GamePlay.js';
import Character from '../js/Character.js';

// 1. Мокаем базовый класс Character
jest.mock('../js/Character.js', () => {
  return class Character {
    constructor(level) {
      this.level = level;
    }
  };
});

// 2. Мокаем всех персонажей с наследованием от Character
jest.mock('../js/characters/Bowman.js', () => {
  const Character = require('../js/Character.js').default;
  return class Bowman extends Character {
    constructor(level) {
      super(level);
      this.type = 'bowman';
      this.attack = 25;
      this.defence = 25;
      this.moveRange = 2;
      this.attackRange = 2;
    }
  };
});

jest.mock('../js/characters/Swordsman.js', () => {
  const Character = require('../js/Character.js').default;
  return class Swordsman extends Character {
    constructor(level) {
      super(level);
      this.type = 'swordsman';
      this.attack = 40;
      this.defence = 10;
      this.moveRange = 4;
      this.attackRange = 1;
    }
  };
});

jest.mock('../js/characters/Magician.js', () => {
  const Character = require('../js/Character.js').default;
  return class Magician extends Character {
    constructor(level) {
      super(level);
      this.type = 'magician';
      this.attack = 10;
      this.defence = 40;
      this.moveRange = 1;
      this.attackRange = 4;
    }
  };
});

jest.mock('../js/characters/Vampire.js', () => {
  const Character = require('../js/Character.js').default;
  return class Vampire extends Character {
    constructor(level) {
      super(level);
      this.type = 'vampire';
      this.attack = 25;
      this.defence = 25;
      this.moveRange = 2;
      this.attackRange = 2;
    }
  };
});

jest.mock('../js/characters/Undead.js', () => {
  const Character = require('../js/Character.js').default;
  return class Undead extends Character {
    constructor(level) {
      super(level);
      this.type = 'undead';
      this.attack = 40;
      this.defence = 10;
      this.moveRange = 4;
      this.attackRange = 1;
    }
  };
});

jest.mock('../js/characters/Daemon.js', () => {
  const Character = require('../js/Character.js').default;
  return class Daemon extends Character {
    constructor(level) {
      super(level);
      this.type = 'daemon';
      this.attack = 10;
      this.defence = 10;
      this.moveRange = 1;
      this.attackRange = 4;
    }
  };
});

// 3. Тесты
describe('GameController load functionality', () => {
  let gamePlay;
  let stateService;
  let gameController;
  let mockStorage;

  beforeEach(() => {
    // Мок localStorage
    mockStorage = {
       data: {},
      setItem(key, value) {
        this.data[key] = value;
      },
      getItem(key) {
        return this.data[key] || null;
      },
      removeItem(key) {
        delete this.data[key];
      },
      clear() {
        this.data = {};
      }
    };

    stateService = new GameStateService(mockStorage);
    gamePlay = new GamePlay();

    // Мокаем методы экземпляра
    jest.spyOn(gamePlay, 'drawUi');
    jest.spyOn(gamePlay, 'redrawPositions');

    // Мокаем статические методы
    jest.spyOn(GamePlay, 'showError');
    jest.spyOn(GamePlay, 'showMessage');

    gameController = new GameController(gamePlay, stateService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should restore game on successful load', () => {
    const mockSavedState = {
      gameLevel: 2,
      currentPlayer: 'player',
      isFinished: false,
      maxScore: 300,
      playerTeam: [
        { type: 'bowman', level: 2, health: 80, attack: 25, defence: 25, moveRange: 2, attackRange: 2, position: 0 }
      ],
      enemyTeam: [
        { type: 'vampire', level: 2, health: 100, attack: 25, defence: 25, moveRange: 2, attackRange: 2, position: 63 }
      ]
    };

    stateService.save(mockSavedState);
    gameController.init();

    expect(gamePlay.drawUi).toHaveBeenCalledWith('desert');
    expect(gamePlay.redrawPositions).toHaveBeenCalled();
    expect(GamePlay.showError).not.toHaveBeenCalled();
    expect(gameController.state.gameLevel).toBe(2);
  });

  describe('onLoadGameClick', () => {
    test('should restore game when called and save exists', () => {
      const mockSavedState = {
        gameLevel: 1,
        currentPlayer: 'player',
        isFinished: false,
        maxScore: 0,
        playerTeam: [
          { type: 'bowman', level: 1, health: 100, attack: 25, defence: 25, moveRange: 2, attackRange: 2, position: 0 }
        ],
        enemyTeam: [
          { type: 'vampire', level: 1, health: 100, attack: 25, defence: 25, moveRange: 2, attackRange: 2, position: 63 }
        ]
      };

      stateService.save(mockSavedState);
      gameController.onLoadGameClick();

      expect(gamePlay.drawUi).toHaveBeenCalledWith('prairie');
      expect(gamePlay.redrawPositions).toHaveBeenCalled();
      expect(GamePlay.showError).not.toHaveBeenCalled();
    });

    test('should show error when called and no save exists', () => {
      gameController.onLoadGameClick();

      expect(GamePlay.showError).toHaveBeenCalledWith('No saved game found!');
      expect(gamePlay.drawUi).not.toHaveBeenCalled();
      expect(gamePlay.redrawPositions).not.toHaveBeenCalled();
    });
  });
});

console.log(Character);
