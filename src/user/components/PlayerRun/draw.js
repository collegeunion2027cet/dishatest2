export const HEIGHT = 76
const GROUND = 64

const palette = {
  k: '#0b0d1a',
  w: '#f4f3ea',
  o: '#ffab0a',
  O: '#c77700',
  f: '#f2b88a',
  c: '#22d3ee',
  p: '#8b5cf6',
  P: '#5b34b8',
  s: '#c7c9e8',
  g: '#a3e635',
  G: '#4f8f1f',
  y: '#ffd447',
  n: '#8a4a22',
  r: '#ff4b3e',
}

const HERO_TOP = [
  '....oooooo....',
  '...oooooooo...',
  '..coooooooo...',
  '.ccooffffff...',
  '.ccooffkffk...',
  '.ccooffffff...',
  '..oooffffr....',
  '...oooooo.....',
  '..OOooooooo...',
  '.fOOoooooooff.',
  '.ffOoooooo....',
  '....oooooo....',
]
const HERO_RUN1 = [
  ...HERO_TOP,
  '...pppppppp...',
  '..ppp....ppp..',
  '.ppp......ppw.',
  'www........ww.',
]
const HERO_RUN2 = [
  ...HERO_TOP,
  '....pppppp....',
  '.....pppp.....',
  '.....pppp.....',
  '....wwwwww....',
]
const HERO_JUMP = [
  ...HERO_TOP,
  '..pppppppppp..',
  '.ppp.....pppw.',
  '.ww.......ww..',
  '..............',
]

const BOT_TOP = [
  '.....y......',
  '.....s......',
  '..pppppppp..',
  '.pkkkkkkkkp.',
  '.pkkcckcckp.',
  '.pkkkkkkkkp.',
  '..pppppppp..',
  '...ssssss...',
  '.sssggssss..',
  's..ssssss.s.',
  '...ssssss...',
]
const BOT_RUN1 = [...BOT_TOP, '..PP....PP..', '.PPP....PPP.']
const BOT_RUN2 = [...BOT_TOP, '....PPPP....', '...PPPPPP...']

const BLOB1 = [
  '....gggg....',
  '..gggggggg..',
  '.ggwkggwkgg.',
  '.ggkkggkkgg.',
  'gggggggggggg',
  'ggggkkkkgggg',
  'gggggggggggg',
  '.GG.GG.GG.G.',
]
const BLOB2 = [
  '............',
  '....gggg....',
  '..gggggggg..',
  '.ggwkggwkgg.',
  'gggkkggkkggg',
  'ggggkkkkgggg',
  'gggggggggggg',
  'GG.GG.GG.GG.',
]
const SQUASH = ['..gggggggg..', 'ggkkggggkkgg', 'GGGGGGGGGGGG']

function sprite(ctx, rows, x, bottom) {
  const left = Math.round(x - rows[0].length / 2)
  const top = Math.round(bottom - rows.length)
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(left + i, top + j, 1, 1)
    }
  })
}

function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

function block(ctx, x, y, hit) {
  box(ctx, x - 7, y, 14, 14, '#0b0d1a')
  box(ctx, x - 6, y + 1, 12, 12, hit ? '#7a5a3a' : '#3478f6')
  if (hit) return
  box(ctx, x - 1, y + 3, 2, 8, '#ffd447')
  box(ctx, x - 4, y + 6, 8, 2, '#ffd447')
}

function coin(ctx, x, y, width) {
  box(ctx, x - width / 2, y, Math.max(1, Math.round(width)), 8, '#c77700')
  if (width > 2) {
    box(ctx, x - width / 2 + 1, y + 1, Math.round(width) - 2, 6, '#ffd447')
  }
}

export const CHUNK_W = 280

export function getObstaclesInWindow(worldX, width) {
  const items = []
  const firstIdx = Math.floor((worldX - 60) / CHUNK_W)
  const lastIdx = Math.ceil((worldX + width + 60) / CHUNK_W)

  for (let idx = firstIdx; idx <= lastIdx; idx++) {
    const base = idx * CHUNK_W
    items.push(
      { id: `b1-${idx}`, kind: 'block', x: base + 68, y: 16 },
      { id: `b2-${idx}`, kind: 'block', x: base + 83, y: 16 },
      { id: `c1-${idx}`, kind: 'coin', x: base + 122, y: GROUND - 26 },
      { id: `crate-${idx}`, kind: 'crate', x: base + 154, y: GROUND },
      { id: `c2-${idx}`, kind: 'coin', x: base + 154, y: GROUND - 32 },
      { id: `blob-${idx}`, kind: 'blob', x: base + 218, y: GROUND },
    )
    if (idx % 2 === 1) {
      items.push({ id: `flag-${idx}`, kind: 'flag', x: base + 258, y: GROUND })
    }
  }
  return items
}

