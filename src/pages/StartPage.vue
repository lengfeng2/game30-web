<template>
  <div class="start-page">
    <div class="content-wrapper">
      <div class="game-title">
        <h1>🎲 大富翁</h1>
        <p class="subtitle">MONOPOLY</p>
      </div>
      
      <div class="game-card">
        <h2>游戏设置</h2>
        
        <form @submit.prevent="startGame">
          <div class="form-group">
            <label for="playerCount">玩家数量</label>
            <select id="playerCount" v-model="form.playerCount" @change="updatePlayerNames">
              <option :value="2">2人</option>
              <option :value="3">3人</option>
              <option :value="4">4人</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="aiCount">AI玩家数量</label>
            <select id="aiCount" v-model="form.aiCount">
              <option :value="0">无AI</option>
              <option :value="1">1个AI</option>
              <option :value="2">2个AI</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="startingMoney">初始资金</label>
            <select id="startingMoney" v-model="form.startingMoney">
              <option :value="1000">1000元</option>
              <option :value="1500">1500元 (推荐)</option>
              <option :value="2000">2000元</option>
              <option :value="3000">3000元</option>
            </select>
          </div>
          
          <div class="form-group" v-for="i in form.playerCount" :key="i">
            <label :for="'player' + i">玩家{{ i }} 名称</label>
            <input 
              :id="'player' + i" 
              :v-model="form.playerNames[i - 1]" 
              :placeholder="'请输入玩家' + i + '名称'"
              type="text"
              maxlength="10"
            />
          </div>
          
          <div class="button-group">
            <button type="submit" class="btn btn-primary">
              开始游戏
            </button>
          </div>
        </form>
      </div>
      
      <div class="game-rules">
        <h3>🎮 游戏规则</h3>
        <ul>
          <li>通过掷骰子前进，购买地产收取租金</li>
          <li>拥有同颜色组所有地产可建造房屋和酒店</li>
          <li>触发机会/命运卡牌，可能获得奖励或惩罚</li>
          <li>连续掷出三次双数将被送进监狱</li>
          <li>最后资产最高或淘汰所有对手者获胜</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useGameStore } from '@/store/gameStore'

const emit = defineEmits<{
  (e: 'startGame'): void
}>()

const gameStore = useGameStore()

const form = reactive({
  playerCount: 2,
  aiCount: 0,
  startingMoney: 1500,
  playerNames: ['玩家1', '玩家2']
})

const updatePlayerNames = () => {
  while (form.playerNames.length < form.playerCount) {
    form.playerNames.push(`玩家${form.playerNames.length + 1}`)
  }
  while (form.playerNames.length > form.playerCount) {
    form.playerNames.pop()
  }
}

const startGame = () => {
  const maxPlayers = 4
  if (form.playerCount + form.aiCount > maxPlayers) {
    alert(`最多只能有 ${maxPlayers} 个玩家！`)
    return
  }
  
  const validPlayerNames = form.playerNames.filter(name => name.trim() !== '')
  if (validPlayerNames.length !== form.playerCount) {
    alert('请输入所有玩家的名称！')
    return
  }
  
  gameStore.gameConfig.playerCount = form.playerCount
  gameStore.gameConfig.aiCount = form.aiCount
  gameStore.gameConfig.startingMoney = form.startingMoney
  
  emit('startGame')
}
</script>

<style scoped>
.start-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.content-wrapper {
  max-width: 600px;
  width: 100%;
}

.game-title {
  text-align: center;
  margin-bottom: 30px;
}

.game-title h1 {
  font-size: 3.5rem;
  color: white;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.3);
  margin-bottom: 10px;
}

.subtitle {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 10px;
  text-transform: uppercase;
}

.game-card {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.game-card h2 {
  text-align: center;
  color: var(--dark-color);
  margin-bottom: 25px;
  font-size: 1.8rem;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--dark-color);
}

.form-group select,
.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: var(--border-radius);
  font-size: 16px;
  transition: all 0.3s ease;
}

.form-group select:focus,
.form-group input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
}

.button-group {
  margin-top: 30px;
  text-align: center;
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary-color) 0%, #357abd 100%);
  color: white;
  padding: 15px 50px;
  font-size: 18px;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(74, 144, 226, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 144, 226, 0.5);
}

.btn-primary:active {
  transform: translateY(0);
}

.game-rules {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.game-rules h3 {
  color: var(--dark-color);
  margin-bottom: 15px;
  text-align: center;
}

.game-rules ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.game-rules li {
  padding: 8px 0;
  padding-left: 25px;
  position: relative;
  color: #555;
  line-height: 1.5;
}

.game-rules li::before {
  content: '•';
  position: absolute;
  left: 8px;
  color: var(--primary-color);
  font-weight: bold;
}

@media (max-width: 768px) {
  .game-title h1 {
    font-size: 2.5rem;
  }
  
  .game-card {
    padding: 20px;
  }
  
  .btn-primary {
    width: 100%;
    padding: 15px;
  }
}
</style>
