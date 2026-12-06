import { Scene } from 'phaser'
import ToggleButton from '../../toggle-button'

class NewCardsButton extends ToggleButton {
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y, 'new-cards-button')

    this.scene.events.on('startNewGame', () => this.disable())
    this.scene.events.on('playingGame', () => this.disable())
    this.scene.events.on('endGame', () => this.enable())
  }

  onClick(): void {
    this.scene.events.emit('newCards')
  }
}

export default NewCardsButton
