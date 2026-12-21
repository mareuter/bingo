import Phaser, { AUTO, Scale, Types } from 'phaser'

import BootLoader from './scenes/bootloader'
import SoloBingo from './scenes/solo-bingo'
import CpuBingo from './scenes/cpu-bingo'
import MainMenu from './scenes/main-menu'
import Splash from './scenes/splash'
import GameMenu from './scenes/game-menu'
import MultiplayerBingo from './scenes/multiplayer-bingo'

const config: Types.Core.GameConfig = {
  type: AUTO,
  backgroundColor: '#222288',
  scale: {
    parent: 'game-container',
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
    width: 1024,
    height: 768,
  },
  pixelArt: true,
  dom: {
    createContainer: true,
  },
  scene: [BootLoader, Splash, MainMenu, GameMenu, SoloBingo, CpuBingo, MultiplayerBingo],
  // scene: [BootLoader, SoloBingo],
  // scene: [BootLoader, GameMenu],
}

const StartGame = (parent: string) => {
  return new Phaser.Game({ ...config, parent })
}

export default StartGame
