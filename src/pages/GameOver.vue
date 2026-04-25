<template>
  <div class="game-over">
    <div class="content-wrapper">
      <div class="celebration">
        <div class="trophy">🏆</div>
        <h1 class="title">游戏结束！</h1>
      </div>
      
      <div class="winner-card" v-if="winner">
        <div class="winner-avatar" :style="{ backgroundColor: winner.color }">
          {{ getCharacterEmoji(winner.character) }}
        </div>
        <h2 class="winner-name">{{ winner.name }}</h2>
        <p class="winner-title">获胜者！</p>
        <div class="winner-stats">
          <div class="stat">
            <span class="stat-value">{{ winner.money.toLocaleString() }}</span>
            <span class="stat-label">现金</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ winner.properties.length }}</span>
            <span class="stat-label">地产</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ totalAssets.toLocaleString() }}</span>
            <span class="stat-label">总资产</span>
          </div>
        </div>
      </div>
      
      <div class="rankings-section">
        <h3>🏅 最终排名</h3>
        <div class="rankings-list">
          <div 
            v-for="(player, index) in rankedPlayers" 
            :key="player.id"
            class="rank-item"
            :class="{ 'active': player.id === winner?.id }"
          >
            <div class="rank-number">{{ index + 1 }}</div>
            <div class="rank-avatar" :style="{ backgroundColor: player.color }">
              {{ getCharacterEmoji(player.character) }}
            </div>
            <div class="rank-info">
              <div class="rank-name">{{ player.name }}</div>
              <div class="rank-status">
                <span v-if="player.isBankrupt" class="bankrupt">已破产</span>
                <span v-else class="active">在游戏中</span>
              </div>
            </div>
            <div class="rank-assets">
              <span class="assets-label">总资产</span>
              <span class="assets-value">¥{{ calculatePlayerAssets(player).toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="stats-section">
        <h3>📊 游戏统计</h3>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-number">{{ gameStore.currentTurn }}</div>
            <div class="stat-label">总回合数</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ gameStore.players.length }}</div>
            <div class="stat-label">玩家数量</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ bankruptPlayers.length }}</div>
            <div class="stat-label">破产人数</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ totalProperties }}</div>
            <div class="stat-label">已购地产</div>
          </div>
        </div>
      </div>
      
      <div class="button-group">
        <button class="btn btn-primary" @click="restartGame">
          🔄 再来一局
        </button>
        <button class="btn btn-secondary" @click="goToStart">
          🏠 返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/store/gameStore'

const emit = defineEmits<{
  (e: 'restart'): void
}>()

const gameStore = useGameStore()

const winner = computed(() => gameStore.winner)

const rankedPlayers = computed(() => {
  return [...gameStore.players].sort((a, b) => {
    const assetsA = calculatePlayerAssets(a)
    const assetsB = calculatePlayerAssets(b)
    return assetsB - assetsA
  })
})

const bankruptPlayers = computed(() => {
  return gameStore.players.filter(p => p.isBankrupt)
})

const totalProperties = computed(() => {
  return gameStore.players.reduce((count, player) => count + player.properties.length, 0)
})

const totalAssets = computed(() => {
  if (!winner.value) return 0
  return calculatePlayerAssets(winner.value)
})

const calculatePlayerAssets = (player: typeof gameStore.players[0]): number => {
  let assets = player.money
  
  player.properties.forEach(propId => {
    const property = gameStore.board[propId].property
    if (property) {
      assets += property.mortgaged ? property.mortgageValue : property.price
      assets += property.houses * (property.price / 2)
      assets += property.hotels * property.price
    }
  })
  
  return Math.max(0, assets)
}

const getCharacterEmoji = (character: string): string => {
  const emojis: Record<string, string> = {
    '汽车': '🚗',
    '帽子': '🎩',
    '鞋子': '👟',
    '轮船': '🚢'
  }
  return emojis[character] || '❓'
}

const restartGame = () => {
  emit('restart')
}

const goToStart = () => {
  emit('restart')
}
</script>

<style scoped>
.game-over {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.content-wrapper {
  max-width: 800px;
  width: 100%;
}

.celebration {
  text-align: center;
  margin-bottom: 30px;
}

.trophy {
  font-size: 5rem;
  margin-bottom: 15px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.title {
  color: white;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.winner-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}

.winner-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
}

.winner-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  margin: 0 auto 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.winner-name {
  color: var(--dark-color);
  font-size: 2rem;
  margin-bottom: 5px;
}

.winner-title {
  color: var(--primary-color);
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 25px;
}

.winner-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.stat {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--dark-color);
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: #777;
  margin-top: 5px;
}

.rankings-section,
.stats-section {
  background: white;
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.rankings-section h3,
.stats-section h3 {
  color: var(--dark-color);
  margin-bottom: 20px;
  font-size: 1.3rem;
}

.rankings-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-radius: 12px;
  background: #f8f9fa;
  transition: all 0.3s ease;
}

.rank-item.active {
  background: linear-gradient(135deg, rgba(74, 144, 226, 0.1) 0%, rgba(80, 200, 120, 0.1) 100%);
  border: 2px solid var(--primary-color);
}

.rank-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.1rem;
  margin-right: 15px;
}

.rank-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-right: 15px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.rank-info {
  flex: 1;
}

.rank-name {
  font-weight: 600;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.rank-status {
  font-size: 0.85rem;
}

.rank-status .bankrupt {
  color: var(--danger-color);
}

.rank-status .active {
  color: var(--secondary-color);
}

.rank-assets {
  text-align: right;
}

.assets-label {
  display: block;
  font-size: 0.8rem;
  color: #777;
}

.assets-value {
  display: block;
  font-weight: 700;
  color: var(--dark-color);
  font-size: 1.1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.stat-card {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
}

.stat-card .stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 5px;
}

.stat-card .stat-label {
  font-size: 0.9rem;
  color: #777;
}

.button-group {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 30px;
}

.btn {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: 600;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary-color) 0%, #357abd 100%);
  color: white;
  box-shadow: 0 6px 20px rgba(74, 144, 226, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(74, 144, 226, 0.5);
}

.btn-secondary {
  background: white;
  color: var(--dark-color);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}

.btn-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

@media (max-width: 768px) {
  .winner-stats {
    flex-direction: column;
    gap: 20px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>
