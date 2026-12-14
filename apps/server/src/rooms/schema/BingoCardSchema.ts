import { Schema, type } from '@colyseus/schema'

class BingoCardSchema extends Schema {
  // Card values
  @type('string') values: string = ''
  // Card signature
  @type('string') signature: string = ''
}

export default BingoCardSchema