export function drawInfiniteLevel(ctx, width, state) {
  ctx.clearRect(0, 0, width, HEIGHT)
  const {
    worldX,
    heroScreenX,
    heroY,
    botY,
    hitIds,
    squashedIds,
    collectedIds,
    particles,
    popups,
    cursor,
    timeSec,
  } = state

  // Parallax retro blue hills
  const hillGap = 96
  const hillStart = Math.floor((worldX * 0.35 - 60) / hillGap)
  const hillEnd = Math.ceil((worldX * 0.35 + width + 60) / hillGap)
  for (let i = hillStart; i <= hillEnd; i++) {
    const hx = i * hillGap - worldX * 0.35
    for (let r = 0; r < 6; r++) {
      box(
        ctx,
        hx - 30 + r * 5,
        GROUND - 4 - r * 4,
        60 - r * 10,
        4,
        Math.abs(i) % 2 ? '#22306a' : '#2b3c80',
      )
    }
  }

  // Scrolling green turf + brick ground
  box(ctx, 0, GROUND, width, 3, '#a3e635')
  box(ctx, 0, GROUND + 3, width, HEIGHT - GROUND - 3, '#b8561f')
  const brickShift = ((worldX % 12) + 12) % 12
  for (let row = 0; row < 2; row++) {
    box(ctx, 0, GROUND + 7 + row * 5, width, 1, '#0b0d1a')
    for (let bx = (row % 2) * 6 - brickShift; bx < width + 12; bx += 12) {
      box(ctx, bx, GROUND + 3 + row * 5, 1, 5, '#0b0d1a')
    }
  }

  // Obstacles & collectibles
  const obstacles = getObstaclesInWindow(worldX, width)
  for (const item of obstacles) {
    const sx = item.x - worldX
    if (item.kind === 'block') {
      const hitAt = hitIds.get(item.id)
      const since = hitAt ? (timeSec - hitAt) * 60 : 0
      const bump =
        hitAt && since > 0 && since < 10 ? Math.sin((since / 10) * Math.PI) * 4 : 0
      block(ctx, sx, item.y - bump, Boolean(hitAt))
    } else if (item.kind === 'crate') {
      box(ctx, sx - 7, GROUND - 13, 14, 13, '#0b0d1a')
      box(ctx, sx - 6, GROUND - 12, 12, 11, '#c98a3c')
      for (let i = 0; i < 10; i++) {
        box(ctx, sx - 5 + i, GROUND - 11 + i, 2, 1, '#8a4a22')
      }
    } else if (item.kind === 'blob') {
      const stomped = squashedIds.has(item.id)
      sprite(
        ctx,
        stomped ? SQUASH : Math.floor(worldX / 10) % 2 ? BLOB1 : BLOB2,
        sx,
        GROUND,
      )
    } else if (item.kind === 'coin') {
      if (collectedIds.has(item.id)) continue
      const spinW = Math.max(1, Math.round(Math.abs(Math.cos(timeSec * 5 + item.x * 0.05)) * 6))
      const bobY = Math.sin(timeSec * 4 + item.x * 0.04) * 2
      coin(ctx, sx, item.y + bobY, spinW)
    } else if (item.kind === 'flag') {
      box(ctx, sx, GROUND - 46, 2, 46, '#c7c9e8')
      box(ctx, sx - 1, GROUND - 49, 4, 3, '#ffd447')
      const passed = sx < heroScreenX + 6
      const fy = passed ? GROUND - 44 : GROUND - 18
      for (let i = 0; i < 12; i++) {
        box(
          ctx,
          sx + 2 + i,
          fy + i / 3,
          1,
          10 - Math.round((i / 3) * 2),
          passed ? '#a3e635' : '#ff4b3e',
        )
      }
    }
  }

  // Particles
  for (const pt of particles) {
    box(ctx, pt.x - worldX, pt.y, pt.size, pt.size, pt.color)
  }

  // Bot & Hero Sprites
  const botScreenX = heroScreenX - 24
  const botFrame = botY > 2 ? BOT_RUN1 : Math.floor(worldX / 6) % 2 ? BOT_RUN1 : BOT_RUN2
  sprite(ctx, botFrame, botScreenX, GROUND - botY)

  const heroFrame =
    heroY > 2 ? HERO_JUMP : Math.floor(worldX / 6) % 2 ? HERO_RUN1 : HERO_RUN2
  sprite(ctx, heroFrame, heroScreenX, GROUND - heroY)

  // Floating pixel score popups
  for (const pop of popups) {
    ctx.font = 'bold 7px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    const px = pop.x - worldX
    ctx.fillStyle = '#0b0d1a'
    ctx.fillText(pop.text, px + 1, pop.y + 1)
    ctx.fillStyle = pop.color
    ctx.fillText(pop.text, px, pop.y)
  }

  // Crisp interactive pixel cursor reticle inside stage
  if (cursor.active) {
    const cx = Math.round(cursor.x)
    const cy = Math.round(cursor.y)
    box(ctx, cx - 5, cy, 3, 1, '#22d3ee')
    box(ctx, cx + 3, cy, 3, 1, '#22d3ee')
    box(ctx, cx, cy - 5, 1, 3, '#22d3ee')
    box(ctx, cx, cy + 3, 1, 3, '#22d3ee')
    box(ctx, cx, cy, 1, 1, '#ffd447')
  }
}
