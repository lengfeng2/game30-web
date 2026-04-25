<template>
  <div class="game-board">
    <div class="game-container">
      <div class="header">
        <div class="game-info">
          <span class="turn-number">回合 {{ gameStore.currentTurn }}</span>
          <span class="message">{{ gameStore.gameMessage }}</span>
        </div>
      </div>
      
      <div class="main-content">
        <div class="left-panel">
          <PlayersPanel />
          <PropertyActionsPanel />
        </div>
        
        <div class="game-map-wrapper">
          <GameMap @tileClick="handleTileClick" />
        </div>
        
        <div class="right-panel">
          <DicePanel 
            @roll="handleRoll" 
            :disabled="isRolling || hasRolledThisTurn"
          />
          <ShopPanel />
          <GameLog />
        </div>
      </div>
      
      <div class="action-bar">
        <button 
          class="btn btn-primary" 
          @click="endTurn"
          :disabled="!canEndTurn"
        >
          结束回合
        </button>
      </div>
    </div>
    
    <CardModal 
      v-if="showCardModal" 
      :card="currentCard" 
      @close="closeCardModal"
    />
    
    <JailModal 
      v-if="showJailModal" 
      @action="handleJailAction"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useGameStore } from '@/store/gameStore'
import type { Card, PropertyType } from '@/types'
import PlayersPanel from '@/components/PlayersPanel.vue'
import PropertyActionsPanel from '@/components/PropertyActionsPanel.vue'
import GameMap from '@/components/GameMap.vue'
import DicePanel from '@/components/DicePanel.vue'
import ShopPanel from '@/components/ShopPanel.vue'
import GameLog from '@/components/GameLog.vue'
import CardModal from '@/components/CardModal.vue'
import JailModal from '@/components/JailModal.vue'

const emit = defineEmits<{
  (e: 'gameOver'): void
}>()

const gameStore = useGameStore()

const isRolling = ref(false)
const hasRolledThisTurn = ref(false)
const showCardModal = ref(false)
const showJailModal = ref(false)
const currentCard = ref<Card | null>(null)

const canEndTurn = computed(() => hasRolledThisTurn.value)

const handleRoll = async () => {
  if (isRolling.value || hasRolledThisTurn.value) return
  
  if (gameStore.currentPlayer?.isInJail) {
    showJailModal.value = true
    return
  }
  
  isRolling.value = true
  
  await new Promise(resolve => setTimeout(resolve, 500))
  
  const diceResult = gameStore.rollDice()
  
  if (diceResult.doublesCount >= 3) {
    gameStore.goToJail()
    isRolling.value = false
    hasRolledThisTurn.value = true
    return
  }
  
  gameStore.movePlayer(diceResult.values[0] + diceResult.values[1])
  
  await new Promise(resolve => setTimeout(resolve, 300))
  
  await handleLanding()
  
  isRolling.value = false
  hasRolledThisTurn.value = true
  
  if (gameStore.isGameOver) {
    emit('gameOver')
  }
}

const handleLanding = async () => {
  const player = gameStore.currentPlayer
  if (!player) return
  
  const tile = gameStore.board[player.position]
  const property = tile.property
  
  if (!property) return
  
  switch (property.type) {
    case 'tax':
      player.money -= property.price
      gameStore.gameMessage = `${player.name} 支付了 ${property.price} 元税金！`
      gameStore.checkBankruptcy()
      break
      
    case 'chance':
      const chanceCard = gameStore.drawChanceCard()
      currentCard.value = chanceCard
      showCardModal.value = true
      gameStore.executeCardEffect(chanceCard)
      gameStore.checkBankruptcy()
      break
      
    case 'communityChest':
      const communityCard = gameStore.drawCommunityChestCard()
      currentCard.value = communityCard
      showCardModal.value = true
      gameStore.executeCardEffect(communityCard)
      gameStore.checkBankruptcy()
      break
      
    case 'goToJail':
      gameStore.goToJail()
      break
      
    case 'jail':
      gameStore.gameMessage = `${player.name} 只是路过监狱。`
      break
      
    case 'freeParking':
      gameStore.gameMessage = `${player.name} 在免费停车场休息。`
      break
      
    case 'street':
    case 'railroad':
    case 'utility':
      if (property.owner === null) {
        gameStore.gameMessage = `${player.name} 可以购买 ${property.name}，价格 ${property.price} 元。`
      } else if (property.owner !== player.id && !property.mortgaged) {
        gameStore.payRent(property.id)
        gameStore.checkBankruptcy()
      }
      break
  }
}

const handleTileClick = (tileId: number) => {
  // 处理地块点击事件
}

const closeCardModal = () => {
  showCardModal.value = false
  currentCard.value = null
}

const handleJailAction = (action: 'roll' | 'pay' | 'useCard') => {
  showJailModal.value = false
  
  if (action === 'useCard') {
    gameStore.useGetOutOfJailCard()
  } else if (action === 'pay') {
    gameStore.payBail()
  } else if (action === 'roll') {
    const diceResult = gameStore.rollDice()
    if (diceResult.isDouble) {
      gameStore.currentPlayer!.isInJail = false
      gameStore.currentPlayer!.jailTurns = 0
      gameStore.movePlayer(diceResult.values[0] + diceResult.values[1])
      gameStore.gameMessage = `${gameStore.currentPlayer!.name} 掷出双数，出狱了！`
      hasRolledThisTurn.value = true
    } else {
      gameStore.currentPlayer!.jailTurns--
      if (gameStore.currentPlayer!.jailTurns <= 0) {
        gameStore.payBail()
        gameStore.gameMessage = `${gameStore.currentPlayer!.name} 服刑期满，支付保释金出狱。`
      } else {
        gameStore.gameMessage = `${gameStore.currentPlayer!.name} 没有掷出双数，继续在监狱中。`
      }
      hasRolledThisTurn.value = true
    }
  }
}

const endTurn = () => {
  if (!canEndTurn.value) return
  
  if (gameStore.dice.isDouble && gameStore.dice.doublesCount < 3) {
    hasRolledThisTurn.value = false
    gameStore.gameMessage = `${gameStore.currentPlayer?.name} 掷出双数，可以再掷一次！`
    return
  }
  
  gameStore.nextPlayer()
  hasRolledThisTurn.value = false
  
  if (gameStore.isGameOver) {
    emit('gameOver')
  }
}

watch(
  () => gameStore.isGameOver,
  (isOver) => {
    if (isOver) {
      emit('gameOver')
    }
  }
)

onMounted(() => {
  gameStore.gameMessage = `${gameStore.currentPlayer?.name} 的回合开始！`
})
</script>

<style scoped>
.game-board {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 10px;
}

.game-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 15px 20px;
  margin-bottom: 15px;
  box-shadow: var(--shadow);
}

.game-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.turn-number {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--dark-color);
}

.message {
  font-size: 1rem;
  color: var(--primary-color);
  font-weight: 600;
}

.main-content {
  display: grid;
  grid-template-columns: 250px 1fr 280px;
  gap: 15px;
  flex: 1;
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.game-map-wrapper {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 15px;
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-bar {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}

.action-bar .btn {
  padding: 12px 40px;
  font-size: 16px;
}

@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 200px 1fr 220px;
  }
}

@media (max-width: 992px) {
  .main-content {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }
  
  .left-panel {
    order: 1;
    flex-direction: row;
    overflow-x: auto;
  }
  
  .game-map-wrapper {
    order: 2;
  }
  
  .right-panel {
    order: 3;
    flex-direction: row;
    overflow-x: auto;
  }
}
</style>
