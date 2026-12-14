export const GAMESTATE = {
  IDLE: 'IDLE',
  WAITING: 'WAITING',
  PLAYING: 'PLAYING',
  CHECKINGCARD: 'CHECKINGCARD',
  GAMEOVER: 'GAMEOVER',
} as const
export type GameState = keyof typeof GAMESTATE
