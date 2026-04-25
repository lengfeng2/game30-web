<template>
  <div class="jail-modal-overlay" @click.self="close">
    <div class="jail-modal">
      <div class="jail-header">
        <h2>🔒 监狱</h2>
        <button class="close-btn" @click="close">×</button>
      </div>
      
      <div class="jail-content">
        <div class="jail-icon">
          🏢
        </div>
        
        <p class="jail-message">
          你现在在监狱里！
        </p>
        
        <div class="jail-info">
          <div class="info-item">
            <span class="info-label">剩余回合:</span>
            <span class="info-value">{{ jailTurns }} 回合</span>
          </div>
        </div>
        
        <div class="jail-options">
          <h3>选择你的行动</h3>
          
          <div class="options-list">
            <button 
              class="option-btn roll"
              @click="handleAction('roll')"
            >
              <div class="option-icon">🎲</div>
              <div class="option-text">
                <span class="option-title">掷骰子</span>
                <span class="option-desc">掷出双数即可出狱</span>
              </div>
            </button>
            
            <button 
              class="option-btn pay"
              @click="handleAction('pay')"
              :disabled="!canPay"
            >
              <div class="option-icon">💰</div>
              <div class="option-text">
                <span class="option-title">支付保释金</span>
                <span class="option-desc">支付 ¥50 立即出狱</span>
              </div>
              <span class="option-status" :class="{ 'disabled': !canPay }">
                ¥50
              </span>
            </button>
            
            <button 
              class="option-btn card"
              @click="handleAction('useCard')"
              :disabled="!hasGetOutOfJailCard"
            >
              <div class="option-icon">🎫</div>
              <div class="option-text">
                <span class="option-title">使用出狱卡</span>
                <span class="option-desc">免费出狱</span>
              </div>
              <span class="option-status" :class="{ 'disabled': !hasGetOutOfJailCard }">
                {{ hasGetOutOfJailCard ? '可用' : '无' }}
              </span>
            </button>
          </div>
        </div>
      </div>
      
      <div class="jail-footer">
        <p class="hint">
          连续掷出三次双数也会被送进监狱
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/store/gameStore'

const emit = defineEmits<{
  (e: 'action', action: 'roll' | 'pay' | 'useCard'): void
}>()

const gameStore = useGameStore()

const jailTurns = computed(() => gameStore.currentPlayer?.jailTurns || 0)
const hasGetOutOfJailCard = computed(() => gameStore.currentPlayer?.hasGetOutOfJailCard || false)
const canPay = computed(() => (gameStore.currentPlayer?.money || 0) >= 50)

const handleAction = (action: 'roll' | 'pay' | 'useCard') => {
  if (action === 'useCard' && !hasGetOutOfJailCard.value) return
  if (action === 'pay' && !canPay.value) return
  
  emit('action', action)
}

const close = () => {
  emit('action', 'roll')
}
</script>

<style scoped>
.jail-modal-overlay {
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

.jail-modal {
  background: white;
  border-radius: 16px;
  max-width: 450px;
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

.jail-header {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  padding: 15px 20px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.jail-header h2 {
  margin: 0;
  font-size: 1.3rem;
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

.jail-content {
  padding: 30px 20px;
  text-align: center;
}

.jail-icon {
  font-size: 5rem;
  margin-bottom: 15px;
}

.jail-message {
  font-size: 1.2rem;
  color: var(--dark-color);
  margin-bottom: 20px;
  font-weight: 600;
}

.jail-info {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 25px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.info-item {
  text-align: center;
}

.info-label {
  display: block;
  font-size: 0.85rem;
  color: #777;
  margin-bottom: 4px;
}

.info-value {
  display: block;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--dark-color);
}

.jail-options {
  text-align: left;
}

.jail-options h3 {
  font-size: 1rem;
  color: var(--dark-color);
  margin-bottom: 15px;
  text-align: center;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
}

.option-btn:hover:not(:disabled) {
  border-color: var(--primary-color);
  background: rgba(74, 144, 226, 0.05);
  transform: translateX(5px);
}

.option-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.option-text {
  flex: 1;
}

.option-title {
  display: block;
  font-weight: 600;
  color: var(--dark-color);
  font-size: 1rem;
}

.option-desc {
  display: block;
  font-size: 0.8rem;
  color: #777;
  margin-top: 2px;
}

.option-status {
  font-weight: 600;
  color: var(--primary-color);
  font-size: 0.9rem;
}

.option-status.disabled {
  color: #999;
}

.jail-footer {
  padding: 15px 20px;
  background: #f8f9fa;
  text-align: center;
}

.hint {
  font-size: 0.85rem;
  color: #777;
  margin: 0;
}

@media (max-width: 480px) {
  .jail-modal {
    max-width: 100%;
  }
  
  .jail-content {
    padding: 20px 15px;
  }
  
  .jail-icon {
    font-size: 4rem;
  }
  
  .option-btn {
    padding: 12px;
  }
  
  .option-icon {
    font-size: 1.5rem;
    width: 40px;
    height: 40px;
  }
}
</style>
