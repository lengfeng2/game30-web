import type { Player, Property, Tile, Card, PropertyType, CardEffect } from '@/types'

const characters = [
  { name: '汽车', color: '#e74c3c' },
  { name: '帽子', color: '#3498db' },
  { name: '鞋子', color: '#2ecc71' },
  { name: '轮船', color: '#9b59b6' }
]

export const createPlayers = (playerNames: string[], aiCount: number, startingMoney: number): Player[] => {
  const players: Player[] = []
  const totalPlayers = playerNames.length + aiCount
  
  for (let i = 0; i < totalPlayers; i++) {
    const character = characters[i % characters.length]
    const isAI = i >= playerNames.length
    
    players.push({
      id: i,
      name: isAI ? `AI玩家${i - playerNames.length + 1}` : playerNames[i],
      character: character.name,
      color: character.color,
      money: startingMoney,
      position: 0,
      properties: [],
      cards: [],
      isInJail: false,
      jailTurns: 0,
      hasGetOutOfJailCard: false,
      isBankrupt: false,
      isAI
    })
  }
  
  return players
}

export const createBoard = (): Tile[] => {
  const properties: Property[] = [
    { id: 0, name: '起点', type: 'go', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 0 },
    { id: 1, name: '地中海大道', type: 'street', price: 60, rent: [2, 10, 30, 90, 160, 250], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 30, colorGroup: 'brown', position: 1 },
    { id: 2, name: '社区基金', type: 'communityChest', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 2 },
    { id: 3, name: '波罗的海大道', type: 'street', price: 60, rent: [4, 20, 60, 180, 320, 450], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 30, colorGroup: 'brown', position: 3 },
    { id: 4, name: '收入税', type: 'tax', price: 200, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 4 },
    { id: 5, name: '阅读铁路', type: 'railroad', price: 200, rent: [25], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 100, colorGroup: '', position: 5 },
    { id: 6, name: '东方大道', type: 'street', price: 100, rent: [6, 30, 90, 270, 400, 550], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 50, colorGroup: 'lightblue', position: 6 },
    { id: 7, name: '机会卡', type: 'chance', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 7 },
    { id: 8, name: '佛蒙特大道', type: 'street', price: 100, rent: [6, 30, 90, 270, 400, 550], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 50, colorGroup: 'lightblue', position: 8 },
    { id: 9, name: '康涅狄格大道', type: 'street', price: 120, rent: [8, 40, 100, 300, 450, 600], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 60, colorGroup: 'lightblue', position: 9 },
    { id: 10, name: '监狱', type: 'jail', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 10 },
    { id: 11, name: '圣查尔斯广场', type: 'street', price: 140, rent: [10, 50, 150, 450, 625, 750], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 70, colorGroup: 'purple', position: 11 },
    { id: 12, name: '电力公司', type: 'utility', price: 150, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 75, colorGroup: '', position: 12 },
    { id: 13, name: '州立大道', type: 'street', price: 140, rent: [10, 50, 150, 450, 625, 750], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 70, colorGroup: 'purple', position: 13 },
    { id: 14, name: '弗吉尼亚大道', type: 'street', price: 160, rent: [12, 60, 180, 500, 700, 900], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 80, colorGroup: 'purple', position: 14 },
    { id: 15, name: '宾夕法尼亚铁路', type: 'railroad', price: 200, rent: [25], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 100, colorGroup: '', position: 15 },
    { id: 16, name: '圣詹姆斯广场', type: 'street', price: 180, rent: [14, 70, 200, 550, 750, 950], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 90, colorGroup: 'orange', position: 16 },
    { id: 17, name: '社区基金', type: 'communityChest', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 17 },
    { id: 18, name: '田纳西大道', type: 'street', price: 180, rent: [14, 70, 200, 550, 750, 950], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 90, colorGroup: 'orange', position: 18 },
    { id: 19, name: '纽约大道', type: 'street', price: 200, rent: [16, 80, 220, 600, 800, 1000], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 100, colorGroup: 'orange', position: 19 },
    { id: 20, name: '免费停车场', type: 'freeParking', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 20 },
    { id: 21, name: '肯塔基大道', type: 'street', price: 220, rent: [18, 90, 250, 700, 875, 1050], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 110, colorGroup: 'red', position: 21 },
    { id: 22, name: '机会卡', type: 'chance', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 22 },
    { id: 23, name: '印第安纳大道', type: 'street', price: 220, rent: [18, 90, 250, 700, 875, 1050], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 110, colorGroup: 'red', position: 23 },
    { id: 24, name: '伊利诺伊大道', type: 'street', price: 240, rent: [20, 100, 300, 750, 925, 1100], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 120, colorGroup: 'red', position: 24 },
    { id: 25, name: 'B&O铁路', type: 'railroad', price: 200, rent: [25], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 100, colorGroup: '', position: 25 },
    { id: 26, name: '大西洋大道', type: 'street', price: 260, rent: [22, 110, 330, 800, 975, 1200], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 130, colorGroup: 'yellow', position: 26 },
    { id: 27, name: 'Ventnor大道', type: 'street', price: 260, rent: [22, 110, 330, 800, 975, 1200], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 130, colorGroup: 'yellow', position: 27 },
    { id: 28, name: '自来水厂', type: 'utility', price: 150, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 75, colorGroup: '', position: 28 },
    { id: 29, name: 'Marvin花园', type: 'street', price: 280, rent: [24, 120, 360, 850, 1025, 1200], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 140, colorGroup: 'yellow', position: 29 },
    { id: 30, name: '进监狱', type: 'goToJail', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 30 },
    { id: 31, name: '太平洋大道', type: 'street', price: 300, rent: [26, 130, 390, 900, 1100, 1275], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 150, colorGroup: 'green', position: 31 },
    { id: 32, name: 'North Carolina大道', type: 'street', price: 300, rent: [26, 130, 390, 900, 1100, 1275], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 150, colorGroup: 'green', position: 32 },
    { id: 33, name: '社区基金', type: 'communityChest', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 33 },
    { id: 34, name: '宾夕法尼亚大道', type: 'street', price: 320, rent: [28, 150, 450, 1000, 1200, 1400], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 160, colorGroup: 'green', position: 34 },
    { id: 35, name: '短途铁路', type: 'railroad', price: 200, rent: [25], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 100, colorGroup: '', position: 35 },
    { id: 36, name: '机会卡', type: 'chance', price: 0, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 36 },
    { id: 37, name: '公园广场', type: 'street', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 175, colorGroup: 'darkblue', position: 37 },
    { id: 38, name: '奢侈税', type: 'tax', price: 100, rent: [0], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 0, colorGroup: '', position: 38 },
    { id: 39, name: '木板路', type: 'street', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], owner: null, houses: 0, hotels: 0, mortgaged: false, mortgageValue: 200, colorGroup: 'darkblue', position: 39 }
  ]

  const tiles: Tile[] = properties.map(prop => ({
    id: prop.id,
    position: prop.position,
    type: prop.type,
    property: prop
  }))

  return tiles
}

