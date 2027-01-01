import { motion, MotionConfig } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useFx, useTilt } from '../shared/hooks.js'
import Backdrop from './components/Backdrop/Backdrop.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar/Navbar.jsx'
import Loader from './components/UI/Loader.jsx'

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
