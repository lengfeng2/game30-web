<template>
  <div class="shop-panel card">
    <h3>🛒 商店</h3>
    
    <div class="shop-items">
      <div class="shop-item">
        <div class="item-icon">🎫</div>
        <div class="item-info">
          <div class="item-name">出狱卡</div>
          <div class="item-desc">可以免费出狱一次</div>
        </div>
        <div class="item-price">¥100</div>
        <button 
          class="buy-btn"
          @click="buyGetOutOfJailCard"
          :disabled="!canBuyGetOutOfJailCard"
        >
          购买
        </button>
      </div>
      
      <div class="shop-item">
        <div class="item-icon">🎯</div>
        <div class="item-info">
          <div class="item-name">控制骰子</div>
          <div class="item-desc">下一次掷骰子可以选择点数</div>
        </div>
        <div class="item-price">¥200</div>
        <button 
          class="buy-btn"
          @click="buyControlDice"
          :disabled="!canBuyControlDice"
        >
          购买
        </button>
      </div>
      
      <div class="shop-item">
        <div class="item-icon">🔮</div>
        <div class="item-info">
          <div class="item-name">传送卡</div>
          <div class="item-desc">可以传送到任意地块</div>
        </div>
        <div class="item-price">¥300</div>
        <button 
          class="buy-btn"
          @click="buyTeleportCard"
          :disabled="!canBuyTeleportCard"
        >
          购买
        </button>
      </div>
      
      <div class="shop-item">
        <div class="item-icon">💰</div>
        <div class="item-info">
          <div class="item-name">双倍租金卡</div>
          <div class="item-desc">下一次收取租金翻倍</div>
        </div>
        <div class="item-price">¥150</div>
        <button 
          class="buy-btn"
          @click="buyDoubleRentCard"
          :disabled="!canBuyDoubleRentCard"
        >
          购买
        </button>
      </div>
    </div>
    
    <div class="shop-hint">
      <p>道具仅限当前回合使用</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '@/store/gameStore'

const gameStore = useGameStore()

const inventory = ref({
  getOutOfJailCards: 0,
  controlDice: 0,
  teleportCards: 0,
  doubleRentCards: 0
})

const canBuyGetOutOfJailCard = computed(() => {
  return (gameStore.currentPlayer?.money || 0) >= 100
})

const canBuyControlDice = computed(() => {
  return (gameStore.currentPlayer?.money || 0) >= 200
})

const canBuyTeleportCard = computed(() => {
  return (gameStore.currentPlayer?.money || 0) >= 300
})

const canBuyDoubleRentCard = computed(() => {
  return (gameStore.currentPlayer?.money || 0) >= 150
})

const buyGetOutOfJailCard = () => {
  if (!canBuyGetOutOfJailCard.value) return
  
  if (gameStore.currentPlayer) {
    gameStore.currentPlayer.money -= 100
    gameStore.currentPlayer.hasGetOutOfJailCard = true
    inventory.value.getOutOfJailCards++
    gameStore.gameMessage = `${gameStore.currentPlayer.name} 购买了出狱卡！`
  }
}

const buyControlDice = () => {
  if (!canBuyControlDice.value) return
  
  if (gameStore.currentPlayer) {
    gameStore.currentPlayer.money -= 200
    inventory.value.controlDice++
    gameStore.gameMessage = `${gameStore.currentPlayer.name} 购买了控制骰子！`
  }
}

const buyTeleportCard = () => {
  if (!canBuyTeleportCard.value) return
  
  if (gameStore.currentPlayer) {
    gameStore.currentPlayer.money -= 300
    inventory.value.teleportCards++
    gameStore.gameMessage = `${gameStore.currentPlayer.name} 购买了传送卡！`
  }
}

const buyDoubleRentCard = () => {
  if (!canBuyDoubleRentCard.value) return
  
  if (gameStore.currentPlayer) {
    gameStore.currentPlayer.money -= 150
    inventory.value.doubleRentCards++
    gameStore.gameMessage = `${gameStore.currentPlayer.name} 购买了双倍租金卡！`
  }
}
</script>

<style scoped>
.shop-panel {
  padding: 15px;
}

.shop-panel h3 {
  margin-bottom: 15px;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.shop-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.shop-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.item-icon {
  font-size: 1.5rem;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 600;
  color: var(--dark-color);
  font-size: 0.9rem;
}

.item-desc {
  font-size: 0.75rem;
  color: #777;
}

.item-price {
  font-weight: 600;
  color: var(--primary-color);
  font-size: 0.9rem;
}

.buy-btn {
  padding: 6px 12px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.buy-btn:hover:not(:disabled) {
  background: #357abd;
  transform: translateY(-1px);
}

.buy-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.shop-hint {
  margin-top: 15px;
  padding: 10px;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 6px;
  text-align: center;
}

.shop-hint p {
  font-size: 0.8rem;
  color: var(--primary-color);
  margin: 0;
}
</style>
