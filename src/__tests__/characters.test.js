import Character from '../js/Character.js';

// Импортируем персонажей
import Bowman from '../js/characters/Bowman.js';
import Swordsman from '../js/characters/Swordsman.js';
import Magician from '../js/characters/Magician.js';
import Vampire from '../js/characters/Vampire.js';
import Undead from '../js/characters/Undead.js';
import Daemon from '../js/characters/Daemon.js';

import { characterGenerator, generateTeam } from '../js/generators.js';

describe('Character базовый класс', () => {
  test('запрещено создавать экземпляр Character напрямую', () => {
    expect(() => new Character(1)).toThrow('Запрещено создавать объекты класса Character через new');
  });

  test('наследники создаются без ошибок', () => {
    expect(() => new Bowman(1)).not.toThrow();
    expect(() => new Swordsman(1)).not.toThrow();
    expect(() => new Magician(1)).not.toThrow();
    expect(() => new Vampire(1)).not.toThrow();
    expect(() => new Undead(1)).not.toThrow();
    expect(() => new Daemon(1)).not.toThrow();
  });
});

describe('Характеристики персонажей 1-го уровня', () => {
  test('Bowman: attack=25, defence=25', () => {
    const bowman = new Bowman(1);
    expect(bowman.attack).toBe(25);
    expect(bowman.defence).toBe(25);
    expect(bowman.type).toBe('bowman');
    expect(bowman.level).toBe(1);
  });

  test('Swordsman: attack=40, defence=10', () => {
    const swordsman = new Swordsman(1);
    expect(swordsman.attack).toBe(40);
    expect(swordsman.defence).toBe(10);
    expect(swordsman.type).toBe('swordsman');
  });

  test('Magician: attack=10, defence=40', () => {
    const magician = new Magician(1);
    expect(magician.attack).toBe(10);
    expect(magician.defence).toBe(40);
    expect(magician.type).toBe('magician');
  });

  test('Vampire: attack=25, defence=25', () => {
    const vampire = new Vampire(1);
    expect(vampire.attack).toBe(25);
    expect(vampire.defence).toBe(25);
    expect(vampire.type).toBe('vampire');
  });

  test('Undead: attack=40, defence=10', () => {
    const undead = new Undead(1);
    expect(undead.attack).toBe(40);
    expect(undead.defence).toBe(10);
    expect(undead.type).toBe('undead');
  });

  test('Daemon: attack=10, defence=10', () => {
    const daemon = new Daemon(1);
    expect(daemon.attack).toBe(10);
    expect(daemon.defence).toBe(10);
    expect(daemon.type).toBe('daemon');
  });
});

describe('characterGenerator', () => {
  test('генерирует бесконечно персонажей из allowedTypes', () => {
    const allowedTypes = [Bowman, Swordsman];
    const gen = characterGenerator(allowedTypes, 2);

    const char1 = gen.next().value;
    const char2 = gen.next().value;
    const char3 = gen.next().value;

    expect(char1).toBeInstanceOf(Character);
    expect([Bowman, Swordsman]).toContain(char1.constructor);

    expect(char2).toBeInstanceOf(Character);
    expect([Bowman, Swordsman]).toContain(char2.constructor);

    expect(char3).toBeInstanceOf(Character);
    expect([Bowman, Swordsman]).toContain(char3.constructor);
  });

  test('уровни персонажей в диапазоне [1, maxLevel]', () => {
    const allowedTypes = [Magician];
    const gen = characterGenerator(allowedTypes, 3);

    for (let i = 0; i < 20; i++) {
      const char = gen.next().value;
      expect(char.level).toBeGreaterThanOrEqual(1);
      expect(char.level).toBeLessThanOrEqual(3);
      expect(char).toBeInstanceOf(Magician);
    }
  });
});

describe('generateTeam', () => {
  test('создаёт команду нужного размера', () => {
    const team = generateTeam([Daemon], 2, 5);
    expect(team.characters).toHaveLength(5);
  });

  test('все персонажи в команде из allowedTypes и уровня в [1, maxLevel]', () => {
    const allowedTypes = [Vampire, Undead];
    const team = generateTeam(allowedTypes, 4, 10);
    const chars = team.characters;

    expect(chars).toHaveLength(10);

    for (const char of chars) {
      expect([Vampire, Undead]).toContain(char.constructor);
      expect(char.level).toBeGreaterThanOrEqual(1);
      expect(char.level).toBeLessThanOrEqual(4);
    }
  });
});