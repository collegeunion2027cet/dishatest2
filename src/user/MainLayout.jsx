import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useFx, useTilt } from '../shared/hooks.js'
import Backdrop from './components/Backdrop/Backdrop.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar/Navbar.jsx'
import Loader from './components/UI/Loader.jsx'
import PixelSprite from './components/UI/PixelSprite.jsx'

function ScrollBall() {
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const left = useTransform(p, (v) => `calc(${v * 100}% - ${v * 26}px)`)
  const rotate = useTransform(p, [0, 1], [0, 1800])
  return (
    <div className="scroll-track" aria-hidden="true">
      <motion.div className="scroll-fill" style={{ scaleX: p }} />
      <motion.div className="scroll-ball" style={{ left, rotate }}>
        <PixelSprite name="soccer" size={26} />
      </motion.div>
    </div>
  )
}

export default function MainLayout({ user, authError }) {
  const fx = useFx()
  useTilt(fx)
  const { pathname, search, hash, key } = useLocation()
  const navType = useNavigationType()
  const lastPath = useRef(pathname)

  useEffect(() => {
    const changed = lastPath.current !== pathname
    lastPath.current = pathname
    if (hash) {
      requestAnimationFrame(() =>
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: 'smooth' }),
      )
    } else if (navType !== 'POP' && (changed || (navType === 'PUSH' && !search))) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [key, pathname, hash, navType, search])

  return (
    <MotionConfig reducedMotion={fx ? 'never' : 'always'}>
      <Backdrop />
      <Loader />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar user={user} />
      <ScrollBall />
      <motion.main
        id="main"
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {authError && (
          <div className="wrap" style={{ paddingTop: '1rem' }}>
            <div className="alert-box err">{authError}</div>
          </div>
        )}
        <Outlet />
      </motion.main>
      <Footer />
      <div className="crt" aria-hidden="true" />
    </MotionConfig>
  )
}
