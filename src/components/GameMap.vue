<template>
  <div class="game-map" ref="mapContainer">
    <canvas ref="canvasElement"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { useGameStore } from '@/store/gameStore'
import * as PIXI from 'pixi.js'
import { getColorGroupColor } from '@/utils/gameInitializer'

const emit = defineEmits<{
  (e: 'tileClick', tileId: number): void
}>()

const gameStore = useGameStore()

const mapContainer = ref<HTMLElement | null>(null)
const canvasElement = ref<HTMLCanvasElement | null>(null)

let app: PIXI.Application | null = null
let tiles: PIXI.Sprite[] = []
let playerTokens: PIXI.Sprite[] = []
let textLabels: PIXI.Text[] = []

const TILE_SIZE = 60
const BOARD_SIZE = 11
const MAP_SIZE = BOARD_SIZE * TILE_SIZE

const colors: Record<string, number> = {
  brown: 0x8B4513,
  lightblue: 0x87CEEB,
  purple: 0x800080,
  orange: 0xFFA500,
  red: 0xFF0000,
  yellow: 0xFFFF00,
  green: 0x008000,
  darkblue: 0x00008B
}

const getTilePosition = (index: number): { x: number; y: number } => {
  if (index < 11) {
    return { x: (10 - index) * TILE_SIZE, y: MAP_SIZE - TILE_SIZE }
  } else if (index < 21) {
    return { x: 0, y: (20 - index) * TILE_SIZE }
  } else if (index < 31) {
    return { x: (index - 20) * TILE_SIZE, y: 0 }
  } else {
    return { x: MAP_SIZE - TILE_SIZE, y: (index - 30) * TILE_SIZE }
  }
}

const createTile = (index: number): PIXI.Container => {
  const container = new PIXI.Container()
  const { x, y } = getTilePosition(index)
  container.x = x
  container.y = y
  
  const tile = gameStore.board[index]
  const property = tile?.property
  
  const background = new PIXI.Graphics()
  
  let bgColor = 0xFFFFFF
  let borderColor = 0x333333
  
  if (property?.type === 'go') {
    bgColor = 0xFFE4E1
  } else if (property?.type === 'jail' || property?.type === 'goToJail') {
    bgColor = 0xFFE4B5
  } else if (property?.type === 'freeParking') {
    bgColor = 0xE0FFFF
  } else if (property?.type === 'tax') {
    bgColor = 0xFFB6C1
  } else if (property?.type === 'chance') {
    bgColor = 0xFFA07A
  } else if (property?.type === 'communityChest') {
    bgColor = 0x98FB98
  } else if (property?.type === 'railroad') {
    bgColor = 0xD3D3D3
  } else if (property?.type === 'utility') {
    bgColor = 0xC0C0C0
  }
  
  background.beginFill(bgColor)
  background.lineStyle(2, borderColor)
  background.drawRect(0, 0, TILE_SIZE, TILE_SIZE)
  background.endFill()
  container.addChild(background)
  
  if (property?.type === 'street' && property.colorGroup) {
    const colorBar = new PIXI.Graphics()
    const colorHex = colors[property.colorGroup] || 0x808080
    
    colorBar.beginFill(colorHex)
    
    if (index < 11) {
      colorBar.drawRect(0, 0, TILE_SIZE, 10)
    } else if (index < 21) {
      colorBar.drawRect(TILE_SIZE - 10, 0, 10, TILE_SIZE)
    } else if (index < 31) {
      colorBar.drawRect(0, TILE_SIZE - 10, TILE_SIZE, 10)
    } else {
      colorBar.drawRect(0, 0, 10, TILE_SIZE)
    }
    
    colorBar.endFill()
    container.addChild(colorBar)
  }
  
  if (property?.owner !== null) {
    const ownerIndicator = new PIXI.Graphics()
    const owner = gameStore.players.find(p => p.id === property.owner)
    
    if (owner) {
      const colorHex = parseInt(owner.color.replace('#', ''), 16)
      ownerIndicator.beginFill(colorHex, 0.5)
      ownerIndicator.drawCircle(TILE_SIZE / 2, TILE_SIZE / 2, 8)
      ownerIndicator.endFill()
      container.addChild(ownerIndicator)
    }
  }
  
  if (property?.type === 'street' && (property.houses > 0 || property.hotels > 0)) {
    const houseColor = 0x228B22
    const hotelColor = 0xDC143C
    
    if (property.hotels > 0) {
      const hotel = new PIXI.Graphics()
      hotel.beginFill(hotelColor)
      hotel.drawRect(TILE_SIZE / 2 - 12, TILE_SIZE / 2 - 8, 24, 16)
      hotel.endFill()
      container.addChild(hotel)
    } else {
      for (let i = 0; i < property.houses; i++) {
        const house = new PIXI.Graphics()
        house.beginFill(houseColor)
        house.drawRect(5 + i * 14, TILE_SIZE - 20, 12, 12)
        house.endFill()
        container.addChild(house)
      }
    }
  }
  
  const nameText = new PIXI.Text(
    property?.name?.substring(0, 4) || '',
    new PIXI.TextStyle({
      fontSize: 9,
      fill: 0x333333,
      fontWeight: 'bold',
      wordWrap: true,
      wordWrapWidth: TILE_SIZE - 8
    })
  )
  nameText.x = 4
  nameText.y = 12
  container.addChild(nameText)
  
  container.interactive = true
  container.on('click', () => emit('tileClick', index))
  container.on('tap', () => emit('tileClick', index))
  container.cursor = 'pointer'
  
  return container
}

