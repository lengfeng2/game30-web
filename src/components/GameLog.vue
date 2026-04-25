<template>
  <div class="game-log card">
    <h3>📋 游戏日志</h3>
    <div class="log-container" ref="logContainer">
      <div 
        v-for="(log, index) in logs" 
        :key="index"
        class="log-item"
        :class="log.type"
      >
        <div class="log-time">{{ log.time }}</div>
        <div class="log-content">{{ log.message }}</div>
      </div>
      <div v-if="logs.length === 0" class="empty-log">
        暂无日志记录
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useGameStore } from '@/store/gameStore'

interface LogEntry {
  time: string
  message: string
  type: 'info' | 'warning' | 'success' | 'danger'
}

const gameStore = useGameStore()
const logContainer = ref<HTMLElement | null>(null)

const logs = ref<LogEntry[]>([])

const formatTime = (): string => {
  const now = new Date()
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
}

const addLog = (message: string, type: LogEntry['type'] = 'info') => {
  logs.value.push({
    time: formatTime(),
    message,
    type
  })
  
  if (logs.value.length > 50) {
    logs.value.shift()
  }
  
  setTimeout(() => {
    if (logContainer.value) {
      logContainer.value.scrollTop = logContainer.value.scrollHeight
    }
  }, 0)
}

watch(
  () => gameStore.gameMessage,
  (newMessage) => {
    if (newMessage) {
      let type: LogEntry['type'] = 'info'
      
      if (newMessage.includes('破产') || newMessage.includes('监狱') || newMessage.includes('税')) {
        type = 'danger'
      } else if (newMessage.includes('获得') || newMessage.includes('购买') || newMessage.includes('获胜')) {
        type = 'success'
      } else if (newMessage.includes('支付') || newMessage.includes('租金')) {
        type = 'warning'
      }
      
      addLog(newMessage, type)
    }
  }
)

watch(
  () => gameStore.currentTurn,
  (turn) => {
    if (turn > 1) {
      addLog(`--- 第 ${turn} 回合开始 ---`, 'info')
    }
  }
)

onMounted(() => {
  addLog('🎮 游戏开始！', 'success')
  addLog(`第 ${gameStore.currentTurn} 回合开始`, 'info')
})
</script>

<style scoped>
.game-log {
  padding: 15px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.game-log h3 {
  margin-bottom: 10px;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.log-container {
  flex: 1;
  overflow-y: auto;
  background: #fafafa;
  border-radius: 8px;
  padding: 10px;
  min-height: 150px;
  max-height: 250px;
}

.log-item {
  padding: 8px;
  margin-bottom: 6px;
  border-radius: 6px;
  background: white;
  border-left: 3px solid #ccc;
  font-size: 0.85rem;
}

.log-item.info {
  border-left-color: var(--info-color);
}

.log-item.success {
  border-left-color: var(--secondary-color);
  background: rgba(80, 200, 120, 0.05);
}

.log-item.warning {
  border-left-color: var(--warning-color);
  background: rgba(243, 156, 18, 0.05);
}

.log-item.danger {
  border-left-color: var(--danger-color);
  background: rgba(231, 76, 60, 0.05);
}

.log-time {
  font-size: 0.7rem;
  color: #999;
  margin-bottom: 2px;
}

.log-content {
  color: var(--dark-color);
  line-height: 1.4;
}

.empty-log {
  text-align: center;
  color: #999;
  padding: 20px;
  font-size: 0.9rem;
}

.log-container::-webkit-scrollbar {
  width: 6px;
}

.log-container::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 3px;
}

.log-container::-webkit-scrollbar-thumb {
  background: #c0c0c0;
  border-radius: 3px;
}

.log-container::-webkit-scrollbar-thumb:hover {
  background: #a0a0a0;
}
</style>
