import {
  ArrowLeft,
  Circle,
  Download,
  Eraser,
  Minus,
  PaintBucket,
  Paintbrush,
  Pencil,
  Pipette,
  RotateCcw,
  SprayCan,
  Square,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const MS_PALETTE_TOP = [
  '#000000',
  '#808080',
  '#800000',
  '#808000',
  '#008000',
  '#008080',
  '#000080',
  '#800080',
  '#ff7849',
  '#004040',
  '#0080ff',
  '#004080',
  '#8b5cf6',
  '#804000',
]

const MS_PALETTE_BOTTOM = [
  '#ffffff',
  '#c0c0c0',
  '#ff0000',
  '#ffd447',
  '#a3e635',
  '#22d3ee',
  '#3478f6',
  '#ff5da2',
  '#ffff80',
  '#00ff80',
  '#80ffff',
  '#8080ff',
  '#ff0080',
  '#ffab0a',
]

const TOOLS = [
  { id: 'pencil', label: 'Pencil', icon: Pencil, hint: 'Draws a crisp free-form pixel line.' },
  { id: 'brush', label: 'Brush', icon: Paintbrush, hint: 'Paints smooth strokes with the selected size.' },
  { id: 'spray', label: 'Airbrush', icon: SprayCan, hint: 'Sprays speckled retro pixels across the canvas.' },
  { id: 'fill', label: 'Fill Color', icon: PaintBucket, hint: 'Fills an enclosed area with the active color.' },
  { id: 'eraser', label: 'Eraser', icon: Eraser, hint: 'Erases back to the blank white canvas.' },
  { id: 'picker', label: 'Pick Color', icon: Pipette, hint: 'Samples a color directly from the canvas.' },
  { id: 'line', label: 'Line', icon: Minus, hint: 'Click and drag to draw a straight line.' },
  { id: 'rect', label: 'Rectangle', icon: Square, hint: 'Click and drag to draw a rectangle outline.' },
  { id: 'circle', label: 'Ellipse', icon: Circle, hint: 'Click and drag to draw a circle or ellipse.' },
]

const BRUSH_SIZES = [2, 6, 12, 22]

function hexToRgba(hex) {
  const clean = hex.replace('#', '')
  const num = Number.parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255]
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}

function floodFillCanvas(ctx, startX, startY, fillHex) {
  const { width, height } = ctx.canvas
  const x0 = Math.floor(startX)
  const y0 = Math.floor(startY)
  if (x0 < 0 || y0 < 0 || x0 >= width || y0 >= height) return

  const img = ctx.getImageData(0, 0, width, height)
  const data = img.data
  const [fr, fg, fb, fa] = hexToRgba(fillHex)
  const startIdx = (y0 * width + x0) * 4
  const sr = data[startIdx]
  const sg = data[startIdx + 1]
  const sb = data[startIdx + 2]
  const sa = data[startIdx + 3]

  if (sr === fr && sg === fg && sb === fb && sa === fa) return

  const tol = 28
  const matches = (idx) =>
    Math.abs(data[idx] - sr) <= tol &&
    Math.abs(data[idx + 1] - sg) <= tol &&
    Math.abs(data[idx + 2] - sb) <= tol &&
    Math.abs(data[idx + 3] - sa) <= tol

  const visited = new Uint8Array(width * height)
  const stack = new Int32Array(width * height)
  let top = 0
  stack[top++] = y0 * width + x0
  visited[y0 * width + x0] = 1

  while (top > 0) {
    const pos = stack[--top]
    const px = pos % width
    const py = (pos - px) / width
    const idx = pos * 4

    data[idx] = fr
    data[idx + 1] = fg
    data[idx + 2] = fb
    data[idx + 3] = fa

    if (px > 0) {
      const left = pos - 1
      if (!visited[left] && matches(left * 4)) {
        visited[left] = 1
        stack[top++] = left
      }
    }
    if (px + 1 < width) {
      const right = pos + 1
      if (!visited[right] && matches(right * 4)) {
        visited[right] = 1
        stack[top++] = right
      }
    }
    if (py > 0) {
      const up = pos - width
      if (!visited[up] && matches(up * 4)) {
        visited[up] = 1
        stack[top++] = up
      }
    }
    if (py + 1 < height) {
      const down = pos + width
      if (!visited[down] && matches(down * 4)) {
        visited[down] = 1
        stack[top++] = down
      }
    }
  }

  ctx.putImageData(img, 0, 0)
}

