export const NUMBER_PANEL_HIGHLIGHT_COLOR = 0xff8000
export const NUMBER_PANEL_FILL_COLOR = 0xffffe6

export const TOOLBAR_BUTTON_HOVER_TINT = 0x777777
export const TOOLBAR_BUTTON_DISABLE_ALPHA = 0.6
export const TOOLBAR_BUTTON_DISABLE_TINT = 0xffffff

export const MENUOPTION_BUTTON_HOVER_TINT = 0xaaaaaa

export const GAME_KEYS = {
  BOOTLOADER: 'BootLoader',
  SPLASH: 'Splash',
  MAINMENU: 'MainMenu',
  SOLOBINGO: 'SoloBingo',
  CPUBINGO: 'CpuBingo',
  MULTIPLAYERBINGO: 'MultiplayerBingo',
  GAMEMENU: 'GameMenu',
}

export const REGISTRY_KEYS = {
  GAMETYPE: 'gameType',
  NUMCARDS: 'numCards',
  PLAYTONE: 'playTone',
  PLAYERSCORE: 'playerScore',
  CPUSCORE: 'cpuScore',
}

export type SceneData = {
  bingoScene: string
}

export const GAME_EVENTS = {
  ANNOUNCEBALL: 'announceBall',
  BINGOIWON: 'bingoIWon!',
  ENDGAME: 'endGame',
  HANDLEWINNINGCARD: 'handleWinningCard',
  HAVEMPWINNINGCARD: 'haveMpWinningCard',
  HAVEWINNINGCARD: 'haveWinningCard',
  JOINROOM: 'joinRoom',
  JOINROOMFAILED: 'joinRoomFailed',
  LEAVEROOM: 'leaveRoom',
  NEWCARDS: 'newCards',
  PLAYINGGAME: 'playingGame',
  STARTNEWGAME: 'startNewGame',
}
