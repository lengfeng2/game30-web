<template>
  <div class="players-panel card">
    <h3>👥 玩家信息</h3>
    <div class="players-list">
      <div 
        v-for="player in gameStore.players" 
        :key="player.id"
        class="player-item"
        :class="{ 
          'current': player.id === gameStore.currentPlayer?.id,
          'bankrupt': player.isBankrupt
        }"
      >
        <div class="player-header">
          <div 
            class="player-color" 
            :style="{ backgroundColor: player.color }"
          ></div>
          <div class="player-info">
            <div class="player-name">{{ player.name }}</div>
            <div class="player-character">{{ player.character }}</div>
          </div>
          <div class="player-status">
            <span v-if="player.isBankrupt" class="status-badge bankrupt">
              破产
            </span>
            <span v-else-if="player.isInJail" class="status-badge jail">
              监狱 ({{ player.jailTurns }})
            </span>
            <span v-else-if="player.id === gameStore.currentPlayer?.id" class="status-badge current">
              当前
            </span>
            <span v-else class="status-badge waiting">
              等待
            </span>
          </div>
        </div>
        
        <div class="player-stats">
          <div class="stat-item">
            <span class="stat-icon">💰</span>
            <span class="stat-value">{{ player.money.toLocaleString() }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">🏠</span>
            <span class="stat-value">{{ player.properties.length }} 地产</span>
          </div>
          <div class="stat-item" v-if="player.hasGetOutOfJailCard">
            <span class="stat-icon">🎫</span>
            <span class="stat-value">出狱卡</span>
          </div>
        </div>
        
        <div class="player-properties" v-if="player.properties.length > 0">
          <div 
            v-for="propId in player.properties" 
            :key="propId"
            class="property-chip"
            :style="getPropertyStyle(propId)"
            :title="getPropertyName(propId)"
          >
            {{ getPropertyName(propId).substring(0, 4) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/store/gameStore'
import { getColorGroupColor } from '@/utils/gameInitializer'

const gameStore = useGameStore()

const getPropertyStyle = (propId: number) => {
  const property = gameStore.board[propId]?.property
  if (!property) return {}
  
  if (property.type === 'street' && property.colorGroup) {
    return {
      backgroundColor: getColorGroupColor(property.colorGroup),
      color: 'white'
    }
  }
  
  if (property.type === 'railroad') {
    return { backgroundColor: '#34495e', color: 'white' }
  }
  
  if (property.type === 'utility') {
    return { backgroundColor: '#95a5a6', color: 'white' }
  }
  
  return {}
}

const getPropertyName = (propId: number): string => {
  const property = gameStore.board[propId]?.property
  return property?.name || ''
}
</script>

<style scoped>
.players-panel {
  padding: 15px;
}

.players-panel h3 {
  margin-bottom: 15px;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.players-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.player-item {
  padding: 12px;
  border-radius: 10px;
  background: #f8f9fa;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.player-item.current {
  border-color: var(--primary-color);
  background: rgba(74, 144, 226, 0.05);
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.2);
}

.player-item.bankrupt {
  opacity: 0.5;
}

.player-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.player-color {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.player-info {
  flex: 1;
}

.player-name {
  font-weight: 600;
  color: var(--dark-color);
  font-size: 0.95rem;
}

.player-character {
  font-size: 0.8rem;
  color: #777;
}

.player-status {
  text-align: right;
}

.status-badge {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.current {
  background: var(--primary-color);
  color: white;
}

.status-badge.waiting {
  background: #e0e0e0;
  color: #666;
}

.status-badge.bankrupt {
  background: var(--danger-color);
  color: white;
}

.status-badge.jail {
  background: var(--warning-color);
  color: white;
}

.player-stats {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.85rem;
}

.stat-icon {
  font-size: 1rem;
}

.stat-value {
  font-weight: 600;
  color: var(--dark-color);
}

.player-properties {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.property-chip {
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: #e0e0e0;
  color: #666;
  cursor: help;
}
</style>
