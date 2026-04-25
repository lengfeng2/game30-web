<template>
  <div class="property-actions card">
    <h3>🏗️ 地产操作</h3>
    
    <div class="no-properties" v-if="!currentPlayerHasProperties">
      <p>当前玩家没有可操作的地产</p>
    </div>
    
    <div class="properties-list" v-else>
      <div 
        v-for="propId in currentPlayerProperties" 
        :key="propId"
        class="property-item"
      >
        <div class="property-header">
          <div class="property-name" :style="getPropertyStyle(propId)">
            {{ getPropertyName(propId) }}
          </div>
          <div class="property-status">
            <span v-if="getProperty(propId)?.mortgaged" class="status mortgaged">
              已抵押
            </span>
            <span v-else class="status owned">
              自有
            </span>
          </div>
        </div>
        
        <div class="property-details">
          <div class="detail-item">
            <span class="detail-label">价值:</span>
            <span class="detail-value">¥{{ getProperty(propId)?.price }}</span>
          </div>
          <div class="detail-item" v-if="getProperty(propId)?.type === 'street'">
            <span class="detail-label">建筑:</span>
            <span class="detail-value">
              {{ getProperty(propId)?.houses }} 房屋
              <span v-if="getProperty(propId)?.hotels">{{ getProperty(propId)?.hotels }} 酒店</span>
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">租金:</span>
            <span class="detail-value">¥{{ getCurrentRent(propId) }}</span>
          </div>
        </div>
        
        <div class="property-actions">
          <button 
            class="action-btn build"
            @click="handleBuild(propId)"
            :disabled="!canBuild(propId)"
            :title="getBuildTooltip(propId)"
          >
            🏗️ 建造
          </button>
          <button 
            class="action-btn mortgage"
            @click="handleMortgage(propId)"
            :disabled="!canMortgage(propId)"
          >
            {{ getProperty(propId)?.mortgaged ? '💰 赎回' : '🔒 抵押' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/store/gameStore'
import { getColorGroupColor } from '@/utils/gameInitializer'
import type { Property } from '@/types'

const gameStore = useGameStore()

const currentPlayerProperties = computed(() => {
  return gameStore.currentPlayer?.properties || []
})

const currentPlayerHasProperties = computed(() => {
  return currentPlayerProperties.value.length > 0
})

const getProperty = (propId: number): Property | undefined => {
  return gameStore.board[propId]?.property
}

const getPropertyName = (propId: number): string => {
  return getProperty(propId)?.name || ''
}

const getPropertyStyle = (propId: number) => {
  const property = getProperty(propId)
  if (!property) return {}
  
  if (property.type === 'street' && property.colorGroup) {
    return {
      backgroundColor: getColorGroupColor(property.colorGroup),
      color: 'white',
      padding: '2px 8px',
      borderRadius: '4px'
    }
  }
  
  return {}
}

const getCurrentRent = (propId: number): number => {
  const property = getProperty(propId)
  if (!property) return 0
  
  if (property.type === 'street') {
    return property.rent[property.houses + property.hotels * 5] || 0
  }
  
  return property.rent[0] || 0
}

const canBuild = (propId: number): boolean => {
  const property = getProperty(propId)
  if (!property) return false
  if (property.type !== 'street') return false
  if (property.owner !== gameStore.currentPlayer?.id) return false
  if (property.mortgaged) return false
  if (property.hotels >= 1) return false
  
  const sameColorProperties = gameStore.board.filter(
    t => t.property?.colorGroup === property.colorGroup
  )
  const ownerOwnsAll = sameColorProperties.every(
    t => t.property?.owner === gameStore.currentPlayer?.id
  )
  if (!ownerOwnsAll) return false
  
  const minHouses = Math.min(
    ...sameColorProperties.map(t => t.property?.houses || 0)
  )
  if (property.houses > minHouses) return false
  
  const buildPrice = property.price
  if (gameStore.currentPlayer!.money < buildPrice) return false
  
  return true
}

const getBuildTooltip = (propId: number): string => {
  const property = getProperty(propId)
  if (!property) return ''
  
  if (property.houses === 4) {
    return `建造酒店需要 ¥${property.price}`
  }
  
  return `建造房屋需要 ¥${property.price}`
}

const canMortgage = (propId: number): boolean => {
  const property = getProperty(propId)
  if (!property) return false
  if (property.owner !== gameStore.currentPlayer?.id) return false
  
  if (!property.mortgaged) {
    return property.houses === 0 && property.hotels === 0
  }
  
  return true
}

const handleBuild = (propId: number) => {
  gameStore.addHouse(propId)
}

const handleMortgage = (propId: number) => {
  const property = getProperty(propId)
  if (!property) return
  
  if (property.mortgaged) {
    gameStore.redeemProperty(propId)
  } else {
    gameStore.mortgageProperty(propId)
  }
}
</script>

<style scoped>
.property-actions {
  padding: 15px;
}

.property-actions h3 {
  margin-bottom: 15px;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.no-properties {
  text-align: center;
  color: #777;
  padding: 20px;
}

.properties-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
}

.property-item {
  padding: 12px;
  border-radius: 10px;
  background: #f8f9fa;
  border: 1px solid #e0e0e0;
}

.property-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.property-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--dark-color);
}

.status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status.owned {
  background: var(--secondary-color);
  color: white;
}

.status.mortgaged {
  background: var(--warning-color);
  color: white;
}

.property-details {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}

.detail-item {
  font-size: 0.8rem;
}

.detail-label {
  color: #777;
}

.detail-value {
  font-weight: 600;
  color: var(--dark-color);
}

.property-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.build {
  background: var(--primary-color);
  color: white;
}

.action-btn.mortgage {
  background: var(--warning-color);
  color: white;
}
</style>
