import { MapSchema, Schema, type, view } from '@colyseus/schema'
import PlayerSchema from './PlayerSchema'
import BingoBall from '@repo/core/src/bingo-ball'
import { GAMESTATE } from '@repo/core/src/game-state'

export class BingoRoomState extends Schema {
  // The current Bingo ball
  @type('number') currentBingoBall: number = BingoBall.GAME_OVER

  // Current game state
  @type('string') gameState: string = GAMESTATE.IDLE

  // The current game type
  @type('string') gameType: string = 'NONE'

  // The current game type requester
  @type('string') playerId: string | undefined = undefined

  // Map of players, where keys are player session IDs and values are instances of the Player class
  @view() @type({ map: PlayerSchema }) players = new MapSchema<PlayerSchema>()

  // Number of players
  @type('number') numPlayers: number = 4

  // Player scores
  @type({ map: 'number' }) scores = new MapSchema<number>()
}