function drawIntroBanner(ctx, w, h, { number, label, count }) {
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)

  const cx = Math.round(w / 2)
  const cy = Math.round(h / 2)
  const scale = Math.max(0.54, Math.min(1.3, Math.min(w / 680, h / 340)))

  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const bw = Math.round(330 * scale)
  const bh = Math.round(192 * scale)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 6])
  ctx.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh)
  ctx.setLineDash([])

  const numSize = Math.round(22 * scale)
  ctx.font = `${numSize}px "Press Start 2P", monospace`
  ctx.fillStyle = '#ff7849'
  ctx.fillText(number || '04', cx, cy - Math.round(54 * scale))

  const titleText = String(label || 'Arts').toUpperCase()
  const titleSize = Math.round(48 * scale)
  ctx.font = `${titleSize}px "Press Start 2P", monospace`
  ctx.fillStyle = '#ff7849'
  ctx.fillText(titleText, cx + 4, cy + 4)
  ctx.fillStyle = '#08070d'
  ctx.fillText(titleText, cx, cy)

  if (count !== null && count !== undefined) {
    const countLabel = `${count} ${count === 1 ? 'EVENT' : 'EVENTS'}`
    const subSize = Math.round(13 * scale)
    ctx.font = `${subSize}px "Press Start 2P", monospace`
    const tw = Math.ceil(ctx.measureText(countLabel).width)
    const pw = tw + Math.round(30 * scale)
    const ph = Math.round(30 * scale)
    const px = cx - pw / 2
    const py = cy + Math.round(46 * scale)

    ctx.fillStyle = '#08070d'
    ctx.fillRect(px, py, pw, ph)
    ctx.strokeStyle = '#ff7849'
    ctx.lineWidth = 2
    ctx.strokeRect(px, py, pw, ph)
    ctx.fillStyle = '#ffd447'
    ctx.fillText(countLabel, cx, py + ph / 2 + 1)
  }

  ctx.restore()
}