const createPlayerToken = (player: typeof gameStore.players[0], index: number): PIXI.Container => {
  const container = new PIXI.Container()
  
  const colorHex = parseInt(player.color.replace('#', ''), 16)
  
  const token = new PIXI.Graphics()
  token.beginFill(colorHex)
  token.lineStyle(2, 0xFFFFFF)
  token.drawCircle(0, 0, 12)
  token.endFill()
  container.addChild(token)
  
  const text = new PIXI.Text(
    player.name.charAt(0),
    new PIXI.TextStyle({
      fontSize: 14,
      fill: 0xFFFFFF,
      fontWeight: 'bold'
    })
  )
  text.anchor.set(0.5)
  container.addChild(text)
  
  updatePlayerTokenPosition(container, player, index)
  
  return container
}

const updatePlayerTokenPosition = (
  container: PIXI.Container, 
  player: typeof gameStore.players[0],
  index: number
) => {
  const { x, y } = getTilePosition(player.position)
  
  const offsetX = (index % 2 === 0 ? -1 : 1) * 15
  const offsetY = Math.floor(index / 2) * 15 - 7
  
  container.x = x + TILE_SIZE / 2 + offsetX
  container.y = y + TILE_SIZE / 2 + offsetY
  
  container.visible = !player.isBankrupt
}

const initializePIXI = async () => {
  if (!canvasElement.value) return
  
  app = new PIXI.Application({
    width: MAP_SIZE,
    height: MAP_SIZE,
    view: canvasElement.value,
    backgroundColor: 0xF5F5F5,
    antialias: true
  })
  
  createBoard()
  createPlayerTokens()
  
  watch(
    () => gameStore.players.map(p => p.position),
    () => updatePlayerTokens()
  )
  
  watch(
    () => gameStore.board.map(t => t.property?.owner),
    () => refreshBoard()
  )
}

const createBoard = () => {
  if (!app) return
  
  for (let i = 0; i < 40; i++) {
    const tileContainer = createTile(i)
    app.stage.addChild(tileContainer)
  }
}

const createPlayerTokens = () => {
  if (!app) return
  
  gameStore.players.forEach((player, index) => {
    const token = createPlayerToken(player, index)
    app!.stage.addChild(token)
  })
}

const updatePlayerTokens = () => {
  if (!app) return
  
  gameStore.players.forEach((player, index) => {
    const token = app!.stage.children.find((child, i) => i >= 40 && i - 40 === index)
    if (token) {
      updatePlayerTokenPosition(token as PIXI.Container, player, index)
    }
  })
}

const refreshBoard = () => {
  if (!app) return
  
  for (let i = app.stage.children.length - 1; i >= 40; i--) {
    app.stage.removeChildAt(i)
  }
  
  createPlayerTokens()
}

const handleTileClick = (tileId: number) => {
  emit('tileClick', tileId)
}

onMounted(() => {
  initializePIXI()
})

onUnmounted(() => {
  if (app) {
    app.destroy(true, { children: true })
    app = null
  }
})
</script>

<style scoped>
.game-map {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.game-map canvas {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
</style>
