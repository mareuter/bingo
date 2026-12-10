import { Schema, type } from '@colyseus/schema'

class GameTypeSchema extends Schema {
  // Id of the player that made the request
  @type('string') playerId: string | undefined = undefined

  // Game type
  @type('string') name: string = 'NONE'
}

export default GameTypeSchema
