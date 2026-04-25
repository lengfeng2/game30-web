<template>
  <div class="character-select">
    <div class="content-wrapper">
      <div class="page-header">
        <h2>🎭 选择角色</h2>
        <p>请为每位玩家选择一个独特的角色</p>
      </div>
      
      <div class="players-container">
        <div 
          v-for="(player, index) in gameStore.players" 
          :key="player.id"
          class="player-card"
          :class="{ 'selected': selectedPlayers.includes(index) }"
        >
          <div class="player-header">
            <h3>{{ player.name }}</h3>
            <span class="player-type" :class="{ 'ai': player.isAI }">
              {{ player.isAI ? 'AI' : '玩家' }}
            </span>
          </div>
          
          <div class="character-selection">
            <div 
              v-for="char in availableCharacters" 
              :key="char.name"
              class="character-option"
              :class="{ 
                'selected': player.character === char.name,
                'unavailable': isCharacterTaken(char.name, index)
              }"
              @click="selectCharacter(index, char)"
              :style="{ '--color': char.color }"
            >
              <div class="character-icon">
                {{ getCharacterEmoji(char.name) }}
              </div>
              <div class="character-name">{{ char.name }}</div>
            </div>
          </div>
          
          <div class="player-preview" v-if="player.character">
            <div class="preview-color" :style="{ backgroundColor: player.color }"></div>
            <span>{{ player.character }}</span>
          </div>
        </div>
      </div>
      
      <div class="button-group">
        <button class="btn btn-secondary" @click="backToStart">
          ← 返回
        </button>
        <button 
          class="btn btn-primary" 
          @click="confirmSelection"
          :disabled="!allPlayersSelected"
        >
          确认选择 →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '@/store/gameStore'

const emit = defineEmits<{
  (e: 'confirmPlayers'): void
  (e: 'backToStart'): void
}>()

const gameStore = useGameStore()

const characters = [
  { name: '汽车', color: '#e74c3c', emoji: '🚗' },
  { name: '帽子', color: '#3498db', emoji: '🎩' },
  { name: '鞋子', color: '#2ecc71', emoji: '👟' },
  { name: '轮船', color: '#9b59b6', emoji: '🚢' }
]

const selectedPlayers = ref<number[]>([])

const availableCharacters = computed(() => characters)

const allPlayersSelected = computed(() => {
  return gameStore.players.every(player => player.character && player.character !== '')
})

const isCharacterTaken = (characterName: string, currentIndex: number): boolean => {
  return gameStore.players.some(
    (player, index) => index !== currentIndex && player.character === characterName
  )
}

const getCharacterEmoji = (name: string): string => {
  const char = characters.find(c => c.name === name)
  return char?.emoji || '❓'
}

const selectCharacter = (playerIndex: number, character: { name: string; color: string; emoji: string }) => {
  if (isCharacterTaken(character.name, playerIndex)) {
    return
  }
  
  const player = gameStore.players[playerIndex]
  player.character = character.name
  player.color = character.color
  
  if (!selectedPlayers.value.includes(playerIndex)) {
    selectedPlayers.value.push(playerIndex)
  }
}

const backToStart = () => {
  emit('backToStart')
}

const confirmSelection = () => {
  if (!allPlayersSelected.value) {
    alert('请为所有玩家选择角色！')
    return
  }
  
  gameStore.initializeGame()
  emit('confirmPlayers')
}

onMounted(() => {
  gameStore.createNewPlayers(
    Array.from({ length: gameStore.gameConfig.playerCount }, (_, i) => `玩家${i + 1}`),
    gameStore.gameConfig.aiCount,
    gameStore.gameConfig.startingMoney
  )
})
</script>

<style scoped>
.character-select {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.content-wrapper {
  max-width: 900px;
  width: 100%;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h2 {
  color: white;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  margin-bottom: 10px;
}

.page-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.players-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.player-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  border: 3px solid transparent;
}

.player-card.selected {
  border-color: var(--primary-color);
  box-shadow: 0 10px 40px rgba(74, 144, 226, 0.3);
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.player-header h3 {
  margin: 0;
  color: var(--dark-color);
  font-size: 1.3rem;
}

.player-type {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  background: var(--primary-color);
  color: white;
}

.player-type.ai {
  background: var(--warning-color);
}

.character-selection {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.character-option {
  padding: 15px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  background: #fafafa;
}

.character-option:hover:not(.unavailable) {
  border-color: var(--primary-color);
  background: rgba(74, 144, 226, 0.05);
  transform: translateY(-2px);
}

.character-option.selected {
  border-color: var(--primary-color);
  background: rgba(74, 144, 226, 0.1);
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);
}

.character-option.unavailable {
  opacity: 0.4;
  cursor: not-allowed;
  background: #f0f0f0;
}

.character-icon {
  font-size: 2.5rem;
  margin-bottom: 8px;
}

.character-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--dark-color);
}

.player-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  border-radius: 8px;
  gap: 10px;
}

.preview-color {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.player-preview span {
  font-weight: 600;
  color: var(--dark-color);
}

.button-group {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.btn {
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary {
  background: white;
  color: var(--dark-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.btn-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary-color) 0%, #357abd 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(74, 144, 226, 0.4);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 144, 226, 0.5);
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
  box-shadow: none;
}

@media (max-width: 768px) {
  .players-container {
    grid-template-columns: 1fr;
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>
