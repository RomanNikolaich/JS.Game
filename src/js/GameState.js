export default class GameState {
  constructor(data = {}) {
    this.currentPlayer = data.currentPlayer || 'player';
    this.gameLevel = data.gameLevel || 1;
    this.maxScore = data.maxScore || 0;
    this.isFinished = data.isFinished || false;
  }

  static from(obj) {
    return new GameState(obj);
  }
};
