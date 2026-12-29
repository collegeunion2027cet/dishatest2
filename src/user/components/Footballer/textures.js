import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three'

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const texture = new CanvasTexture(canvas)
  texture.magFilter = NearestFilter
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function jersey(kit, face) {
  return paint(64, 64, (c) => {
    c.fillStyle = kit.shirt
    c.fillRect(0, 0, 64, 64)
    c.fillStyle = kit.stripe
    if (face === 'side') c.fillRect(24, 0, 16, 64)
    else {
      c.fillRect(0, 0, 7, 64)
      c.fillRect(57, 0, 7, 64)
    }
    c.fillStyle = kit.trim
    c.fillRect(0, 58, 64, 6)
    if (face === 'side') return
    c.fillRect(20, 0, 24, 5)
    c.fillStyle = kit.text
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (face === 'back') {
      c.font = '900 13px monospace'
      c.fillText(kit.name, 32, 14)
      c.font = '900 34px monospace'
      c.fillText(kit.number, 32, 40)
    } else {
      c.fillRect(12, 14, 10, 10)
      c.font = '900 20px monospace'
      c.fillText(kit.number, 32, 38)
    }
  })
}

const SHIRTS = [
  '#ffab0a',
  '#e5262b',
  '#3478f6',
  '#8b5cf6',
  '#f4f3ea',
  '#22c55e',
  '#ff5da2',
  '#22d3ee',
]
const SKINS = ['#f2b88a', '#d99a6c', '#a86f4a', '#ffd2a8']
const HAIR = ['#1d120c', '#4a2c17', '#0c0a0a', '#c77700']

export function crowdRow(seed, frame) {
  return paint(512, 32, (c) => {
    const rand = (n) => {
      const v = Math.sin(seed * 37.7 + n * 91.3) * 10000
      return v - Math.floor(v)
    }
    const pick = (list, n) => list[Math.floor(rand(n) * list.length)]
    for (let i = 0; i < 46; i++) {
      const x = i * 11 + Math.floor(rand(i) * 3)
      const cheer = (i + frame + Math.floor(rand(i + 1) * 2)) % 3 === 0
      const y = cheer ? 7 : 10
      const shirt = pick(SHIRTS, i + 2)
      const skin = pick(SKINS, i + 3)
      const rect = (dx, dy, w, h, color) => {
        c.fillStyle = color
        c.fillRect(x + dx, y + dy, w, h)
      }
      rect(1, 9, 9, 32, shirt)
      rect(3, 2, 5, 7, skin)
      rect(2, 0, 7, 3, pick(HAIR, i + 4))
      rect(2, 2, 1, 3, pick(HAIR, i + 4))
      rect(4, 4, 1, 1, '#05070f')
      rect(6, 4, 1, 1, '#05070f')
      rect(4, 7, 3, 1, cheer ? '#5a1010' : skin)
      if (cheer) {
        rect(0, 2, 2, 9, shirt)
        rect(9, 2, 2, 9, shirt)
        rect(0, 0, 2, 2, skin)
        rect(9, 0, 2, 2, skin)
        if (rand(i + 6) > 0.7) rect(1, -3, 9, 3, pick(SHIRTS, i + 7))
      } else {
        rect(0, 10, 1, 8, shirt)
        rect(10, 10, 1, 8, shirt)
      }
    }
  })
}

export function board(text, back, ink) {
  return paint(128, 20, (c) => {
    c.fillStyle = back
    c.fillRect(0, 0, 128, 20)
    c.fillStyle = ink
    c.font = '900 14px monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, 64, 11)
  })
}

export function footballTexture() {
  const rows = [
    '....kkkkk....',
    '..kkwwwwwkk..',
    '.kkwwwkwwwkk.',
    '.kwwwkkkwwwk.',
    'kwwwkkkkkwwwk',
    'kkwwwkkkwwwkk',
    'kkkwwwwwwwkkk',
    'kkwwwwwwwwwkk',
    'kwwkkwwwkkwwk',
    '.kwkkkwkkkwk.',
    '.kwwkwwwkwsk.',
    '..kkssssskk..',
    '....kkkkk....',
  ]
  const colors = { k: '#080d1c', w: '#f4f3ea', s: '#c7c9e8' }
  return paint(13, 13, (c) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (!colors[row[x]]) continue
        c.fillStyle = colors[row[x]]
        c.fillRect(x, y, 1, 1)
      }
    })
  })
}
