import { GameObjects, Scene, Sound } from 'phaser'
import { Callbacks, Room } from '@colyseus/sdk'
import { client } from '../colyseus'

import MessagePanel from '../game-objects/message-panel'
import StatusPanel from '../game-objects/status-panel'
import MultiplayerToolbar from '../game-objects/multiplayer-toolbar'
import type BingoCard from '@repo/core/src/bingo-card'
import SceneInfo from '../scene-info'
import { GAMETYPES } from '@repo/core/src/game-types'
import { GAME_EVENTS, GAME_KEYS, REGISTRY_KEYS } from '../common'
import { GAME_TYPE_FONT } from '../font-configs'

import BingoBall from '@repo/core/src/bingo-ball'
import BingoCardSchema from '@repo/server/src/rooms/schema/BingoCardSchema'
import PlayerSchema from '@repo/server/src/rooms/schema/PlayerSchema'
import { BingoRoomState } from '@repo/server/src/rooms/schema/BingoRoomState'
import SchemaCardHolder from '../game-objects/schema-card-holder'
import Scoreboard from '../game-objects/scoreboard'
import { GAMESTATE } from '@repo/core/src/game-state'

class MultiplayerBingo extends Scene {
  #sceneInfo: SceneInfo
  statusPanel: StatusPanel
  toolbar: MultiplayerToolbar
  messagePanel: MessagePanel
  cardHolder: SchemaCardHolder | undefined
  scoreboard: Scoreboard
  gameType: GameObjects.Text
  cards: BingoCardSchema[]
  announceTone: Sound.NoAudioSound | Sound.HTML5AudioSound | Sound.WebAudioSound
  room: Room

  constructor() {
    super(GAME_KEYS.MULTIPLAYERBINGO)
  }

  init() {
    this.registry.set(REGISTRY_KEYS.NUMCARDS, 1)
    this.registry.set(REGISTRY_KEYS.PLAYTONE, true)
    this.registry.set(REGISTRY_KEYS.GAMETYPE, GAMETYPES.CLASSIC)
  }

