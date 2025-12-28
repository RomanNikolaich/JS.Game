import Team from './Team.js';
/**
 * Формирует экземпляр персонажа из массива allowedTypes со
 * случайным уровнем от 1 до maxLevel
 *
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @returns генератор, который при каждом вызове
 * возвращает новый экземпляр класса персонажа
 *
 */
export function* characterGenerator(allowedTypes, maxLevel) {
  if (allowedTypes.length === 0) {
    throw new Error("Массив разрешённых типов пуст");
  };

  if (maxLevel < 1) {
    throw new Error("maxLevel должен быть >= 1");
  };

  while (true) {
    // 1. Случайно выбираем класс
    const RandomClass = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    
    // 2. Генерируем случайный уровень от 1 до maxLevel (включительно)
    const randomLevel = Math.floor(Math.random() * maxLevel) + 1;
    
    // 3. Создаём и возвращаем новый экземпляр
    yield new RandomClass(randomLevel);
  };
};

/**
 * Формирует массив персонажей на основе characterGenerator
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @param characterCount количество персонажей, которое нужно сформировать
 * @returns экземпляр Team, хранящий экземпляры персонажей. Количество персонажей в команде - characterCount
 * */
export function generateTeam(allowedTypes, maxLevel, characterCount) {
  
  if (allowedTypes.length === 0) {
    throw new Error("Массив разрешённых типов пуст");
  };

  if (maxLevel < 1) {
    throw new Error("maxLevel должен быть >= 1");
  };

  if (characterCount < 1) {
    throw new Error("characterCount должен быть >= 1");
  }

  const team = [];
  const generator = characterGenerator(allowedTypes, maxLevel);

  for (let i = 0; i < characterCount; i++) {
    const character = generator.next().value;
    team.push(character);
  }
  return new Team(team);
};
