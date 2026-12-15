import { Room, Client, Delayed, validate } from 'colyseus'
import { StateView } from '@colyseus/schema'
import { z } from 'zod'
import { BingoRoomState } from './schema/BingoRoomState'
import PlayerSchema from './schema/PlayerSchema'
import type { CreateOptions, GameOptions } from './RoomOptions'
import GameLeader from '@repo/core/src/game-leader'
import RandomBag from '@repo/core/src/random-bag'
import BingoCard from '@repo/core/src/bingo-card'
import { MAX_WOLF_CRIES } from '@repo/core/src/constants'
import BingoCardSchema from './schema/BingoCardSchema'
import { GAMETYPES } from '@repo/core/src/game-types'
import BingoBall from '@repo/core/src/bingo-ball'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class BingoRoom extends Room<{ state: BingoRoomState }> {
  maxClients = 4
  state = new BingoRoomState()
  startGameTimeout = 0
  startGameDelay!: Delayed
  ballCallInterval = 0
  ballCallDelay!: Delayed
  gameLeader?: GameLeader
  bingoCards = new Map<string, BingoCard[]>()

  messages = {
    ready: (client: Client, _message: boolean) => {
      console.log(`AA: ${this.gameLeader?.isWaiting()}`)
      if (!this.gameLeader?.isWaiting()) {
        console.log('Z')
        this.gameLeader?.waiting()
        this.state.gameState = this.gameLeader!.gameState
        this.broadcast('gameMessage', `Game starts in ${this.startGameTimeout} seconds`)
        console.log(`E: ${this.state.gameType}`)
        this.startGameDelay = this.clock.setTimeout(() => this.startGame(), this.startGameTimeout * 1000)
      } else {
        const remaining = (this.startGameTimeout * 1000 - this.startGameDelay.elapsedTime) / 1000
        client.send('gameMessage', `Game starting in ${remaining} seconds!`)
      }
    },
    getCards: validate(z.number().gt(0).lte(3), (client: Client, message: number) => {
      this.getCards(client, message)
    }),
    haveWinningCard: validate(z.uuid(), (client: Client, message: string) => {
      const player = this.findPlayerBySession(client.sessionId)
      if (player === null) {
        return
      }
      this.handleWinningCard(player, message)
      if (player.needsDisconnection) {
        client.send('gameMessage', 'You have been kicked out for crying Wolf too many times!')
        client.leave(4011, 'WOLFCRIER')
      }
    }),
    setGameType: validate(z.enum(GAMETYPES), (client: Client, gameType: string) => {
      this.handleGameType(client, gameType)
    }),
  }

  onCreate({ startGameTimeout = 10, ballCallInterval = 3, bagOfBalls = undefined }: CreateOptions) {
    /**
     * Called when a new room is created.
     */
    if (bagOfBalls === undefined) {
      bagOfBalls = new RandomBag()
    }
    this.autoDispose = false
    this.gameLeader = new GameLeader(bagOfBalls, true)
    console.log(`S: ${startGameTimeout}`)
    this.startGameTimeout = startGameTimeout
    this.ballCallInterval = ballCallInterval
    for (let i = 0; i < this.maxClients; i++) {
      this.createCpuPlayer(i)
    }
    this.clock.start()
    console.log('PA')
  }

  onJoin(client: Client, { numberOfCards = 1, gameType = GAMETYPES.CLASSIC }: GameOptions) {
    /**
     * Called when a client joins the room.
     */
    console.log(client.sessionId, 'joined!')
    const oldCpuPlayer = this.findCpuSeat()
    console.log(`QQQ1: ${this.state.scores.size}`)
    if (!oldCpuPlayer) return
    console.log(`QQ: ${oldCpuPlayer.name()}`)
    this.bingoCards.delete(oldCpuPlayer.sessionId)
    this.state.scores.delete(oldCpuPlayer.name())
    console.log(`QQQ2: ${this.state.scores.size}`)
    oldCpuPlayer.isCpu = false
    oldCpuPlayer.sessionId = client.sessionId
    this.setPlayerCards(oldCpuPlayer, numberOfCards)
    this.state.scores.set(oldCpuPlayer.name(), oldCpuPlayer.score)
    console.log(`QQQ3: ${this.state.scores.size}`)
    client.send('gameMessage', 'You joined.')
    this.broadcast('gameMessage', `${oldCpuPlayer.name()} joined.`, { except: client })
    client.view = new StateView()
    client.view.add(oldCpuPlayer)

    const numHumans = this.numberOfHumans()
    if (numHumans === this.maxClients) {
      this.lock()
    }
    this.handleGameType(client, gameType)
  }

  onLeave(client: Client, code: number) {
    /**
     * Called when a client leaves the room.
     */
    let state = 'left'
    if (code === 4011) {
      state = 'kicked out!'
    }
    console.log(client.sessionId, state, code)
    const p = this.findPlayerBySession(client.sessionId)
    if (p !== null) {
      const seat = p.seat.toString()
      this.state.players.delete(seat)
      this.state.scores.delete(p.name())
      this.bingoCards.delete(client.sessionId)
      this.createCpuPlayer(p.seat)
    }
  }

  onDispose() {
    /**
     * Called when the room is disposed.
     */
    console.log('room', this.roomId, 'disposing...')
  }

  onUncaughtException(err: Error, methodName: string) {
    console.error('An error ocurred in', methodName, ':', err)
  }

  private async announceBall() {
    const bb = this.gameLeader!.announceBall()
    console.log(`E: ${bb.toString()}`)
    this.state.currentBingoBall = bb.number
    if (this.gameLeader!.isGameOver()) {
      this.ballCallDelay.clear()
      this.setGameOverBall()
      this.state.gameState = this.gameLeader!.gameState
      console.log(`ZZZ5: ${this.state.gameState}`)
      this.broadcast('gameMessage', 'Game Over!')
      await sleep(2000)
      this.broadcast('gameMessage', 'Nobody Won!')
      this.resetGame()
    } else {
      this.checkCpuCards()
    }
  }

  private async checkCpuCards() {
    const cpuPlayers: PlayerSchema[] = []
    for (const player of this.state.players.values()) {
      if (player.isCpu) {
        cpuPlayers.push(player)
      }
    }
    if (cpuPlayers.length) {
      try {
        await Promise.all(cpuPlayers.map(this.checkCpuPlayerCards.bind(this)))
      } catch (err) {
        console.log(`JJJ3: ${(err as Error).message}`)
      }
    }
  }

  private async checkCpuPlayerCards(player: PlayerSchema) {
    console.log(`CC: ${player.sessionId}`)
    const cards = this.bingoCards.get(player.sessionId)!
    const delay = Math.floor(Math.random() * (700 - 300 + 1)) + 300
    for (const card of cards) {
      if (this.gameLeader!.verify(card, this.state.gameType)) {
        console.log(`${player.name()} has Bingo!, waiting ${delay} ms`)
        await sleep(delay)
        this.handleWinningCard(player, card.getSignature()!)
        break
      }
    }
  }

  private createCpuPlayer(seat: number) {
    const p = new PlayerSchema()
    p.seat = seat
    p.sessionId = `Cpu${seat}`
    p.isCpu = true
    const seatStr = seat.toString()
    this.state.players.set(seatStr, p)
    this.state.scores.set(p.name(), p.score)
    this.bingoCards.set(p.sessionId, [])
    const numCards = Math.floor(Math.random() * 3) + 1
    this.setPlayerCards(p, numCards)
  }

  private findCpuSeat(): PlayerSchema | null {
    let found: PlayerSchema | null = null
    this.state.players.forEach((player: PlayerSchema) => {
      if (player.isCpu && found === null) found = player
    })
    return found
  }

  private findPlayerBySession(sessionId: string): PlayerSchema | null {
    let found: PlayerSchema | null = null
    this.state.players.forEach((p: PlayerSchema) => {
      if (p.sessionId === sessionId) found = p
    })
    return found
  }

  private getPlayerBySeat(seatIndex: number): PlayerSchema {
    return this.state.players.get(String(seatIndex))!
  }

  private getCards(c: Client, nc: number) {
    const player = this.findPlayerBySession(c.sessionId)
    if (player === null) {
      return
    }
    this.setPlayerCards(player, nc)
    c.view?.add(player)
  }

  private handleGameType(client: Client, name: string) {
    const p = this.findPlayerBySession(client.sessionId)
    if (this.state.playerId === undefined) {
      if (p !== null) {
        this.state.playerId = p.name()
        this.state.gameType = name
      }
    } else {
      if (p !== null && this.state.playerId === p.name()) {
        this.state.gameType = name
      } else {
        client.send('gameMessage', `Game type already set: ${this.state.gameType}`)
      }
    }
  }

  private async handleWinningCard(player: PlayerSchema, id: string) {
    if (this.gameLeader!.isWaiting()) {
      return
    }
    console.log(`K: ${player.name()}, ${id}`)
    if (this.gameLeader!.isCheckingCard()) {
      console.log('Already have possible winning card.')
      return
    }
    this.gameLeader!.checkingCard()
    this.state.gameState = this.gameLeader!.gameState
    console.log(`ZZZ4: ${this.state.gameState}`)
    this.ballCallDelay.pause()
    const card = this.bingoCards.get(player.sessionId)!.find((u) => u.getSignature() === id)
    if (card === undefined) {
      this.handleWolfCry(player)
    } else {
      if (this.gameLeader!.verify(card, this.state.gameType)) {
        this.broadcast('gameMessage', `${player.name()} won!!!`)
        await sleep(2000)
        this.broadcast('gameMessage', 'Game Over!')
        this.setGameOverBall()
        this.gameLeader!.gameOver()
        this.state.gameState = this.gameLeader!.gameState
        await sleep(1500)
        player.incrementScore()
        this.state.scores.set(player.name(), player.score)
        this.resetGame()
        return
      } else {
        this.handleWolfCry(player)
      }
    }
    this.ballCallDelay.resume()
    this.gameLeader!.resumeGame()
    this.state.gameState = this.gameLeader!.gameState
    console.log(`ZZZ3: ${this.state.gameState}`)
  }

  private handleWolfCry(p: PlayerSchema) {
    const pStr = p.name()
    this.broadcast('gameMessage', `${pStr} cried Wolf!!`)
    p.wolfCries++
    const diff = MAX_WOLF_CRIES - p.wolfCries
    if (diff > 0) {
      this.broadcast('gameMessage', `${pStr} has ${diff} Wolf cries left and then will be kicked out.`)
    } else {
      this.broadcast('gameMessage', `${pStr} will be kicked out.`)
      p.needsDisconnection = true
    }
  }

  private numberOfHumans(): number {
    let numHuman = 0
    for (const p of this.state.players.values()) {
      if (!p.isCpu) {
        numHuman++
      }
    }
    return numHuman
  }

  private resetGame() {
    console.log('II')
    this.ballCallDelay.clear()
    this.state.playerId = undefined
    this.gameLeader!.reset(true)
    console.log(`ZZZ1: ${this.gameLeader!.gameState}`)
    this.state.gameState = this.gameLeader!.gameState
    this.resetWolfCries()
    console.log('III')
    this.unlock()
  }

  private resetWolfCries() {
    this.state.players.forEach((p: PlayerSchema) => {
      if (!p.isCpu) {
        p.wolfCries = 0
      }
    })
  }

  private setGameOverBall() {
    this.state.currentBingoBall = BingoBall.GAME_OVER
  }

  private setPlayerCards(p: PlayerSchema, n: number) {
    this.bingoCards.set(p.sessionId, [])
    p.cards.clear()
    console.log(`Q: ${p.sessionId}, ${n}`)
    for (let i = 0; i < n; i++) {
      const c = new BingoCard()
      this.gameLeader!.signCard(c)
      this.bingoCards.get(p.sessionId)?.push(c)
      console.log('R')
      const bcs = new BingoCardSchema()
      bcs.signature = c.getSignature()!
      bcs.values = c.toString()
      p.cards.push(bcs)
    }
  }

  private startGame() {
    console.log('ZZ')
    this.gameLeader!.resumeGame()
    this.state.gameState = this.gameLeader!.gameState
    console.log(`ZZZ2: ${this.state.gameState}`)
    this.lock()
    this.broadcast('gameMessage', 'Game starts now!')
    this.ballCallDelay = this.clock.setInterval(() => this.announceBall(), this.ballCallInterval * 1000)
  }
}
