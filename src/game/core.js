export class GameError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
export function check(condition, message, status) {
  if (!condition) throw new GameError(message, status);
}
export function log(h, now, text) {
  h.history.unshift({ time: now, text });
  h.history = h.history.slice(0, 40);
}
