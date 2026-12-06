import { ArraySchema, Schema, type } from '@colyseus/schema'
import BingoCardSchema from './BingoCardSchema'

class PlayerSchema extends Schema {
  // Array of Bingo cards
  @type([BingoCardSchema]) cards = new ArraySchema<BingoCardSchema>()

  // Is player a computer
  @type('boolean') isCpu = false

  needsDisconnection: boolean = false

  // Number of games player has won
  @type('number') score: number = 0

  // Seat number fo player
  @type('number') seat = -1

  // Session Id
  @type('string') sessionId = ''

  // Wolf cry count
  @type('number') wolfCries = 0

  incrementScore() {
    ++this.score
  }

  name(): string {
    if (this.isCpu) {
      return `Cpu${this.seat + 1}`
    } else {
      return `Player${this.seat + 1}`
    }
  }
}

export default PlayerSchema
