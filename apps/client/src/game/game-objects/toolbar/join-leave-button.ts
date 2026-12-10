import { GameObjects, Scene } from 'phaser'
import Button from '../../button'
import { GAME_EVENTS, TOOLBAR_BUTTON_HOVER_TINT } from '../../common'

class JoinLeaveButton extends Button {
  protected downImage: GameObjects.Image

  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y, 'join-button')
    this.hoverTint = TOOLBAR_BUTTON_HOVER_TINT

    this.downImage = this.scene.add.image(x, y, 'leave-button')
    this.downImage.setVisible(false)

    this.downImage.on('pointerover', () => {
      this.downImage.setTint(this.hoverTint)
    })

    this.downImage.on('pointerout', () => {
      this.downImage.clearTint()
    })

    this.downImage.on('pointerdown', () => this.onClick())

    this.scene.events.on(GAME_EVENTS.LEAVEROOM, () => this.reset())
    this.scene.events.on(GAME_EVENTS.JOINROOMFAILED, () => this.reset())
  }

  onClick(): void {
    if (this.image.visible) {
      this.scene.events.emit(GAME_EVENTS.JOINROOM)
      this.image.setVisible(false)
      this.image.disableInteractive()
      this.downImage.setVisible(true)
      this.downImage.setInteractive()
    } else if (this.downImage.visible) {
      this.scene.events.emit(GAME_EVENTS.LEAVEROOM)
      this.reset()
    }
  }

  reset() {
    this.downImage.setVisible(false)
    this.downImage.disableInteractive()
    this.image.setVisible(true)
    this.image.clearTint()
    this.image.setInteractive()
  }
}

export default JoinLeaveButton
