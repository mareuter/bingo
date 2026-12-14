import { Scene } from 'phaser'
import StartGameButton from './toolbar/start-game-button'
import GameOptionsButton from './toolbar/game-options-button'
import ToneButton from './toolbar/tone-button'

class Toolbar {
  startGameButton: StartGameButton
  gameOptionsButton: GameOptionsButton
  toneButton: ToneButton

  constructor(
    scene: Scene,
    x: number,
    y: number,
    startDisabled: boolean = false,
    setOffsets: number[] | undefined = undefined,
  ) {
    const offsetX = 70
    if (setOffsets === undefined) {
      setOffsets = [x - offsetX, x, x + offsetX]
    }
    this.startGameButton = new StartGameButton(scene, setOffsets[0]!, y, startDisabled)
    this.gameOptionsButton = new GameOptionsButton(scene, setOffsets[1]!, y)
    this.toneButton = new ToneButton(scene, setOffsets[2]!, y)
  }
}

export default Toolbar
