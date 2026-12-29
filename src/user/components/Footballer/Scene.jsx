import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { board, crowdRow, footballTexture, jersey } from './textures.js'

const STRIKER = {
  shirt: '#ffab0a',
  stripe: '#e5262b',
  trim: '#1414f0',
  text: '#14100a',
  shorts: '#1b2bd6',
  socks: '#ffab0a',
  boots: '#f4f3ea',
  sleeve: '#ffab0a',
  hands: '#f2b88a',
  number: '10',
  name: 'DISHA',
}
const KEEPER = {
  shirt: '#17a34a',
  stripe: '#0b6b30',
  trim: '#a3e635',
  text: '#f4f3ea',
  shorts: '#10131f',
  socks: '#17a34a',
  boots: '#f4f3ea',
  sleeve: '#17a34a',
  hands: '#ffd447',
  number: '1',
  name: 'KEEPER',
}

const GOAL_Z = -7
const TARGETS = [-2.3, 0, 2.3]
const lerp = (a, b, t) => a + (b - a) * Math.min(Math.max(t, 0), 1)

function Box({ at, size, color }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} flatShading />
    </mesh>
  )
}

function Player({ kit, legL, legR, armL, armR }) {
  const skins = useMemo(
    () => [
      jersey(kit, 'front'),
      jersey(kit, 'back'),
      null,
      null,
      jersey(kit, 'side'),
      jersey(kit, 'side'),
    ],
    [kit],
  )
  return (
    <>
      {[
        { ref: legL, z: -0.2 },
        { ref: legR, z: 0.2 },
      ].map((l) => (
        <group key={l.z} ref={l.ref} position={[0, 0.95, l.z]}>
          <Box at={[0, -0.2, 0]} size={[0.3, 0.4, 0.3]} color={kit.shorts} />
          <Box at={[0, -0.45, 0]} size={[0.25, 0.14, 0.25]} color="#f2b88a" />
          <Box at={[0, -0.68, 0]} size={[0.28, 0.34, 0.28]} color={kit.socks} />
          <Box at={[0, -0.55, 0]} size={[0.29, 0.06, 0.29]} color={kit.trim} />
          <Box at={[0.08, -0.87, 0]} size={[0.46, 0.14, 0.3]} color={kit.boots} />
          <Box at={[0.08, -0.93, 0]} size={[0.48, 0.04, 0.31]} color="#10131f" />
          <Box at={[0.1, -0.85, 0]} size={[0.16, 0.05, 0.315]} color="#e5262b" />
        </group>
      ))}
      <Box at={[0, 1.02, 0]} size={[0.5, 0.3, 0.74]} color={kit.shorts} />
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[0.52, 0.8, 0.8]} />
        {skins.map((map, i) => (
          <meshLambertMaterial
            key={i}
            attach={`material-${i}`}
            map={map}
            color={map ? '#ffffff' : kit.shirt}
          />
        ))}
      </mesh>
      {[
        { ref: armL, z: -0.54 },
        { ref: armR, z: 0.54 },
      ].map((a) => (
        <group key={a.z} ref={a.ref} position={[0, 1.84, a.z]}>
          <Box at={[0, -0.18, 0]} size={[0.3, 0.42, 0.27]} color={kit.sleeve} />
          <Box at={[0, -0.37, 0]} size={[0.31, 0.07, 0.28]} color={kit.trim} />
          <Box at={[0, -0.58, 0]} size={[0.2, 0.36, 0.2]} color="#f2b88a" />
          <Box at={[0, -0.82, 0]} size={[0.24, 0.18, 0.24]} color={kit.hands} />
        </group>
      ))}
      <Box at={[0, 2.31, 0]} size={[0.68, 0.68, 0.68]} color="#f2b88a" />
      <Box at={[-0.04, 2.7, 0]} size={[0.76, 0.18, 0.76]} color="#2b1b14" />
      <Box at={[-0.33, 2.45, 0]} size={[0.14, 0.46, 0.74]} color="#2b1b14" />
      <Box at={[0.35, 2.36, -0.16]} size={[0.03, 0.12, 0.1]} color="#080d1c" />
      <Box at={[0.35, 2.36, 0.16]} size={[0.03, 0.12, 0.1]} color="#080d1c" />
      <Box at={[0.35, 2.12, 0]} size={[0.03, 0.06, 0.24]} color="#8a3b2b" />
    </>
  )
}

function PixelBall() {
  const map = useMemo(footballTexture, [])
  return (
    <sprite scale={0.52}>
      <spriteMaterial map={map} alphaTest={0.5} />
    </sprite>
  )
}

const ROWS = 5

