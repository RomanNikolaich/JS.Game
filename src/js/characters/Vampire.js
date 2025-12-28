import Character from '../Character.js';
/**
 * @level - его уровень, от 1 до 4
 * @attack - показатель атаки
 * @defence - показатель защиты
 * @health - здоровье персонажа
 * @type - строка с одним из допустимых значений: 'swordsman', 'bowman', 'magician', 'daemon', 'undead', 'vampire'.
 */

export default class Vampire extends Character {
    constructor(level) {
        super(level);
        this.attack = 25;
        this.defence = 25;
        this.type = 'vampire';
        this.moveRange = 2;
        this.attackRange = 2;
  }
};
