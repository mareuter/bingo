import { Scene } from 'phaser'
import CardPanel from './card-panel'
import BingoCardSchema from '@repo/server/src/rooms/schema/BingoCardSchema'
import BingoCard from '@repo/core/src/bingo-card'

class SchemaCardHolder {
  scene: Scene
  bingoCards: BingoCard[]
  cardPanels: CardPanel[]

  constructor(scene: Scene, x: number, schema: BingoCardSchema[]) {
    this.scene = scene
    const numCards = schema.length
    this.bingoCards = []
    schema.forEach((bcs: BingoCardSchema) => {
      const bc = new BingoCard(bcs.values)
      bc.setSignature(bcs.signature)
      this.bingoCards.push(bc)
    })

    const deltaX = Math.floor(x / (numCards + 1))

    const spots: number[] = []
    if (numCards === 1) {
      spots.push(deltaX)
    }
    if (numCards === 2) {
      const offsetX = 20
      spots.push(deltaX + offsetX)
      spots.push(2 * deltaX - offsetX)
    }
    if (numCards === 3) {
      const offsetX = 40
      spots.push(deltaX - offsetX)
      spots.push(2 * deltaX)
      spots.push(3 * deltaX + offsetX)
    }

    this.cardPanels = []
    for (let i = 0; i < spots.length; i++) {
      this.cardPanels.push(new CardPanel(scene, spots.at(i)!, 390, this.bingoCards.at(i)!))
    }
    this.setEvent()
  }

  private setEvent() {
    this.scene.events.on('handleWinningCard', this.handleWinningCard, this)
  }

  activate() {
    this.setEvent()
  }

  deactivate() {
    this.scene.events.off('handleWinningCard')
  }

  handleWinningCard(card: BingoCard) {
    const hasId = this.bingoCards.find((u) => u.getSignature() === card.getSignature())
    if (hasId !== undefined) {
      this.scene.events.emit('haveMpWinningCard', card)
    }
  }

  clear() {
    this.cardPanels.forEach((cardPanel) => {
      cardPanel.clear()
    })
  }

  destroy() {
    this.scene.events.off('handleWinningCard')
    this.cardPanels.forEach((cardPanel) => {
      cardPanel.destroy()
    })
  }
}

export default SchemaCardHolder
