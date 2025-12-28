import themes from './themes.js';
import GameState from './GameState.js';
import cursors from './cursors.js';

// Персонажи игрока
import Bowman from './characters/Bowman.js';
import Swordsman from './characters/Swordsman.js';
import Magician from './characters/Magician.js';

// Персонажи соперника
import Vampire from './characters/Vampire.js';
import Undead from './characters/Undead.js';
import Daemon from './characters/Daemon.js';

import PositionedCharacter from './PositionedCharacter.js';
import { characterGenerator, generateTeam } from './generators.js';
import GamePlay from './GamePlay.js';

console.log(characterGenerator);

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.playerTypes = [Bowman, Swordsman, Magician];
    this.enemyTypes = [Vampire, Undead, Daemon];
    this.playerCharacterTypes = new Set(['bowman', 'swordsman', 'magician']);
    this.playerTeam = [];
    this.enemyTeam = [];
    this.allCharacters = [];
    this.selectedCell = null;
    this.pointer = cursors.pointer;

    const savedState = stateService.load();
    if (savedState) {
      this.state = GameState.from(savedState);
    } else {
      this.state = new GameState({ currentPlayer: 'player', gameLevel: 1 });
    }
  }
  
  init() {
    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
    this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));

    this.gamePlay.addNewGameListener(this.onNewGameClick.bind(this));
    this.gamePlay.addSaveGameListener(this.onSaveGameClick.bind(this)); // ← ДОБАВЬТЕ
    this.gamePlay.addLoadGameListener(this.onLoadGameClick.bind(this)); // ← ДОБАВЬТЕ

    const saved = this.stateService.load();
    if (saved && saved.playerTeam && saved.enemyTeam && !saved.isFinished) {
      this.playerTeam = this.deserializeTeam(saved.playerTeam, true);
      this.enemyTeam = this.deserializeTeam(saved.enemyTeam, false);
      this.allCharacters = [...this.playerTeam, ...this.enemyTeam];
      const themeOrder = ['prairie', 'desert', 'arctic', 'mountain'];
      const theme = themeOrder[(saved.gameLevel - 1) % themeOrder.length];
      this.gamePlay.drawUi(theme);
      this.gamePlay.redrawPositions(this.allCharacters);
    } else {
      this.gamePlay.drawUi(themes.prairie);
      this.generateAndPlaceTeams();
    }
  }

  generateAndPlaceTeams() {
    const playerCount = 4;
    const enemyCount = 4;

    const playerTeam = generateTeam(this.playerTypes, 2, playerCount).characters;
    const enemyTeam = generateTeam(this.enemyTypes, 2, enemyCount).characters;

    const playerCells = [];
    for (let row = 0; row < 8; row++) {
      playerCells.push(row * 8 + 0);
      playerCells.push(row * 8 + 1);
    }

    const enemyCells = [];
    for (let row = 0; row < 8; row++) {
      enemyCells.push(row * 8 + 6);
      enemyCells.push(row * 8 + 7);
    }

    this.shuffleArray(playerCells);
    this.shuffleArray(enemyCells);

    this.playerTeam = playerTeam.map((char, i) => new PositionedCharacter(char, playerCells[i]));
    this.enemyTeam = enemyTeam.map((char, i) => new PositionedCharacter(char, enemyCells[i]));

    this.allCharacters = [...this.playerTeam, ...this.enemyTeam];

    this.gamePlay.redrawPositions(this.allCharacters);
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  onCellClick(index) {
    if (this.state.isFinished) return;
    if (this.state.currentPlayer !== 'player') {
      GamePlay.showError("Wait for your turn!");
      return;
    }

    const positionedChar = this.allCharacters.find(p => p.position === index);
    const isMyCharacter = positionedChar && this.playerCharacterTypes.has(positionedChar.character.type);
    const isEnemyCharacter = positionedChar && !isMyCharacter;

    if (this.selectedCell === null) {
      if (!positionedChar) {
        GamePlay.showError("This cell is empty");
        return;
      }
      if (!isMyCharacter) {
        GamePlay.showError("This is not your character");
        return;
      }
      this.gamePlay.selectCell(index);
      this.selectedCell = index;
      return;
    }

    const selectedCharObj = this.allCharacters.find(p => p.position === this.selectedCell);
    if (!selectedCharObj) {
      this.selectedCell = null;
      GamePlay.showError("Invalid state");
      return;
    }

    const char = selectedCharObj.character;
    const movePositions = this.getAvailablePositions(this.selectedCell, char.moveRange);
    const attackPositions = this.getAvailablePositions(this.selectedCell, char.attackRange);

    if (isMyCharacter) {
      this.gamePlay.deselectCell(this.selectedCell);
      this.gamePlay.selectCell(index);
      this.selectedCell = index;
      return;
    }

    if (!positionedChar) {
      if (movePositions.includes(index)) {
        this.performMove(this.selectedCell, index);
        this.selectedCell = null;
      } else {
        GamePlay.showError("You can't move here");
      }
      return;
    }

    if (isEnemyCharacter) {
      if (attackPositions.includes(index)) {
        this.performAttack(this.selectedCell, index);
        this.selectedCell = null;
      } else {
        GamePlay.showError("You can't attack this enemy");
      }
      return;
    }

    GamePlay.showError("Invalid action");

  }

  formatCharacterInfo(char) {
    return `🎖${char.level} ⚔${char.attack} 🛡${char.defence} ❤${char.health}`;
  }

  onCellEnter(index) {
    if (this.state.isFinished) return;
    const positionedChar = this.allCharacters.find(p => p.position === index);
    if (positionedChar) {
      this.gamePlay.showCellTooltip(this.formatCharacterInfo(positionedChar.character), index);
    }

    if (index !== this.selectedCell) {
      this.gamePlay.deselectCell(index);
    }

    const isMyCharacter = positionedChar && this.playerCharacterTypes.has(positionedChar.character.type);

    if (this.selectedCell === null) {
      this.gamePlay.setCursor(isMyCharacter ? 'pointer' : 'notallowed');
      return;
    }

    const selectedCharObj = this.allCharacters.find(p => p.position === this.selectedCell);
    if (!selectedCharObj) {
      this.gamePlay.setCursor('notallowed');
      return;
    }

    const char = selectedCharObj.character;
    const movePositions = this.getAvailablePositions(this.selectedCell, char.moveRange);
    const attackPositions = this.getAvailablePositions(this.selectedCell, char.attackRange);

    if (positionedChar) {
      if (positionedChar.position === this.selectedCell) {
        this.gamePlay.setCursor('auto');
        return;
      }
      if (isMyCharacter) {
        this.gamePlay.setCursor('pointer'); // без подсветки — по ТЗ
        return;
      }
      if (attackPositions.includes(index)) {
        this.gamePlay.selectCell(index, 'red');
        this.gamePlay.setCursor('crosshair');
      } else {
        this.gamePlay.setCursor('notallowed');
      }
      return;
    }

    if (movePositions.includes(index)) {
      this.gamePlay.selectCell(index, 'green');
      this.gamePlay.setCursor('pointer');
    } else {
      this.gamePlay.setCursor('notallowed');
    }

  }

  onCellLeave(index) {
    if (this.state.isFinished) return;
    this.gamePlay.hideCellTooltip(index);
    if (index !== this.selectedCell) {
      this.gamePlay.deselectCell(index);
    }
  }

  getAvailablePositions(center, range) {
    if (typeof range !== 'number' || range <= 0) {
      return [];
    }
    const positions = [];
    const boardSize = 8;
    const centerX = center % boardSize;
    const centerY = Math.floor(center / boardSize);

    for (let y = 0; y < boardSize; y++) {
      for (let x = 0; x < boardSize; x++) {
        const dist = Math.abs(x - centerX) + Math.abs(y - centerY);
        if (dist <= range && dist > 0) {
          positions.push(y * boardSize + x);
        }
      }
    }
    return positions;
  }

  performMove(fromIndex, toIndex) {
    const char = this.allCharacters.find(p => p.position === fromIndex);
    if (char) {
      char.position = toIndex;
      this.gamePlay.redrawPositions(this.allCharacters);
      this.endTurn();
    }
  }

  performAttack(attackerIndex, targetIndex) {
    const attacker = this.allCharacters.find(p => p.position === attackerIndex);
    const target = this.allCharacters.find(p => p.position === targetIndex);
    if (!attacker || !target) return;

    const minDamage = Math.ceil(attacker.character.attack * 0.1);
    const damage = Math.max(
      attacker.character.attack - target.character.defence,
      minDamage
    );

  this.gamePlay.showDamage(targetIndex, damage).then(() => {
    target.character.health -= damage;
    if (target.character.health <= 0) {
      this.allCharacters = this.allCharacters.filter(p => p.position !== targetIndex);
      this.enemyTeam = this.enemyTeam.filter(p => p.position !== targetIndex);
    }
    this.gamePlay.redrawPositions(this.allCharacters);

    const hasEnemies = this.enemyTeam.some(e =>
      this.allCharacters.some(p => p.position === e.position)
    );
    if (!hasEnemies) {
        this.startNextLevel();
      } else {
        this.endTurn();
      }
    });
  }

  endTurn() {
    this.state.currentPlayer = this.state.currentPlayer === 'player' ? 'enemy' : 'player';
    this.selectedCell = null;
    this.gamePlay.deselectAll();
    this.saveState();

    if (this.state.currentPlayer === 'enemy' && !this.state.isFinished) {
      setTimeout(() => this.makeEnemyTurn(), 300);
    }
  }

  makeEnemyTurn() {
    const aliveEnemies = this.enemyTeam.filter(e =>
      this.allCharacters.some(p => p.position === e.position)
    );

    const alivePlayers = this.playerTeam.filter(p =>
      this.allCharacters.some(p2 => p2.position === p.position)
    );

    if (aliveEnemies.length === 0 || alivePlayers.length === 0) {
      return;
    }

    for (const enemy of aliveEnemies) {
      const attackRange = enemy.character.attackRange;
      const possibleTargets = alivePlayers.filter(player =>
        this.getDistance(enemy.position, player.position) <= attackRange
      );

      if (possibleTargets.length > 0) {
        const weakest = possibleTargets.reduce((a, b) =>
          a.character.health < b.character.health ? a : b
        );
        this.performEnemyAttack(enemy.position, weakest.position);
        return;
      }
    }

    const firstEnemy = aliveEnemies[0];
    const moveTo = this.findNearestMoveTowardsPlayers(firstEnemy.position);
    if (moveTo !== null && !this.allCharacters.some(p => p.position === moveTo)) {
      firstEnemy.position = moveTo;
      this.gamePlay.redrawPositions(this.allCharacters);
    }

    this.endTurn();
  }

  getDistance(pos1, pos2) {
    const x1 = pos1 % 8;
    const y1 = Math.floor(pos1 / 8);
    const x2 = pos2 % 8;
    const y2 = Math.floor(pos2 / 8);
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  }

  findNearestMoveTowardsPlayers(enemyPos) {
    const playerPositions = this.playerTeam
      .filter(p => this.allCharacters.some(c => c.position === p.position))
      .map(p => p.position);

    if (playerPositions.length === 0) return null;

    const nearestPlayer = playerPositions.reduce((a, b) =>
      this.getDistance(enemyPos, a) < this.getDistance(enemyPos, b) ? a : b
    );

    const ex = enemyPos % 8, ey = Math.floor(enemyPos / 8);
    const px = nearestPlayer % 8, py = Math.floor(nearestPlayer / 8);

    let dx = 0, dy = 0;
    if (ex < px) dx = 1;
    else if (ex > px) dx = -1;
    else if (ey < py) dy = 1;
    else if (ey > py) dy = -1;

    const candidate = (ey + dy) * 8 + (ex + dx);
    if (candidate >= 0 && candidate < 64) {
      return candidate;
    }
    return null;
  }

  performEnemyAttack(attackerPos, targetPos) {
    const attacker = this.allCharacters.find(c => c.position === attackerPos);
    const target = this.allCharacters.find(c => c.position === targetPos);
    if (!attacker || !target) return;

    const damage = Math.max(
      attacker.character.attack - target.character.defence,
      Math.floor(attacker.character.attack * 0.1)
    );

    this.gamePlay.showDamage(targetPos, damage).then(() => {
      target.character.health -= damage;

      if (target.character.health <= 0) {
        this.allCharacters = this.allCharacters.filter(c => c.position !== targetPos);
        this.playerTeam = this.playerTeam.filter(c => c.position !== targetPos);
      }

      this.gamePlay.redrawPositions(this.allCharacters);

      const hasPlayers = this.playerTeam.some(p =>
        this.allCharacters.some(c => c.position === p.position)
      );

      if (!hasPlayers) {
        GamePlay.showMessage("Game Over");
        this.state.isFinished = true;
        this.saveState();
        return;
      }

      this.endTurn();
    });
  }

  startNextLevel() {
    const nextLevel = (this.state.gameLevel || 1) + 1;
    if (nextLevel > 4) {
      const score = this.calculateScore();
      if (score > this.state.maxScore) {
        this.state.maxScore = score;
      }
      this.state.isFinished = true;
      this.saveState();
      GamePlay.showMessage("Congratulations! You've completed all levels!");
      return;
    }

    for (const p of this.playerTeam) {
      this.levelUpCharacter(p.character);
    }

    const themeOrder = ['prairie', 'desert', 'arctic', 'mountain'];
    const newTheme = themeOrder[(nextLevel - 1) % themeOrder.length];

    this.gamePlay.drawUi(newTheme);
    this.state.gameLevel = nextLevel;

    this.generateEnemyTeam(nextLevel);
    this.allCharacters = [...this.playerTeam, ...this.enemyTeam];
    this.gamePlay.redrawPositions(this.allCharacters);

    this.state.currentPlayer = 'player';
    this.saveState();
    GamePlay.showMessage(`Level ${nextLevel}! Theme: ${newTheme}`);
  }

  generateEnemyTeam(level) {
    const enemyCount = 4;
    const enemyTeam = generateTeam(this.enemyTypes, level, enemyCount).characters;

    const enemyCells = [];
    for (let row = 0; row < 8; row++) {
      enemyCells.push(row * 8 + 6);
      enemyCells.push(row * 8 + 7);
    }
    this.shuffleArray(enemyCells);

    this.enemyTeam = enemyTeam.map((char, i) => new PositionedCharacter(char, enemyCells[i]));
  }

  calculateScore() {
    return this.playerTeam.reduce((sum, pc) => sum + pc.character.level * 100, 0);
  }

  onNewGameClick() {
    const maxScore = this.state.maxScore || 0;
    this.resetGame();
    this.state = new GameState({ maxScore });
    this.gamePlay.drawUi(themes.prairie);
    this.generateAndPlaceTeams();
  }

  resetGame() {
    this.playerTeam = [];
    this.enemyTeam = [];
    this.allCharacters = [];
    this.selectedCell = null;
    this.gamePlay.deselectAll();
  }

  saveState() {
    const stateToSave = {
      ...this.state,
      playerTeam: this.serializeTeam(this.playerTeam),
      enemyTeam: this.serializeTeam(this.enemyTeam),
      currentPlayer: this.state.currentPlayer,
      gameLevel: this.state.gameLevel,
      maxScore: this.state.maxScore,
      isFinished: this.state.isFinished
    };
    this.stateService.save(stateToSave);
  }

  serializeTeam(team) {
    return team.map(pc => ({
      type: pc.character.type,
      level: pc.character.level,
      health: pc.character.health,
      attack: pc.character.attack,
      defence: pc.character.defence,
      moveRange: pc.character.moveRange,
      attackRange: pc.character.attackRange,
      position: pc.position
    }));
  }

  deserializeTeam(serialized, isPlayer) {
    const typeMap = isPlayer
      ? { bowman: Bowman, swordsman: Swordsman, magician: Magician }
      : { vampire: Vampire, undead: Undead, daemon: Daemon };

    return serialized.map(data => {
      const CharacterClass = typeMap[data.type];
      if (!CharacterClass) {
        console.warn('Unknown character type:', data.type);
        return null;
      }
      const character = new CharacterClass(data.level);
      character.health = data.health;
      character.attack = data.attack;
      character.defence = data.defence;
      return new PositionedCharacter(character, data.position);
    }).filter(Boolean);
  }

  startNewGame() {
    this.resetGame();
    this.state = new GameState({
      currentPlayer: 'player',
      gameLevel: 1,
      maxScore: this.state?.maxScore || 0,
      isFinished: false
    });
    this.gamePlay.drawUi(themes.prairie);
    this.generateAndPlaceTeams();
  }

  levelUpCharacter(character) {
    if (character.level >= 4) return;
    character.level += 1;
    character.attack += Math.floor(character.attack * 0.2);
    character.defence += Math.floor(character.defence * 0.2);
    character.health += 80;
    if (character.health > character.maxHealth) {
      character.health = character.maxHealth;
    }
  }

  levelUpCharacter(character) {
    if (character.level >= 4) return;
    character.level += 1;
    character.attack = Math.floor(character.attack * 1.2);
    character.defence = Math.floor(character.defence * 1.2);
    character.health += 80;
    if (character.health > 100) {
      character.health = 100;
    }
  }

  onSaveGameClick() {
    this.saveState();
    GamePlay.showMessage("Game saved!");
  }

  onLoadGameClick() {
    const saved = this.stateService.load();
    if (saved) {
      this.state = GameState.from(saved);
      this.playerTeam = this.deserializeTeam(saved.playerTeam, true);
      this.enemyTeam = this.deserializeTeam(saved.enemyTeam, false);
      this.allCharacters = [...this.playerTeam, ...this.enemyTeam];
      const themeOrder = ['prairie', 'desert', 'arctic', 'mountain'];
      const theme = themeOrder[(saved.gameLevel - 1) % themeOrder.length];
      this.gamePlay.drawUi(theme);
      this.gamePlay.redrawPositions(this.allCharacters);
      GamePlay.showMessage("Game loaded!");
    } else {
      GamePlay.showError("No saved game found!");
    }
  }
}
