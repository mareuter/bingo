import { Scene } from 'phaser'

class SceneInfo {
  width: number
  height: number
  centerWidth: number
  centerHeight: number
  quarterLeft: number
  quarterRight: number
  fifthLeft: number
  fifthRight: number

  constructor(scene: Scene) {
    this.width = +scene.sys.game.config.width
    this.height = +scene.sys.game.config.height
    this.centerWidth = this.width / 2
    this.centerHeight = this.height / 2
    this.quarterLeft = this.width / 4
    this.quarterRight = 3 * this.quarterLeft
    this.fifthLeft = this.width / 5
    this.fifthRight = 4 * this.fifthLeft
  }

  fractionalWidth(fraction: number): number {
    return fraction * this.width
  }
}

export default SceneInfo
