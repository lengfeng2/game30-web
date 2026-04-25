<template>
  <div class="app">
    <StartPage v-if="gamePhase === 'start'" @startGame="startGame" />
    <CharacterSelect 
      v-else-if="gamePhase === 'characterSelect'" 
      @confirmPlayers="confirmPlayers" 
      @backToStart="backToStart"
    />
    <GameBoard 
      v-else-if="gamePhase === 'playing'" 
      @gameOver="gameOver"
    />
    <GameOver 
      v-else-if="gamePhase === 'gameOver'" 
      @restart="restartGame"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import StartPage from './pages/StartPage.vue'
import CharacterSelect from './pages/CharacterSelect.vue'
import GameBoard from './pages/GameBoard.vue'
import GameOver from './pages/GameOver.vue'
import { useGameStore } from './store/gameStore'

const gamePhase = ref<'start' | 'characterSelect' | 'playing' | 'gameOver'>('start')
const gameStore = useGameStore()

const startGame = () => {
  gamePhase.value = 'characterSelect'
}

const confirmPlayers = () => {
  gamePhase.value = 'playing'
}

const backToStart = () => {
  gamePhase.value = 'start'
}

const gameOver = () => {
  gamePhase.value = 'gameOver'
}

const restartGame = () => {
  gameStore.resetGame()
  gamePhase.value = 'start'
}
</script>

<style scoped>
.app {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
