import { Scene } from 'phaser'
import Player from '@repo/core/src/player'
import BingoCard from '@repo/core/src/bingo-card'
import { GAME_EVENTS } from '../common'

class BaseCardHolder {
  scene: Scene
  player: Player

  constructor(scene: Scene, player: Player) {
    this.scene = scene
    this.player = player
    this.scene.events.on(GAME_EVENTS.HANDLEWINNINGCARD, this.handleWinningCard, this)
  }

  handleWinningCard(card: BingoCard) {
    const hasId = this.player.bingoCards.find((u) => u.getSignature() === card.getSignature())
    if (hasId !== undefined) {
      this.scene.events.emit(GAME_EVENTS.HAVEWINNINGCARD, this.player, card)
    }
  }

  destroy() {
    this.scene.events.off(GAME_EVENTS.HANDLEWINNINGCARD)
  }
}

export default BaseCardHolder