function Crowd({ idle, excited }) {
  const rows = useMemo(
    () =>
      Array.from({ length: ROWS }, (_, r) => [
        crowdRow(r + 1, 0),
        crowdRow(r + 1, 1),
      ]),
    [],
  )
  const mats = useRef([])
  useFrame(({ clock }) => {
    if (!idle && !excited.current) return
    const tick = Math.floor(clock.elapsedTime * (excited.current ? 8 : 2))
    mats.current.forEach((m, r) => {
      if (m) m.map = rows[r][(tick + r) % 2]
    })
  })
  return (
    <>
      {rows.map(([map], r) => (
        <group key={r} position={[0, 0, -10.2 - r * 0.7]}>
          <mesh position={[(r % 2) * 0.35, 1.25 + r * 0.82, 0]}>
            <planeGeometry args={[34, 2.125]} />
            <meshBasicMaterial
              ref={(m) => {
                mats.current[r] = m
              }}
              map={map}
              alphaTest={0.5}
              color={r > 2 ? '#a9a9c8' : '#ffffff'}
            />
          </mesh>
          <Box
            at={[0, (0.45 + r * 0.82) / 2, -0.2]}
            size={[36, 0.45 + r * 0.82, 0.3]}
            color={r % 2 ? '#1d2a52' : '#26366b'}
          />
        </group>
      ))}
    </>
  )
}

function Stadium() {
  const boards = useMemo(
    () => [
      board('DISHA CET', '#1414f0', '#ffd447'),
      board('PRESS START', '#e5262b', '#ffffff'),
      board('PLAY ON', '#ffab0a', '#14100a'),
    ],
    [],
  )
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <Box
          key={i}
          at={[0, -0.15, 7 - i * 2]}
          size={[40, 0.3, 2]}
          color={i % 2 ? '#2f8f30' : '#46ab3b'}
        />
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <Box
          key={`br${i}`}
          at={[-14.5 + i, 0.02, -8.9]}
          size={[0.92, 0.3, 0.5]}
          color={i % 2 ? '#c9621f' : '#a84c14'}
        />
      ))}
      {[-6, -5.2, 5.2, 6].map((x) => (
        <group key={x} position={[x, 4.4, -7]}>
          <Box at={[0, 0, 0]} size={[0.72, 0.72, 0.3]} color="#ffab0a" />
          <Box at={[0, 0, 0.17]} size={[0.14, 0.44, 0.05]} color="#fff3b0" />
          <Box at={[0, 0, 0.17]} size={[0.44, 0.14, 0.05]} color="#fff3b0" />
        </group>
      ))}
      <Box at={[0, 0.01, GOAL_Z]} size={[40, 0.02, 0.09]} color="#f4f3ea" />
      <Box at={[0, 0.01, 1.8]} size={[9.6, 0.02, 0.09]} color="#f4f3ea" />
      <Box at={[-4.8, 0.01, -2.6]} size={[0.09, 0.02, 8.8]} color="#f4f3ea" />
      <Box at={[4.8, 0.01, -2.6]} size={[0.09, 0.02, 8.8]} color="#f4f3ea" />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.16, 16]} />
        <meshBasicMaterial color="#f4f3ea" />
      </mesh>
      {[-3.1, 3.1].map((x) => (
        <Box key={x} at={[x, 1.3, GOAL_Z]} size={[0.16, 2.6, 0.16]} color="#f4f3ea" />
      ))}
      <Box at={[0, 2.62, GOAL_Z]} size={[6.36, 0.16, 0.16]} color="#f4f3ea" />
      {Array.from({ length: 25 }, (_, i) => (
        <Box
          key={`v${i}`}
          at={[-3 + i * 0.25, 1.3, GOAL_Z - 1]}
          size={[0.018, 2.6, 0.018]}
          color="#c7c9e8"
        />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <Box
          key={`h${i}`}
          at={[0, i * 0.26, GOAL_Z - 1]}
          size={[6, 0.018, 0.018]}
          color="#c7c9e8"
        />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`b${i}`} position={[-16 + i * 4, 0.36, -9.4]}>
          <planeGeometry args={[3.9, 0.62]} />
          <meshBasicMaterial map={boards[i % 3]} />
        </mesh>
      ))}
    </>
  )
}

