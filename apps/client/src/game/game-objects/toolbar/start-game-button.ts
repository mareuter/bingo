import { Scene } from 'phaser'
import ToggleButton from '../../toggle-button'
import { GAME_EVENTS } from '../../common'

class StartGameButton extends ToggleButton {
  constructor(scene: Scene, x: number, y: number, startDisabled: boolean = false) {
    super(scene, x, y, 'start-game-button')
    if (startDisabled) {
      this.disable()
    }

    this.scene.events.on(GAME_EVENTS.JOINROOM, () => this.enable())
    this.scene.events.on(GAME_EVENTS.STARTNEWGAME, () => this.disable())
    this.scene.events.on(GAME_EVENTS.PLAYINGGAME, () => this.disable())
    this.scene.events.on(GAME_EVENTS.ENDGAME, () => this.enable())
    this.scene.events.on(GAME_EVENTS.JOINROOMFAILED, () => this.disable())
    this.scene.events.on(GAME_EVENTS.LEAVEROOM, () => this.disable())
  }

  onClick(): void {
    this.scene.events.emit(GAME_EVENTS.STARTNEWGAME)
  }
}

export default StartGameButton
