export const HEIGHT = 96
const GROUND = 80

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

export function drawLevel(ctx, width, p) {
  ctx.clearRect(0, 0, width, HEIGHT)
  const x = -16 + p * (width + 32)
  const botX = x - 24
  const reach = Math.min(17, width * 0.09)

  const blocks = [width * 0.24, width * 0.24 + 15]
  const crate = width * 0.53
  const blob = width * 0.73
  const flag = width * 0.92

  const height = (at) =>
    Math.max(
      0,
      ...[
        [blocks[0] + 7, 22],
        [crate, 24],
        [blob - 4, 18],
      ].map(([c, h]) => h * (1 - ((at - c) / reach) ** 2)),
    )

  for (let i = 0; i * 90 < width + 90; i++) {
    const hx = i * 90 + 20 - p * 24
    for (let r = 0; r < 6; r++) {
      box(
        ctx,
        hx - 30 + r * 5,
        GROUND - 4 - r * 4,
        60 - r * 10,
        4,
        i % 2 ? '#22306a' : '#2b3c80',
      )
    }
    const cx = i * 90 + 55 - p * 50
    box(ctx, cx, 14 + (i % 3) * 7, 22, 6, '#c7c9e8')
    box(ctx, cx + 5, 10 + (i % 3) * 7, 11, 4, '#c7c9e8')
  }

  box(ctx, 0, GROUND, width, 3, '#a3e635')
  box(ctx, 0, GROUND + 3, width, HEIGHT - GROUND - 3, '#b8561f')
  for (let row = 0; row < 3; row++) {
    box(ctx, 0, GROUND + 7 + row * 5, width, 1, '#0b0d1a')
    for (let bx = (row % 2) * 6; bx < width; bx += 12) {
      box(ctx, bx, GROUND + 3 + row * 5, 1, 5, '#0b0d1a')
    }
  }

  const hitAt = blocks[0] + 7
  blocks.forEach((bx, i) => {
    const since = x - hitAt - i * 3
    const bump =
      since > 0 && since < 8 ? Math.sin((since / 8) * Math.PI) * 4 : 0
    block(ctx, bx, 28 - bump, since > 0)
    if (since > 0 && since < 36) {
      coin(
        ctx,
        bx,
        18 - Math.sin((since / 36) * Math.PI) * 14,
        Math.abs(Math.cos(since / 4)) * 6,
      )
    }
  })

  box(ctx, crate - 7, GROUND - 13, 14, 13, '#0b0d1a')
  box(ctx, crate - 6, GROUND - 12, 12, 11, '#c98a3c')
  for (let i = 0; i < 10; i++) {
    box(ctx, crate - 5 + i, GROUND - 11 + i, 2, 1, '#8a4a22')
  }

  const stomped = x >= blob - 3
  sprite(
    ctx,
    stomped ? SQUASH : Math.floor(x / 6) % 2 ? BLOB1 : BLOB2,
    blob,
    GROUND,
  )
  if (stomped && x < blob + 22) {
    coin(ctx, blob, GROUND - 16 - (x - blob), 5)
  }

  box(ctx, flag, GROUND - 46, 2, 46, '#c7c9e8')
  box(ctx, flag - 1, GROUND - 49, 4, 3, '#ffd447')
  const raised = Math.min(Math.max((x - flag + 20) / 30, 0), 1)
  const fy = GROUND - 14 - raised * 30
  for (let i = 0; i < 12; i++) {
    box(
      ctx,
      flag + 2 + i,
      fy + i / 3,
      1,
      10 - Math.round((i / 3) * 2),
      '#ff4b3e',
    )
  }

  const runner = (at, run1, run2, jump) => {
    const h = height(at)
    const frame = h > 2 ? jump : Math.floor(at / 6) % 2 ? run1 : run2
    sprite(ctx, frame, at, GROUND - h)
  }
  runner(botX, BOT_RUN1, BOT_RUN2, BOT_RUN1)
  runner(x, HERO_RUN1, HERO_RUN2, HERO_JUMP)
}
