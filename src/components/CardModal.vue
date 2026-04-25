<template>
  <div class="card-modal-overlay" @click.self="close">
    <div class="card-modal">
      <div class="card-header" :style="getHeaderStyle">
        <span class="card-type">{{ cardType }}</span>
        <button class="close-btn" @click="close">×</button>
      </div>
      
      <div class="card-content">
        <div class="card-icon">
          {{ cardIcon }}
        </div>
        <h2 class="card-name">{{ card?.name }}</h2>
        <p class="card-description">{{ card?.description }}</p>
        
        <div class="card-effect" v-if="card?.effect">
          <h4>效果</h4>
          <div class="effect-details">
            <p v-if="card.effect.type === 'money'">
              {{ card.effect.amount && card.effect.amount > 0 ? '获得' : '支付' }} 
              ¥{{ Math.abs(card.effect.amount || 0) }}
            </p>
            <p v-else-if="card.effect.type === 'move'">
              移动到指定位置
            </p>
            <p v-else-if="card.effect.type === 'goToJail'">
              直接进入监狱
            </p>
            <p v-else-if="card.effect.type === 'getOutOfJail'">
              获得一张出狱卡
            </p>
            <p v-else-if="card.effect.type === 'payToAll'">
              向每位玩家支付 ¥{{ card.effect.amount }}
            </p>
            <p v-else-if="card.effect.type === 'collectFromAll'">
              从每位玩家获得 ¥{{ card.effect.amount }}
            </p>
            <p v-else-if="card.effect.type === 'moveToNearest'">
              移动到最近的 {{ card.effect.propertyType === 'railroad' ? '铁路' : '公共设施' }}
            </p>
            <p v-else-if="card.effect.type === 'repairProperty'">
              每栋房屋 ¥{{ card.effect.housesCost }}，每间酒店 ¥{{ card.effect.hotelsCost }}
            </p>
          </div>
        </div>
      </div>
      
      <div class="card-footer">
        <button class="btn btn-primary" @click="close">
          确认
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/types'

const emit = defineEmits<{
  (e: 'close'): void
}>()

interface Props {
  card: Card | null
}

const props = defineProps<Props>()

const cardType = computed(() => {
  return props.card?.type === 'chance' ? '🎴 机会卡' : '🎴 社区基金卡'
})

const getHeaderStyle = computed(() => {
  return {
    backgroundColor: props.card?.type === 'chance' ? '#FF7F50' : '#32CD32'
  }
})

const cardIcon = computed(() => {
  if (!props.card) return '❓'
  
  switch (props.card.effect.type) {
    case 'money':
      return props.card.effect.amount && props.card.effect.amount > 0 ? '💰' : '💸'
    case 'move':
      return '🚶'
    case 'goToJail':
      return '🚔'
    case 'getOutOfJail':
      return '🎫'
    case 'payToAll':
      return '💵'
    case 'collectFromAll':
      return '🤑'
    case 'moveToNearest':
      return '🚃'
    case 'repairProperty':
      return '🔧'
    default:
      return '🎴'
  }
})

const close = () => {
  emit('close')
}
</script>

<style scoped>
.card-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.card-modal {
  background: white;
  border-radius: 16px;
  max-width: 400px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.card-header {
  padding: 15px 20px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-type {
  font-size: 1.1rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.3s ease;
}

.close-btn:hover {
  opacity: 1;
}

.card-content {
  padding: 30px 20px;
  text-align: center;
}

.card-icon {
  font-size: 4rem;
  margin-bottom: 15px;
}

.card-name {
  font-size: 1.4rem;
  color: var(--dark-color);
  margin-bottom: 10px;
}

.card-description {
  font-size: 1rem;
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.card-effect {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  text-align: left;
}

.card-effect h4 {
  font-size: 0.9rem;
  color: #777;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.effect-details p {
  font-size: 1rem;
  color: var(--dark-color);
  font-weight: 600;
  margin: 0;
}

.card-footer {
  padding: 15px 20px 20px;
  text-align: center;
}

.card-footer .btn {
  padding: 12px 50px;
  font-size: 1rem;
  font-weight: 600;
}

@media (max-width: 480px) {
  .card-modal {
    max-width: 100%;
  }
  
  .card-content {
    padding: 20px 15px;
  }
  
  .card-icon {
    font-size: 3rem;
  }
  
  .card-name {
    font-size: 1.2rem;
  }
}
</style>
