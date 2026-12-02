import { Scene } from 'phaser'
import Toolbar from './toolbar'
import JoinLeaveButton from './toolbar/join-leave-button'
import NewCardsButton from './toolbar/new-cards-button'

class MultiplayerToolbar extends Toolbar {
  joinLeaveButton: JoinLeaveButton
  newCardsButton: NewCardsButton

  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y)
    const offsetX = 70
    this.joinLeaveButton = new JoinLeaveButton(scene, x - 3 * offsetX, y + 1)
    this.newCardsButton = new NewCardsButton(scene, x - 2 * offsetX, y - 2)
  }
}

export default MultiplayerToolbar
