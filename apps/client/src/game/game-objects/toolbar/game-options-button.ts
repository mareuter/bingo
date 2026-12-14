import { Scene } from 'phaser'
import ToggleButton from '../../toggle-button'
import { GAME_EVENTS, GAME_KEYS } from '../../common'

class GameOptionsButton extends ToggleButton {
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y, 'game-options-button')

    this.scene.events.on(GAME_EVENTS.STARTNEWGAME, () => this.disable())
    this.scene.events.on(GAME_EVENTS.PLAYINGGAME, () => this.disable())
    this.scene.events.on(GAME_EVENTS.ENDGAME, () => this.enable())
  }

  onClick(): void {
    this.scene.scene.switch(GAME_KEYS.GAMEMENU, { bingoScene: this.scene.scene.key })
  }
}

export default GameOptionsButton
