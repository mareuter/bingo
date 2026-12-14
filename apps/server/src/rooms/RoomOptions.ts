import BagOfBalls from '@repo/core/src/bag-of-balls'

export interface CreateOptions {
  bagOfBalls: BagOfBalls | undefined
  ballCallInterval: number
  startGameTimeout: number
}

export interface GameOptions {
  gameType: string
  numberOfCards: number
}