export const createCards = (type: 'chance' | 'communityChest'): Card[] => {
  let cards: Omit<Card, 'isUsed'>[] = []

  if (type === 'chance') {
    cards = [
      { id: 1, type: 'chance', name: '前进到起点', description: '前进到起点，经过起点获得200元', effect: { type: 'move', position: 0 } },
      { id: 2, type: 'chance', name: '前进到伊利诺伊大道', description: '前进到伊利诺伊大道，经过起点获得200元', effect: { type: 'move', position: 24 } },
      { id: 3, type: 'chance', name: '前进到圣查尔斯广场', description: '前进到圣查尔斯广场，经过起点获得200元', effect: { type: 'move', position: 11 } },
      { id: 4, type: 'chance', name: '前进到最近的铁路', description: '前进到最近的铁路，如果有人拥有，支付双倍租金', effect: { type: 'moveToNearest', propertyType: 'railroad' } },
      { id: 5, type: 'chance', name: '前进到最近的铁路', description: '前进到最近的铁路，如果有人拥有，支付双倍租金', effect: { type: 'moveToNearest', propertyType: 'railroad' } },
      { id: 6, type: 'chance', name: '前进到最近的公共设施', description: '前进到最近的公共设施，如果有人拥有，投掷骰子支付10倍租金', effect: { type: 'moveToNearest', propertyType: 'utility' } },
      { id: 7, type: 'chance', name: '银行支付股息', description: '银行支付你50元股息', effect: { type: 'money', amount: 50 } },
      { id: 8, type: 'chance', name: '出狱卡', description: '这张卡可以在需要时使用，出狱免费', effect: { type: 'getOutOfJail' } },
      { id: 9, type: 'chance', name: '后退3格', description: '后退3格', effect: { type: 'move', position: -3 } },
      { id: 10, type: 'chance', name: '去监狱', description: '直接去监狱，经过起点不得钱', effect: { type: 'goToJail' } },
      { id: 11, type: 'chance', name: '进行房屋维修', description: '每栋房屋支付25元，每间酒店支付100元', effect: { type: 'repairProperty', housesCost: 25, hotelsCost: 100 } },
      { id: 12, type: 'chance', name: '支付穷税', description: '支付15元', effect: { type: 'money', amount: -15 } },
      { id: 13, type: 'chance', name: '前进到Reading铁路', description: '前进到Reading铁路，经过起点获得200元', effect: { type: 'move', position: 5 } },
      { id: 14, type: 'chance', name: '前进到木板路', description: '前进到木板路', effect: { type: 'move', position: 39 } },
      { id: 15, type: 'chance', name: '建筑贷款到期', description: '银行收取你150元', effect: { type: 'money', amount: -150 } },
      { id: 16, type: 'chance', name: '赢得赛马', description: '获得100元', effect: { type: 'money', amount: 100 } }
    ]
  } else {
    cards = [
      { id: 1, type: 'communityChest', name: '前进到起点', description: '前进到起点，经过起点获得200元', effect: { type: 'move', position: 0 } },
      { id: 2, type: 'communityChest', name: '银行错误', description: '银行错误，多付给你200元', effect: { type: 'money', amount: 200 } },
      { id: 3, type: 'communityChest', name: '医生收费', description: '支付医生费用50元', effect: { type: 'money', amount: -50 } },
      { id: 4, type: 'communityChest', name: '人寿保险到期', description: '人寿保险到期，获得100元', effect: { type: 'money', amount: 100 } },
      { id: 5, type: 'communityChest', name: '去监狱', description: '直接去监狱，经过起点不得钱', effect: { type: 'goToJail' } },
      { id: 6, type: 'communityChest', name: '医院费用', description: '支付医院费用100元', effect: { type: 'money', amount: -100 } },
      { id: 7, type: 'communityChest', name: '学校费用', description: '支付学校费用50元', effect: { type: 'money', amount: -50 } },
      { id: 8, type: 'communityChest', name: '出狱卡', description: '这张卡可以在需要时使用，出狱免费', effect: { type: 'getOutOfJail' } },
      { id: 9, type: 'communityChest', name: '生日', description: '每位玩家给你10元', effect: { type: 'collectFromAll', amount: 10 } },
      { id: 10, type: 'communityChest', name: '股票分红', description: '股票分红，获得50元', effect: { type: 'money', amount: 50 } },
      { id: 11, type: 'communityChest', name: '税务退款', description: '税务退款，获得20元', effect: { type: 'money', amount: 20 } },
      { id: 12, type: 'communityChest', name: '咨询费用', description: '支付50元咨询费用', effect: { type: 'money', amount: -50 } },
      { id: 13, type: 'communityChest', name: '街道维修', description: '进行街道维修，每栋房屋40元，每间酒店115元', effect: { type: 'repairProperty', housesCost: 40, hotelsCost: 115 } },
      { id: 14, type: 'communityChest', name: '选美比赛', description: '你在选美比赛中获得第二名，获得10元', effect: { type: 'money', amount: 10 } },
      { id: 15, type: 'communityChest', name: '遗产', description: '继承遗产，获得100元', effect: { type: 'money', amount: 100 } },
      { id: 16, type: 'communityChest', name: '董事会费用', description: '支付董事会费用，每位玩家50元', effect: { type: 'payToAll', amount: 50 } }
    ]
  }

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }

  return cards.map(card => ({ ...card, isUsed: false }))
}

export const getColorGroupColor = (colorGroup: string): string => {
  const colorMap: Record<string, string> = {
    brown: '#8B4513',
    lightblue: '#87CEEB',
    purple: '#800080',
    orange: '#FFA500',
    red: '#FF0000',
    yellow: '#FFFF00',
    green: '#008000',
    darkblue: '#00008B'
  }
  return colorMap[colorGroup] || '#808080'
}
