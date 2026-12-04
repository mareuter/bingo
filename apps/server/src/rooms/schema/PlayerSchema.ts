import { ArraySchema, Schema, type } from '@colyseus/schema'
import BingoCardSchema from './BingoCardSchema'

class PlayerSchema extends Schema {
  // Seat number fo player
  @type('number') seat = -1

  // Session Id
  @type('string') sessionId = ''

  // Array of Bingo cards
  @type([BingoCardSchema]) cards = new ArraySchema<BingoCardSchema>()

  // Wolf cry count
  @type('number') wolfCries = 0

  // Is player a computer
  @type('boolean') isCpu = false

  // Number of games player has won
  @type('number') score: number = 0

  needsDisconnection: boolean = false

  name(): string {
    if (this.isCpu) {
      return `Cpu${this.seat + 1}`
    } else {
      return `Player${this.seat + 1}`
    }
  }

  incrementScore() {
    ++this.score
  }
}

export default PlayerSchema
