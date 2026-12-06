import { Scene } from 'phaser'
import Toolbar from './toolbar'
import JoinLeaveButton from './toolbar/join-leave-button'
import NewCardsButton from './toolbar/new-cards-button'

const OFFSETX = 70

class MultiplayerToolbar extends Toolbar {
  joinLeaveButton: JoinLeaveButton
  newCardsButton: NewCardsButton

  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y, true, [x, x + OFFSETX, x + 2 * OFFSETX])
    this.joinLeaveButton = new JoinLeaveButton(scene, x - 2 * OFFSETX, y + 1)
    this.newCardsButton = new NewCardsButton(scene, x - OFFSETX, y - 2)
  }
}

export default MultiplayerToolbar
