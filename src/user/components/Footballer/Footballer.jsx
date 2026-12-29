import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useFx } from '../../../shared/hooks.js'
import PixelSprite from '../UI/PixelSprite.jsx'

const Scene = lazy(() => import('./Scene.jsx'))
const SHOTS = 5
const SIDES = ['◀ LEFT', '▲ CENTRE', 'RIGHT ▶']

class Fallback extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <PixelSprite name="player" size={120} />
    ) : (
      this.props.children
    )
  }
}

export default function Footballer() {
  const fx = useFx()
  const box = useRef(null)
  const [visible, setVisible] = useState(true)
  const [play, setPlay] = useState({ shot: 0, aim: 1, dive: 1 })
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState([])
  const [call, setCall] = useState('')
  const over = results.length >= SHOTS && !busy
  const goals = results.filter(Boolean).length

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])

  const shoot = (aim) => {
    if (busy || results.length >= SHOTS) return
    setBusy(true)
    setPlay((p) => ({
      shot: p.shot + 1,
      aim,
      dive: Math.floor(Math.random() * 3),
    }))
  }

  return (
    <div className="pitch" ref={box}>
      <div className="scoreboard pixel" role="status">
        <span>PENALTIES</span>
        <span
          className="marks"
          aria-label={`${goals} goals from ${results.length} shots`}
        >
          {Array.from({ length: SHOTS }, (_, i) => (
            <b
              key={i}
              className={
                results[i] === undefined ? '' : results[i] ? 'hit' : 'miss'
              }
            />
          ))}
        </span>
        <span>
          {goals}/{results.length}
        </span>
      </div>
      <div className="pitch-canvas">
        <Fallback>
          <Suspense fallback={<p className="pixel pitch-wait">WARMING UP...</p>}>
            <Scene
              {...play}
              idle={fx}
              running={visible && (fx || busy)}
              onAim={shoot}
              onResult={() => {
                const scored = play.aim !== play.dive
                setResults((r) => [...r, scored])
                setCall(scored ? 'GOAL!' : 'SAVED!')
              }}
              onDone={() => {
                setBusy(false)
                setCall('')
              }}
            />
          </Suspense>
        </Fallback>
      </div>
      {call && (
        <p className="goal pixel" aria-hidden="true">
          {call}
        </p>
      )}
      {call === 'GOAL!' && (
        <div className="coin-burst" aria-hidden="true">
          {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
            <span key={n} style={{ '--n': n }}>
              <PixelSprite name="coin" size={32} />
            </span>
          ))}
        </div>
      )}
      <div className="pitch-bar">
        {over ? (
          <>
            <span className="pixel">
              FULL TIME: {goals}/{SHOTS}
            </span>
            <button className="btn btn-yellow" onClick={() => setResults([])}>
              PLAY AGAIN
            </button>
          </>
        ) : (
          SIDES.map((label, i) => (
            <button
              key={label}
              className="btn btn-yellow"
              onClick={() => shoot(i)}
              disabled={busy}
              aria-label={`Shoot ${label.replace(/[◀▲▶ ]/g, '').toLowerCase()}`}
            >
              {label}
            </button>
          ))
        )}
      </div>
    </div>
  )
}
