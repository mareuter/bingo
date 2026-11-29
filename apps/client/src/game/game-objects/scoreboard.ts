import { GameObjects, Scene } from 'phaser'
import { SCORE_PANEL_FONT } from '../font-configs'
import { sortScores } from '@repo/core/src/helpers'

class Scoreboard {
  scene: Scene
  scoreText: GameObjects.Text

  constructor(scene: Scene, x: number, y: number) {
    this.scene = scene
    this.scoreText = this.scene.add.text(x, y, '', SCORE_PANEL_FONT.toPhaserFontConfig()).setOrigin(0, 0.5)
  }

  // update(scores: Map<string, number>) {
  //     let scoreline = ""
  //     const sortedMap = sortScores(scores)
  //     sortedMap.forEach((score: number, name: string) => {
  //         scoreline += `${name}:   ${score}  `
  //     })
  //     this.scoreText.text = scoreline.trim()
  // }
  update(scores: string) {
    this.scoreText.text = scores
  }
}

export default Scoreboard