export default function PixelArtStudio({
  categoryNumber = '04',
  categoryLabel = 'Arts',
  eventsCount = null,
}) {
  const canvasRef = useRef(null)
  const workspaceRef = useRef(null)
  const drawingRef = useRef(false)
  const hasDrawnRef = useRef(false)
  const startPtRef = useRef({ x: 0, y: 0 })
  const lastPtRef = useRef({ x: 0, y: 0 })
  const snapshotRef = useRef(null)
  const sprayTimerRef = useRef(null)
  const historyRef = useRef([])

  const [tool, setTool] = useState('brush')
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [brushSize, setBrushSize] = useState(6)
  const [cursorCoords, setCursorCoords] = useState(null)
  const [canvasDims, setCanvasDims] = useState({ w: 1200, h: 520 })
  const [canUndo, setCanUndo] = useState(false)

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height)
      historyRef.current.push(snap)
      if (historyRef.current.length > 24) {
        historyRef.current.shift()
      }
      setCanUndo(historyRef.current.length > 0)
    } catch {
      // ignore if canvas size invalid
    }
  }, [])

  const initBlankCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const ws = workspaceRef.current
    if (!canvas || !ws) return

    const rect = ws.getBoundingClientRect()
    const w = Math.max(300, Math.round(rect.width - 12))
    const h = Math.max(260, Math.round(rect.height - 12))
    canvas.width = w
    canvas.height = h
    setCanvasDims({ w, h })

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    drawIntroBanner(ctx, w, h, {
      number: categoryNumber,
      label: categoryLabel,
      count: eventsCount,
    })
    historyRef.current = []
    setCanUndo(false)
  }, [categoryNumber, categoryLabel, eventsCount])

  useEffect(() => {
    initBlankCanvas()

    let cancelled = false
    document.fonts?.load?.('24px "Press Start 2P"').then(() => {
      if (cancelled || hasDrawnRef.current) return
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      drawIntroBanner(ctx, canvas.width, canvas.height, {
        number: categoryNumber,
        label: categoryLabel,
        count: eventsCount,
      })
    })

    const handleResize = () => {
      const canvas = canvasRef.current
      const ws = workspaceRef.current
      if (!canvas || !ws) return
      const rect = ws.getBoundingClientRect()
      const nextW = Math.max(300, Math.round(rect.width - 12))
      const nextH = Math.max(260, Math.round(rect.height - 12))
      if (Math.abs(nextW - canvas.width) < 12 && Math.abs(nextH - canvas.height) < 12) return

      const prevCtx = canvas.getContext('2d', { willReadFrequently: true })
      if (!hasDrawnRef.current) {
        canvas.width = nextW
        canvas.height = nextH
        setCanvasDims({ w: nextW, h: nextH })
        drawIntroBanner(prevCtx, nextW, nextH, {
          number: categoryNumber,
          label: categoryLabel,
          count: eventsCount,
        })
        return
      }
      const saved = prevCtx.getImageData(0, 0, canvas.width, canvas.height)
      canvas.width = nextW
      canvas.height = nextH
      setCanvasDims({ w: nextW, h: nextH })
      prevCtx.fillStyle = '#ffffff'
      prevCtx.fillRect(0, 0, nextW, nextH)
      prevCtx.putImageData(saved, 0, 0)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', handleResize)
    }
  }, [initBlankCanvas, categoryNumber, categoryLabel, eventsCount])

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || historyRef.current.length === 0) return
    const prev = historyRef.current.pop()
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.putImageData(prev, 0, 0)
    setCanUndo(historyRef.current.length > 0)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleUndo])

  const handleClear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    hasDrawnRef.current = true
    pushHistory()
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.fillStyle = bgColor || '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const handleSave = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'disha-27-paint.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: Math.max(0, Math.min(canvas.width - 1, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height - 1, (e.clientY - rect.top) * scaleY)),
    }
  }

  const drawSprayAt = (ctx, x, y, colorHex, radius) => {
    ctx.fillStyle = colorHex
    const drops = Math.max(14, radius * 3)
    for (let i = 0; i < drops; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = Math.random() * (radius + 6)
      const dx = Math.round(x + Math.cos(angle) * dist)
      const dy = Math.round(y + Math.sin(angle) * dist)
      ctx.fillRect(dx, dy, 2, 2)
    }
  }

  const drawStrokeSegment = (ctx, p1, p2, activeTool, activeColor, size) => {
    if (activeTool === 'spray') {
      drawSprayAt(ctx, p2.x, p2.y, activeColor, size)
      return
    }

    const strokeColor = activeTool === 'eraser' ? bgColor : activeColor
    const lineW =
      activeTool === 'pencil'
        ? Math.max(2, Math.min(size, 4))
        : activeTool === 'eraser'
          ? size + 8
          : size

    ctx.save()
    ctx.strokeStyle = strokeColor
    ctx.fillStyle = strokeColor
    ctx.lineWidth = lineW
    ctx.lineCap = activeTool === 'eraser' ? 'square' : 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(p1.x, p1.y)
    ctx.lineTo(p2.x, p2.y)
    ctx.stroke()
    ctx.restore()
  }

  const drawShapePreview = (ctx, p1, p2, activeTool, activeColor, size) => {
    ctx.save()
    ctx.strokeStyle = activeColor
    ctx.lineWidth = Math.max(2, size)
    ctx.lineCap = 'square'
    ctx.lineJoin = 'miter'
    ctx.beginPath()

    if (activeTool === 'line') {
      ctx.moveTo(p1.x, p1.y)
      ctx.lineTo(p2.x, p2.y)
    } else if (activeTool === 'rect') {
      ctx.strokeRect(
        Math.min(p1.x, p2.x),
        Math.min(p1.y, p2.y),
        Math.abs(p2.x - p1.x),
        Math.abs(p2.y - p1.y),
      )
    } else if (activeTool === 'circle') {
      const cx = (p1.x + p2.x) / 2
      const cy = (p1.y + p2.y) / 2
      const rx = Math.abs(p2.x - p1.x) / 2
      const ry = Math.abs(p2.y - p1.y) / 2
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2)
    }

    ctx.stroke()
    ctx.restore()
  }

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse' && e.button !== 2) return
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const pt = getCanvasPoint(e)
    const activeColor = e.button === 2 ? bgColor : fgColor

    setCursorCoords({ x: Math.round(pt.x), y: Math.round(pt.y) })

    if (tool === 'picker') {
      const px = ctx.getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data
      const picked = rgbToHex(px[0], px[1], px[2])
      if (e.button === 2) setBgColor(picked)
      else setFgColor(picked)
      setTool('brush')
      return
    }

    pushHistory()
    hasDrawnRef.current = true

    if (tool === 'fill') {
      floodFillCanvas(ctx, pt.x, pt.y, activeColor)
      return
    }

    canvas.setPointerCapture?.(e.pointerId)
    drawingRef.current = true
    startPtRef.current = pt
    lastPtRef.current = pt

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    } else {
      drawStrokeSegment(ctx, pt, pt, tool, activeColor, brushSize)
      if (tool === 'spray') {
        clearInterval(sprayTimerRef.current)
        sprayTimerRef.current = setInterval(() => {
          if (drawingRef.current) {
            drawSprayAt(
              ctx,
              lastPtRef.current.x,
              lastPtRef.current.y,
              activeColor,
              brushSize,
            )
          }
        }, 45)
      }
    }
  }

  const onPointerMove = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const pt = getCanvasPoint(e)
    setCursorCoords({ x: Math.round(pt.x), y: Math.round(pt.y) })

    if (!drawingRef.current) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const activeColor = (e.buttons & 2) === 2 ? bgColor : fgColor

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      if (snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0)
      }
      drawShapePreview(ctx, startPtRef.current, pt, tool, activeColor, brushSize)
    } else {
      drawStrokeSegment(ctx, lastPtRef.current, pt, tool, activeColor, brushSize)
    }

    lastPtRef.current = pt
  }

  const stopDrawing = (e) => {
    clearInterval(sprayTimerRef.current)
    if (!drawingRef.current) return
    drawingRef.current = false
    snapshotRef.current = null
    if (e?.pointerId !== undefined) {
      canvasRef.current?.releasePointerCapture?.(e.pointerId)
    }
  }

  const activeToolMeta = TOOLS.find((t) => t.id === tool) || TOOLS[1]

  return (
    <div className="msp-shell" aria-label="Retro 90s MS Paint Canvas">
      <div className="msp-window">
        {/* Windows 95 Classic Title Bar */}
        <div className="msp-titlebar">
          <div className="msp-title-left">
            <span className="msp-app-icon" aria-hidden="true">
              🎨
            </span>
            <span className="msp-title-text">untitled - Paint</span>
          </div>
          <div className="msp-win-controls" aria-hidden="true">
            <span className="msp-win-btn">_</span>
            <span className="msp-win-btn">□</span>
            <span className="msp-win-btn">×</span>
          </div>
        </div>

        {/* Classic Menu / Action Strip */}
        <div className="msp-menubar">
          <div className="msp-menu-items">
            <Link to="/#categories" className="msp-menu-btn">
              <ArrowLeft size={13} aria-hidden="true" /> Categories
            </Link>
            <button
              type="button"
              className="msp-menu-btn"
              onClick={handleClear}
              title="Blank Canvas"
            >
              <Trash2 size={13} aria-hidden="true" /> New
            </button>
            <button
              type="button"
              className="msp-menu-btn"
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              <RotateCcw size={13} aria-hidden="true" /> Undo
            </button>
            <button
              type="button"
              className="msp-menu-btn"
              onClick={handleSave}
              title="Download Painting"
            >
              <Download size={13} aria-hidden="true" /> Save PNG
            </button>
          </div>
          <span className="msp-menu-brand">PAINT.EXE // 1995</span>
        </div>

        {/* Main Workspace Row: Left Toolbox + Blank Canvas */}
        <div className="msp-main">
          <aside className="msp-toolbox" aria-label="Paint Tools">
            <div className="msp-tool-grid">
              {TOOLS.map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`msp-tool-btn ${tool === t.id ? 'is-active' : ''}`}
                    aria-label={t.label}
                    aria-pressed={tool === t.id}
                    title={t.label}
                    onClick={() => setTool(t.id)}
                  >
                    <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                )
              })}
            </div>

            <div className="msp-size-box" aria-label="Brush size">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`msp-size-btn ${brushSize === sz ? 'is-active' : ''}`}
                  aria-label={`Brush size ${sz}px`}
                  aria-pressed={brushSize === sz}
                  onClick={() => setBrushSize(sz)}
                >
                  <span
                    className="msp-size-dot"
                    style={{
                      width: `${Math.min(18, Math.max(4, sz))}px`,
                      height: `${Math.min(18, Math.max(4, sz))}px`,
                    }}
                  />
                </button>
              ))}
            </div>
          </aside>

          <div className="msp-workspace" ref={workspaceRef}>
            <canvas
              ref={canvasRef}
              className={`msp-canvas tool-${tool}`}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              onPointerLeave={() => {
                setCursorCoords(null)
              }}
              aria-label="Blank retro MS Paint drawing canvas"
            />
          </div>
        </div>

        {/* Classic Bottom Palette Bar */}
        <div className="msp-palettebar" aria-label="MS Paint Color Palette">
          <button
            type="button"
            className="msp-active-colors"
            title="Click to swap Foreground & Background colors (Right-click swatches for secondary color)"
            aria-label="Swap foreground and background colors"
            onClick={() => {
              const prevFg = fgColor
              setFgColor(bgColor)
              setBgColor(prevFg)
            }}
          >
            <span
              className="msp-swatch-bg"
              style={{ backgroundColor: bgColor }}
            />
            <span
              className="msp-swatch-fg"
              style={{ backgroundColor: fgColor }}
            />
          </button>

          <div className="msp-swatches">
            <div className="msp-swatch-row">
              {MS_PALETTE_TOP.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`msp-swatch ${fgColor === c ? 'is-fg' : ''}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                  onClick={() => {
                    setFgColor(c)
                    if (tool === 'eraser' || tool === 'picker') setTool('brush')
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    setBgColor(c)
                  }}
                />
              ))}
            </div>
            <div className="msp-swatch-row">
              {MS_PALETTE_BOTTOM.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`msp-swatch ${fgColor === c ? 'is-fg' : ''}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                  onClick={() => {
                    setFgColor(c)
                    if (tool === 'eraser' || tool === 'picker') setTool('brush')
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    setBgColor(c)
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Classic Windows 95 Status Bar */}
        <div className="msp-statusbar">
          <span className="msp-status-pane is-hint">{activeToolMeta.hint}</span>
          <span className="msp-status-pane is-coords">
            {cursorCoords ? `${cursorCoords.x}, ${cursorCoords.y}` : ''}
          </span>
          <span className="msp-status-pane is-dims">
            {canvasDims.w}×{canvasDims.h}
          </span>
        </div>
      </div>
    </div>
  )
}
