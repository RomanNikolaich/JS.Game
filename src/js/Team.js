/**
 * Класс, представляющий персонажей команды
 *
 * @todo Самостоятельно продумайте хранение персонажей в классе
 * Например
 * @example
 * ```js
 * const characters = [new Swordsman(2), new Bowman(1)]
 * const team = new Team(characters);
 *
 * team.characters // [swordsman, bowman]
 * ```
 * */
export default class Team {
  constructor(team) {
    this.team = team;
  }

  get characters() {
    const characters = [];
    for (let t of this.team) {
      if (t.type === 'bowman') {
        const bowman = t;
        characters.push(bowman);
      };
      if (t.type === 'swordsman') {
        const swordsman = t;
        characters.push(swordsman);
      };
      if (t.type === 'daemon') {
        const daemon = t;
        characters.push(daemon);
      };
      if (t.type === 'magician') {
        const magician = t;
        characters.push(magician);
      };
      if (t.type === 'undead') {
        const undead = t;
        characters.push(undead);
      };
      if (t.type === 'vampire') {
        const vampire = t;
        characters.push(vampire);
      };
    }
    return characters
  }
};