function Rig({ shot, aim, dive, idle, onResult, onDone }) {
  const striker = useRef(null)
  const keeper = useRef(null)
  const ball = useRef(null)
  const sLegL = useRef(null)
  const sLegR = useRef(null)
  const sArmL = useRef(null)
  const sArmR = useRef(null)
  const kLegL = useRef(null)
  const kLegR = useRef(null)
  const kArmL = useRef(null)
  const kArmR = useRef(null)
  const excited = useRef(false)
  const clock = useRef({ shot: 0, start: 0, t: -1, told: false })
  const { camera, size } = useThree()

  useEffect(() => {
    const narrow = Math.max(0, 1.1 - size.width / size.height)
    camera.position.set(0, 3.3 + narrow * 2, 6.8 + narrow * 7)
    camera.lookAt(0, 1.3, -4.5)
  }, [camera, size])

  useFrame(({ clock: time }) => {
    const joints = [
      sLegL,
      sLegR,
      sArmL,
      sArmR,
      kLegL,
      kLegR,
      kArmL,
      kArmR,
    ].map((r) => r.current)
    if (
      !striker.current ||
      !keeper.current ||
      !ball.current ||
      joints.some((j) => !j)
    ) {
      return
    }
    const [sl, sr, sal, sar, kl, kr, kal, kar] = joints
    const s = clock.current
    if (shot !== s.shot) {
      Object.assign(s, { shot, start: performance.now(), t: 0, told: false })
    }
    const now = idle ? time.elapsedTime : 0

    let runZ = 2.3
    let step = 0
    let kick = 0
    let jump = 0
    let raise = 0.18 + Math.sin(now * 2.5) * 0.05
    let kx = Math.sin(now * 2) * 0.35
    let ky = Math.abs(Math.sin(now * 4)) * 0.08
    let roll = 0
    let keeperArms = 1 + Math.sin(now * 4) * 0.12
    const b = [0, 0.22, 0]
    excited.current = false

    if (s.t >= 0) {
      s.t = (performance.now() - s.start) / 1000
      const t = s.t
      const saved = aim === dive
      runZ = lerp(2.3, 0.55, t / 0.75)
      if (t < 0.65) step = Math.sin(t * 14) * 0.7
      else {
        kick =
          t < 0.8
            ? lerp(0, -1.1, (t - 0.65) / 0.15)
            : t < 0.95
              ? lerp(-1.1, 1.35, (t - 0.8) / 0.15)
              : lerp(1.35, 0, (t - 1.2) / 0.4)
      }
      const f = Math.min(Math.max((t - 0.9) / 0.55, 0), 1)
      const tx = TARGETS[aim]
      const ty = aim === 1 ? 0.9 : 1.5
      const endZ = saved ? GOAL_Z + 0.6 : GOAL_Z - 0.75
      b[0] = tx * f
      b[1] = lerp(0.22, ty, f) + Math.sin(f * Math.PI) * 0.45
      b[2] = endZ * f

      const d = Math.min(Math.max((t - 0.9) / 0.45, 0), 1)
      kx = TARGETS[dive] * 0.82 * d
      ky =
        dive === 1
          ? Math.sin(d * Math.PI) * 0.25
          : Math.sin(d * Math.PI * 0.7) * 0.5 - (t > 1.7 ? 0.45 : 0)
      roll = (dive - 1) * -1.25 * d
      keeperArms = lerp(1, dive === 1 ? 2.2 : 2.9, d)

      if (f === 1) {
        const after = t - 1.45
        if (!s.told) {
          s.told = true
          onResult()
        }
        if (saved) {
          b[0] = tx + (tx || 0.6) * after * 0.7
          b[1] = Math.max(0.22, ty - after * 1.6)
          b[2] = endZ + after * 2.2
        } else {
          b[1] = Math.max(0.22, ty - after * 2.4)
          jump = Math.abs(Math.sin(after * 7)) * 0.45
          raise = 2.6
          excited.current = true
        }
      }
      if (t > 3.1) {
        s.t = -1
        onDone()
      }
    }

    striker.current.position.set(
      lerp(size.width < size.height ? -1.05 : -1.9, -0.5, (2.3 - runZ) / 1.75),
      jump,
      runZ,
    )
    sl.rotation.z = step
    sr.rotation.z = kick || -step
    sal.rotation.set(raise, 0, -step * 0.6)
    sar.rotation.set(-raise - (kick ? 0.6 : 0), 0, step * 0.6)
    keeper.current.position.set(kx, ky + 0.9, GOAL_Z + 0.35)
    keeper.current.rotation.z = roll
    kl.rotation.x = 0.16
    kr.rotation.x = -0.16
    kal.rotation.x = keeperArms
    kar.rotation.x = -keeperArms
    ball.current.position.set(...b)
    if (ball.current.children[0]?.material) {
      ball.current.children[0].material.rotation =
        -Math.floor(Math.max(s.t - 0.9, 0) * 12) * (Math.PI / 2)
    }
  })

  return (
    <>
      <Stadium />
      <Crowd idle={idle} excited={excited} />
      <group ref={striker} position={[-1.9, 0, 2.3]}>
        <group rotation={[0, Math.PI / 2, 0]} scale={0.8}>
          <Player
            kit={STRIKER}
            legL={sLegL}
            legR={sLegR}
            armL={sArmL}
            armR={sArmR}
          />
        </group>
      </group>
      <group ref={keeper}>
        <group position={[0, -0.9, 0]} rotation={[0, -Math.PI / 2, 0]} scale={0.78}>
          <Player
            kit={KEEPER}
            legL={kLegL}
            legR={kLegR}
            armL={kArmL}
            armR={kArmR}
          />
        </group>
      </group>
      <group ref={ball}>
        <PixelBall />
      </group>
    </>
  )
}

export default function Scene(props) {
  return (
    <Canvas
      frameloop={props.running ? 'always' : 'demand'}
      dpr={0.42}
      flat
      gl={{ antialias: false }}
      style={{ imageRendering: 'pixelated' }}
      camera={{ fov: 40 }}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        props.onAim(
          Math.min(2, Math.floor(((e.clientX - r.left) / r.width) * 3)),
        )
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[3, 7, 6]} intensity={1.7} />
      <Rig {...props} />
    </Canvas>
  )
}
