export interface Player {
  id: number
  name: string
  character: string
  color: string
  money: number
  position: number
  properties: number[]
  cards: Card[]
  isInJail: boolean
  jailTurns: number
  hasGetOutOfJailCard: boolean
  isBankrupt: boolean
  isAI: boolean
}

export interface Property {
  id: number
  name: string
  type: PropertyType
  price: number
  rent: number[]
  owner: number | null
  houses: number
  hotels: number
  mortgaged: boolean
  mortgageValue: number
  colorGroup: string
  position: number
}

export type PropertyType = 'street' | 'railroad' | 'utility' | 'tax' | 'chance' | 'communityChest' | 'go' | 'jail' | 'freeParking' | 'goToJail'

export interface Card {
  id: number
  type: 'chance' | 'communityChest'
  name: string
  description: string
  effect: CardEffect
  isUsed: boolean
}

export interface CardEffect {
  type: 'money' | 'move' | 'goToJail' | 'getOutOfJail' | 'payToAll' | 'collectFromAll' | 'moveToNearest' | 'repairProperty'
  amount?: number
  position?: number
  propertyType?: PropertyType
  housesCost?: number
  hotelsCost?: number
}

export interface Tile {
  id: number
  position: number
  type: PropertyType
  property?: Property
}

export interface GameConfig {
  playerCount: number
  aiCount: number
  startingMoney: number
}

export type GamePhase = 'start' | 'characterSelect' | 'playing' | 'gameOver'

export interface Dice {
  values: [number, number]
  isDouble: boolean
  doublesCount: number
}
