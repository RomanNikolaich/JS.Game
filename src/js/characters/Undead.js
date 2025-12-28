import Character from '../Character.js';
/**
 * @level - его уровень, от 1 до 4
 * @attack - показатель атаки
 * @defence - показатель защиты
 * @health - здоровье персонажа
 * @type - строка с одним из допустимых значений: 'swordsman', 'bowman', 'magician', 'daemon', 'undead', 'vampire'.
 */

export default class Undead extends Character {
    constructor(level) {
        super(level);
        this.attack = 40;
        this.defence = 10;
        this.type = 'undead';
        this.moveRange = 4;
        this.attackRange = 1;
  }
};
