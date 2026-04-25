import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Player, Property, Card, Tile, GameConfig, Dice } from '@/types'
import { createPlayers, createBoard, createCards } from '@/utils/gameInitializer'

export const useGameStore = defineStore('game', () => {
  const gameConfig = ref<GameConfig>({
    playerCount: 2,
    aiCount: 0,
    startingMoney: 1500
  })

  const players = ref<Player[]>([])
  const currentPlayerIndex = ref(0)
  const currentTurn = ref(1)
  const board = ref<Tile[]>([])
  const chanceCards = ref<Card[]>([])
  const communityChestCards = ref<Card[]>([])
  const dice = ref<Dice>({
    values: [1, 1],
    isDouble: false,
    doublesCount: 0
  })
  const gameMessage = ref('')
  const isGameOver = ref(false)
  const winner = ref<Player | null>(null)

  const currentPlayer = computed(() => players.value[currentPlayerIndex.value])
  
  const activePlayers = computed(() => 
    players.value.filter(p => !p.isBankrupt)
  )

  const initializeGame = () => {
    board.value = createBoard()
    chanceCards.value = createCards('chance')
    communityChestCards.value = createCards('communityChest')
    gameMessage.value = '游戏开始！'
    isGameOver.value = false
    winner.value = null
  }

  const createNewPlayers = (playerNames: string[], aiCount: number) => {
    players.value = createPlayers(
      playerNames, 
      aiCount, 
      gameConfig.value.startingMoney
    )
    currentPlayerIndex.value = 0
    currentTurn.value = 1
  }

  const rollDice = (): Dice => {
    const die1 = Math.floor(Math.random() * 6) + 1
    const die2 = Math.floor(Math.random() * 6) + 1
    const isDouble = die1 === die2
    const doublesCount = isDouble ? dice.value.doublesCount + 1 : 0
    
    dice.value = {
      values: [die1, die2],
      isDouble,
      doublesCount
    }
    
    return dice.value
  }

  const movePlayer = (steps: number) => {
    if (!currentPlayer.value) return
    
    const newPosition = (currentPlayer.value.position + steps) % board.value.length
    
    if (newPosition < currentPlayer.value.position) {
      currentPlayer.value.money += 200
      gameMessage.value = `${currentPlayer.value.name} 经过起点，获得 200 元！`
    }
    
    currentPlayer.value.position = newPosition
  }

  const moveToPosition = (position: number, collectSalary: boolean = true) => {
    if (!currentPlayer.value) return
    
    const currentPos = currentPlayer.value.position
    
    if (collectSalary && position < currentPos) {
      currentPlayer.value.money += 200
      gameMessage.value = `${currentPlayer.value.name} 经过起点，获得 200 元！`
    }
    
    currentPlayer.value.position = position
  }

  const nextPlayer = () => {
    let nextIndex = (currentPlayerIndex.value + 1) % players.value.length
    
    while (players.value[nextIndex].isBankrupt) {
      nextIndex = (nextIndex + 1) % players.value.length
    }
    
    currentPlayerIndex.value = nextIndex
    
    if (nextIndex === 0) {
      currentTurn.value++
    }
    
    dice.value.doublesCount = 0
  }

  const buyProperty = (propertyId: number): boolean => {
    if (!currentPlayer.value) return false
    
    const property = board.value[propertyId].property
    if (!property || property.owner !== null) return false
    
    if (currentPlayer.value.money < property.price) return false
    
    currentPlayer.value.money -= property.price
    property.owner = currentPlayer.value.id
    currentPlayer.value.properties.push(propertyId)
    
    gameMessage.value = `${currentPlayer.value.name} 购买了 ${property.name}，花费 ${property.price} 元！`
    
    return true
  }

  const payRent = (propertyId: number): boolean => {
    const property = board.value[propertyId].property
    if (!property || property.owner === null || property.mortgaged) return false
    
    const renter = currentPlayer.value
    const owner = players.value.find(p => p.id === property.owner)
    
    if (!owner || renter.id === owner.id) return false
    
    let rent = 0
    
    if (property.type === 'street') {
      const houseCount = property.houses
      rent = property.rent[houseCount]
      
      if (houseCount === 0) {
        const sameColorProperties = board.value.filter(
          t => t.property?.colorGroup === property.colorGroup
        )
        const ownerOwnsAll = sameColorProperties.every(
          t => t.property?.owner === owner.id
        )
        if (ownerOwnsAll) {
          rent *= 2
        }
      }
    } else if (property.type === 'railroad') {
      const ownedRailroads = owner.properties.filter(
        id => board.value[id].property?.type === 'railroad'
      ).length
      rent = 25 * Math.pow(2, ownedRailroads - 1)
    } else if (property.type === 'utility') {
      const diceValue = dice.value.values.reduce((a, b) => a + b, 0)
      const ownedUtilities = owner.properties.filter(
        id => board.value[id].property?.type === 'utility'
      ).length
      rent = diceValue * (ownedUtilities === 1 ? 4 : 10)
    }
    
    if (renter.money < rent) {
      gameMessage.value = `${renter.name} 无力支付租金，即将破产！`
      return false
    }
    
    renter.money -= rent
    owner.money += rent
    
    gameMessage.value = `${renter.name} 支付给 ${owner.name} 租金 ${rent} 元！`
    
    return true
  }

  const addHouse = (propertyId: number): boolean => {
    const property = board.value[propertyId].property
    if (!property || property.type !== 'street') return false
    if (property.owner !== currentPlayer.value?.id) return false
    if (property.houses >= 4 && property.hotels >= 1) return false
    
    const sameColorProperties = board.value.filter(
      t => t.property?.colorGroup === property.colorGroup
    )
    const ownerOwnsAll = sameColorProperties.every(
      t => t.property?.owner === currentPlayer.value?.id
    )
    if (!ownerOwnsAll) {
      gameMessage.value = '你需要拥有同一颜色组的所有地产才能建造！'
      return false
    }
    
    const minHouses = Math.min(
      ...sameColorProperties.map(t => t.property?.houses || 0)
    )
    if (property.houses > minHouses) {
      gameMessage.value = '你需要均匀建造房屋！'
      return false
    }
    
    if (property.houses === 4) {
      const hotelPrice = property.price
      if (currentPlayer.value.money < hotelPrice) {
        gameMessage.value = '资金不足，无法建造酒店！'
        return false
      }
      
      currentPlayer.value.money -= hotelPrice
      property.houses = 0
      property.hotels = 1
      gameMessage.value = `${currentPlayer.value.name} 在 ${property.name} 建造了酒店！`
    } else {
      const housePrice = property.price
      if (currentPlayer.value.money < housePrice) {
        gameMessage.value = '资金不足，无法建造房屋！'
        return false
      }
      
      currentPlayer.value.money -= housePrice
      property.houses++
      gameMessage.value = `${currentPlayer.value.name} 在 ${property.name} 建造了房屋！`
    }
    
    return true
  }

  const mortgageProperty = (propertyId: number): boolean => {
    const property = board.value[propertyId].property
    if (!property) return false
    if (property.owner !== currentPlayer.value?.id) return false
    if (property.mortgaged) return false
    if (property.houses > 0 || property.hotels > 0) {
      gameMessage.value = '你需要先出售房屋才能抵押！'
      return false
    }
    
    property.mortgaged = true
    currentPlayer.value.money += property.mortgageValue
    
    gameMessage.value = `${currentPlayer.value.name} 抵押了 ${property.name}，获得 ${property.mortgageValue} 元！`
    
    return true
  }

  const redeemProperty = (propertyId: number): boolean => {
    const property = board.value[propertyId].property
    if (!property) return false
    if (property.owner !== currentPlayer.value?.id) return false
    if (!property.mortgaged) return false
    
    const redeemCost = Math.floor(property.mortgageValue * 1.1)
    if (currentPlayer.value.money < redeemCost) {
      gameMessage.value = '资金不足，无法赎回！'
      return false
    }
    
    property.mortgaged = false
    currentPlayer.value.money -= redeemCost
    
    gameMessage.value = `${currentPlayer.value.name} 赎回了 ${property.name}，支付 ${redeemCost} 元！`
    
    return true
  }

  const goToJail = () => {
    if (!currentPlayer.value) return
    
    currentPlayer.value.isInJail = true
    currentPlayer.value.jailTurns = 3
    moveToPosition(10, false)
    
    gameMessage.value = `${currentPlayer.value.name} 被送进了监狱！`
  }

  const useGetOutOfJailCard = () => {
    if (!currentPlayer.value) return false
    if (!currentPlayer.value.hasGetOutOfJailCard) return false
    
    currentPlayer.value.hasGetOutOfJailCard = false
    currentPlayer.value.isInJail = false
    currentPlayer.value.jailTurns = 0
    
    gameMessage.value = `${currentPlayer.value.name} 使用了出狱卡！`
    
    return true
  }

  const payBail = () => {
    if (!currentPlayer.value) return false
    
    const bail = 50
    if (currentPlayer.value.money < bail) {
      gameMessage.value = '资金不足，无法支付保释金！'
      return false
    }
    
    currentPlayer.value.money -= bail
    currentPlayer.value.isInJail = false
    currentPlayer.value.jailTurns = 0
    
    gameMessage.value = `${currentPlayer.value.name} 支付了 50 元保释金出狱！`
    
    return true
  }

  const drawChanceCard = (): Card => {
    const card = chanceCards.value.shift()!
    chanceCards.value.push(card)
    return card
  }

  const drawCommunityChestCard = (): Card => {
    const card = communityChestCards.value.shift()!
    communityChestCards.value.push(card)
    return card
  }

  const executeCardEffect = (card: Card) => {
    if (!currentPlayer.value) return
    
    const effect = card.effect
    
    switch (effect.type) {
      case 'money':
        if (effect.amount) {
          currentPlayer.value.money += effect.amount
          gameMessage.value = effect.amount > 0 
            ? `${currentPlayer.value.name} 获得 ${effect.amount} 元！`
            : `${currentPlayer.value.name} 支付 ${-effect.amount} 元！`
        }
        break
      case 'move':
        if (effect.position !== undefined) {
          moveToPosition(effect.position)
          gameMessage.value = `${currentPlayer.value.name} 移动到 ${board.value[effect.position].property?.name || '指定位置'}！`
        }
        break
      case 'goToJail':
        goToJail()
        break
      case 'getOutOfJail':
        currentPlayer.value.hasGetOutOfJailCard = true
        gameMessage.value = `${currentPlayer.value.name} 获得了出狱卡！`
        break
      case 'payToAll':
        if (effect.amount) {
          const amountPerPlayer = effect.amount
          const totalAmount = amountPerPlayer * (activePlayers.value.length - 1)
          
          if (currentPlayer.value.money < totalAmount) {
            gameMessage.value = `${currentPlayer.value.name} 无力支付，即将破产！`
            return
          }
          
          currentPlayer.value.money -= totalAmount
          activePlayers.value.forEach(p => {
            if (p.id !== currentPlayer.value!.id) {
              p.money += amountPerPlayer
            }
          })
          
          gameMessage.value = `${currentPlayer.value.name} 向每位玩家支付 ${amountPerPlayer} 元！`
        }
        break
      case 'collectFromAll':
        if (effect.amount) {
          const amountPerPlayer = effect.amount
          const totalAmount = amountPerPlayer * (activePlayers.value.length - 1)
          
          currentPlayer.value.money += totalAmount
          activePlayers.value.forEach(p => {
            if (p.id !== currentPlayer.value!.id) {
              p.money -= amountPerPlayer
            }
          })
          
          gameMessage.value = `${currentPlayer.value.name} 从每位玩家获得 ${amountPerPlayer} 元！`
        }
        break
      case 'moveToNearest':
        if (effect.propertyType) {
          const currentPos = currentPlayer.value.position
          let nearestPos = -1
          let minDistance = Infinity
          
          board.value.forEach((tile, index) => {
            if (tile.type === effect.propertyType) {
              let distance = index - currentPos
              if (distance < 0) distance += board.value.length
              
              if (distance < minDistance) {
                minDistance = distance
                nearestPos = index
              }
            }
          })
          
          if (nearestPos !== -1) {
            if (nearestPos < currentPos) {
              currentPlayer.value.money += 200
              gameMessage.value = `${currentPlayer.value.name} 经过起点，获得 200 元！`
            }
            currentPlayer.value.position = nearestPos
            gameMessage.value = `${currentPlayer.value.name} 移动到最近的 ${board.value[nearestPos].property?.name}！`
          }
        }
        break
      case 'repairProperty':
        if (effect.housesCost && effect.hotelsCost) {
          let totalCost = 0
          
          currentPlayer.value.properties.forEach(propId => {
            const property = board.value[propId].property
            if (property) {
              totalCost += property.houses * effect.housesCost
              totalCost += property.hotels * effect.hotelsCost
            }
          })
          
          if (currentPlayer.value.money < totalCost) {
            gameMessage.value = `${currentPlayer.value.name} 无力支付维修费，即将破产！`
            return
          }
          
          currentPlayer.value.money -= totalCost
          gameMessage.value = `${currentPlayer.value.name} 支付了 ${totalCost} 元维修费！`
        }
        break
    }
  }

  const checkBankruptcy = (): boolean => {
    if (!currentPlayer.value) return false
    
    if (currentPlayer.value.money < 0) {
      currentPlayer.value.isBankrupt = true
      
      currentPlayer.value.properties.forEach(propId => {
        const property = board.value[propId].property
        if (property) {
          property.owner = null
          property.houses = 0
          property.hotels = 0
          property.mortgaged = false
        }
      })
      
      currentPlayer.value.properties = []
      
      gameMessage.value = `${currentPlayer.value.name} 破产了！`
      
      const remainingPlayers = activePlayers.value
      if (remainingPlayers.length === 1) {
        isGameOver.value = true
        winner.value = remainingPlayers[0]
        gameMessage.value = `游戏结束！${winner.value.name} 获胜！`
      }
      
      return true
    }
    
    return false
  }

  const resetGame = () => {
    gameConfig.value = {
      playerCount: 2,
      aiCount: 0,
      startingMoney: 1500
    }
    players.value = []
    currentPlayerIndex.value = 0
    currentTurn.value = 1
    board.value = []
    chanceCards.value = []
    communityChestCards.value = []
    dice.value = {
      values: [1, 1],
      isDouble: false,
      doublesCount: 0
    }
    gameMessage.value = ''
    isGameOver.value = false
    winner.value = null
  }

  return {
    gameConfig,
    players,
    currentPlayerIndex,
    currentTurn,
    board,
    chanceCards,
    communityChestCards,
    dice,
    gameMessage,
    isGameOver,
    winner,
    currentPlayer,
    activePlayers,
    initializeGame,
    createNewPlayers,
    rollDice,
    movePlayer,
    moveToPosition,
    nextPlayer,
    buyProperty,
    payRent,
    addHouse,
    mortgageProperty,
    redeemProperty,
    goToJail,
    useGetOutOfJailCard,
    payBail,
    drawChanceCard,
    drawCommunityChestCard,
    executeCardEffect,
    checkBankruptcy,
    resetGame
  }
})
