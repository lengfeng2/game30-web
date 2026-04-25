<template>
  <div class="dice-panel card">
    <h3>🎲 掷骰子</h3>
    
    <div class="dice-container">
      <div class="die" :class="{ 'rolling': isRolling }">
        <div class="die-face" :style="getDieStyle(diceValues[0])">
          <span class="die-number">{{ diceValues[0] }}</span>
        </div>
      </div>
      <div class="die" :class="{ 'rolling': isRolling }">
        <div class="die-face" :style="getDieStyle(diceValues[1])">
          <span class="die-number">{{ diceValues[1] }}</span>
        </div>
      </div>
    </div>
    
    <div class="dice-info" v-if="diceValues[0] === diceValues[1] && diceValues[0] !== 1">
      <div class="double-indicator">
        <span>🎉 双数！</span>
        <span v-if="doublesCount > 1">第 {{ doublesCount }} 次</span>
      </div>
    </div>
    
    <div class="dice-total">
      <span>总和: </span>
      <strong class="total-value">{{ diceValues[0] + diceValues[1] }}</strong>
    </div>
    
    <button 
      class="btn btn-primary roll-btn" 
      @click="handleRoll"
      :disabled="disabled || isRolling"
    >
      {{ isRolling ? '掷骰子中...' : '掷骰子' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '@/store/gameStore'

const emit = defineEmits<{
  (e: 'roll'): void
}>()

interface Props {
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const gameStore = useGameStore()

const isRolling = ref(false)
const diceValues = ref<[number, number]>([1, 1])

const doublesCount = computed(() => gameStore.dice.doublesCount)

const getDieStyle = (value: number) => {
  const colors: Record<number, string> = {
    1: '#FF6B6B',
    2: '#4ECDC4',
    3: '#45B7D1',
    4: '#96CEB4',
    5: '#FFEAA7',
    6: '#DDA0DD'
  }
  
  return {
    backgroundColor: colors[value] || '#3498db'
  }
}

const handleRoll = async () => {
  if (props.disabled || isRolling.value) return
  
  isRolling.value = true
  
  let rollCount = 0
  const maxRolls = 10
  
  const rollInterval = setInterval(() => {
    diceValues.value = [
      Math.floor(Math.random() * 6) + 1,
      Math.floor(Math.random() * 6) + 1
    ]
    rollCount++
    
    if (rollCount >= maxRolls) {
      clearInterval(rollInterval)
      
      diceValues.value = gameStore.dice.values
      isRolling.value = false
      
      emit('roll')
    }
  }, 100)
}
</script>

<style scoped>
.dice-panel {
  padding: 15px;
}

.dice-panel h3 {
  margin-bottom: 15px;
  color: var(--dark-color);
  font-size: 1.1rem;
  text-align: center;
}

.dice-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 15px;
}

.die {
  width: 60px;
  height: 60px;
  perspective: 1000px;
}

.die.rolling .die-face {
  animation: roll 0.5s ease-in-out infinite;
}

@keyframes roll {
  0% { transform: rotateX(0deg) rotateY(0deg); }
  25% { transform: rotateX(90deg) rotateY(90deg); }
  50% { transform: rotateX(180deg) rotateY(180deg); }
  75% { transform: rotateX(270deg) rotateY(270deg); }
  100% { transform: rotateX(360deg) rotateY(360deg); }
}

.die-face {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 
    0 4px 8px rgba(0, 0, 0, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.die-number {
  font-size: 1.8rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.dice-info {
  text-align: center;
  margin-bottom: 10px;
}

.double-indicator {
  padding: 8px 16px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border-radius: 20px;
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
  box-shadow: 0 2px 8px rgba(255, 165, 0, 0.3);
}

.double-indicator span {
  margin: 0 4px;
}

.dice-total {
  text-align: center;
  font-size: 1.1rem;
  margin-bottom: 15px;
  color: var(--dark-color);
}

.total-value {
  color: var(--primary-color);
  font-size: 1.3rem;
}

.roll-btn {
  width: 100%;
  padding: 12px;
  font-size: 1rem;
  font-weight: 600;
}

.roll-btn:disabled {
  background: #ccc !important;
  cursor: not-allowed;
  box-shadow: none !important;
}
</style>
