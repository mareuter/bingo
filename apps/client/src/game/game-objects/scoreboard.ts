import { GameObjects, Scene } from 'phaser'
import { SCORE_PANEL_FONT } from '../font-configs'
import { sortScores } from '@repo/core/src/helpers'

class Scoreboard {
  scene: Scene
  scoreText: GameObjects.Text
  scores: Map<string, number>

  constructor(scene: Scene, x: number, y: number) {
    this.scene = scene
    this.scores = new Map<string, number>()
    this.scoreText = this.scene.add.text(x, y, '', SCORE_PANEL_FONT.toPhaserFontConfig()).setOrigin(0, 0.5)
  }

  private showScores() {
    this.scores = sortScores(this.scores)
    let scoreline = ''
    this.scores.forEach((score: number, name: string) => {
      scoreline += `${name}:   ${score}  `
    })
    this.scoreText.text = scoreline
  }

  clear() {
    this.scoreText.text = ''
  }

  remove(playerName: string, _score: number) {
    this.scores.delete(playerName)
    this.showScores()
  }

  update(playerName: string, score: number) {
    this.scores.set(playerName, score)
    this.showScores()
  }
}

export default Scoreboard
