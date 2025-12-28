import Character from '../Character.js';
/**
 * @level - его уровень, от 1 до 4
 * @attack - показатель атаки
 * @defence - показатель защиты
 * @health - здоровье персонажа
 * @type - строка с одним из допустимых значений: 'swordsman', 'bowman', 'magician', 'daemon', 'undead', 'vampire'.
 */

export default class Magician extends Character {
  constructor(level) {
    super(level);
    this.attack = 10;
    this.defence = 40;
    this.type = 'magician';
    this.moveRange = 1;
    this.attackRange = 4;
  }
}