  async create() {
    this.#sceneInfo = new SceneInfo(this)
    this.add.image(this.#sceneInfo.centerWidth, this.#sceneInfo.centerHeight, 'background')
    this.announceTone = this.sound.add('tone')

    this.toolbar = new MultiplayerToolbar(this, this.#sceneInfo.centerWidth, 35)
    this.statusPanel = new StatusPanel(this, this.#sceneInfo.centerWidth, 190)
    this.messagePanel = new MessagePanel(this, this.#sceneInfo.centerWidth, 335)
    this.scoreboard = new Scoreboard(this, this.#sceneInfo.centerWidth, 745)
    this.gameType = this.add
      .text(
        this.#sceneInfo.fractionalWidth(1 / 8),
        35,
        this.registry.get(REGISTRY_KEYS.GAMETYPE),
        GAME_TYPE_FONT.toPhaserFontConfig(),
      )
      .setOrigin(0.5)

    this.events.on(GAME_EVENTS.NEWCARDS, this.newCards, this)
    this.events.on(GAME_EVENTS.STARTNEWGAME, this.startNewGame, this)
    this.events.on(GAME_EVENTS.HAVEMPWINNINGCARD, this.haveWinningCard, this)
    this.events.on(GAME_EVENTS.JOINROOM, this.joinRoom, this)
    this.events.on(GAME_EVENTS.LEAVEROOM, this.leaveRoom, this)

    this.registry.events.on(
      'changedata',
      (_parent: object, key: string, _value: number) => {
        if (key === REGISTRY_KEYS.GAMETYPE) {
          const gameType = this.registry.get(REGISTRY_KEYS.GAMETYPE)
          if (this.room !== undefined) {
            this.room.send('setGameType', gameType)
          } else {
            this.gameType.text = gameType
          }
        }
      },
      this,
    )
  }

  private createCardHolder() {
    this.cardHolder = new SchemaCardHolder(this, this.#sceneInfo.width, this.cards)
  }

  private closeGame() {
    this.statusPanel.clear()
    if (this.cardHolder !== undefined) {
      this.cardHolder.destroy()
    }
    this.scoreboard.clear()
  }

  endGameAndReset() {
    this.statusPanel.gameOver()
    this.statusPanel.resetDisplay()
    this.cardHolder!.clear()
    this.cardHolder!.deactivate()
    this.events.emit(GAME_EVENTS.ENDGAME)
  }

  haveWinningCard(card: BingoCard) {
    console.log(`CC: Sending winning card`)
    this.room.send('haveWinningCard', card.getSignature())
  }

  async joinRoom() {
    try {
      this.room = await client.joinOrCreate(
        'bingo_room',
        {
          numberOfCards: this.registry.get(REGISTRY_KEYS.NUMCARDS),
          gameType: this.registry.get(REGISTRY_KEYS.GAMETYPE),
        },
        BingoRoomState,
      )
      console.log('VV1')
    } catch (e) {
      console.log(`Cannot connect: ${e}`)
      await this.messagePanel.setAndClear('Joining Bing Room Failed!', 1000)
      this.events.emit(GAME_EVENTS.JOINROOMFAILED)
      return
    }

    this.room.onMessage('gameMessage', (message) => {
      console.log('L: ', message)
      this.messagePanel.setAndClear(message, 1500)
    })

    this.room.onLeave((code) => {
      console.log(`T: ${code}`)
      this.events.emit(GAME_EVENTS.ENDGAME)
      this.events.emit(GAME_EVENTS.LEAVEROOM)
      this.closeGame()
      console.log('Exiting room.onLeave')
    })

    const callbacks = Callbacks.get(this.room)

    callbacks.listen('gameState', (currentState, previousState) => {
      console.log(`T: ${previousState}, ${currentState}`)
      switch (currentState) {
        case GAMESTATE.PLAYING:
          this.cardHolder!.activate()
          this.events.emit(GAME_EVENTS.PLAYINGGAME)
          break
        case GAMESTATE.CHECKINGCARD:
          this.cardHolder!.deactivate()
          break
        case GAMESTATE.GAMEOVER:
          this.endGameAndReset()
          break
        default:
          console.log(`T1: Game state: ${currentState}`)
      }
    })

    callbacks.onAdd('players', (player, sessionId) => {
      console.log('Player joined:', (player as PlayerSchema).sessionId, sessionId)

      // Listen for changes on nested properties
      callbacks.listen(player, 'cards' as never, (currentCards, _) => {
        if (currentCards !== undefined) {
          console.log(`In cards: ${currentCards}`)
          this.cards = currentCards
          this.showCards()
          this.cardHolder!.deactivate()
        }
      })
    })

    callbacks.listen('currentBingoBall', (currentBall, _) => {
      // console.log(`D: ${currentBall}`)
      if (currentBall !== undefined) {
        const bb = new BingoBall(currentBall)
        // console.log("K: ", bb)
        this.statusPanel.updateStatus(bb)
      }
    })

    // callbacks.onChange('gameType.name', (g1, g2) => {
    //   console.log(`X1: ${g1}, ${g2}`)
    // })
    callbacks.listen('gameType', (currentGameType, _) => {
      console.log(`X2: ${currentGameType}`)
      this.gameType.text = currentGameType
    })

    callbacks.onChange('scores', (key1, value1) => {
      console.log(`M: ${key1}, ${value1}`)
      if (value1 !== undefined) {
        this.scoreboard.update(key1 as string, value1 as number)
      }
    })
    callbacks.onRemove('scores', (value2, key2) => {
      console.log(`MM: ${key2}, ${value2}`)
      this.scoreboard.remove(key2 as string, value2 as number)
    })
    console.log(`H: ${this.room.name}`)
  }

  async leaveRoom() {
    console.log('In leaveRoom')
    await this.room.leave(true)
    this.closeGame()
  }

  private newCards() {
    if (this.room !== undefined) {
      this.room.send('getCards', this.registry.get(REGISTRY_KEYS.NUMCARDS))
    }
  }

  private showCards() {
    if (this.cardHolder === undefined) {
      this.createCardHolder()
    } else {
      this.cardHolder.destroy()
      this.createCardHolder()
    }
  }

  startNewGame(noSignal: boolean = true) {
    console.log(`In startNewGame function: ${noSignal}`)
    this.statusPanel.clear()
    if (noSignal) {
      this.room.send('ready')
    } else {
      this.events.emit(GAME_EVENTS.STARTNEWGAME)
    }
  }
}

export default MultiplayerBingo
