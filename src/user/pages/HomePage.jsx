import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import { User, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { categories, normalizeCategoryId } from '../../shared/categories.js'
import { fetchEvents, fetchLeaderboard } from '../../shared/firebaseApi.js'
import { useTitle } from '../../shared/hooks.js'
import { useAuthModal } from '../AuthModalContext.jsx'
import EventCover from '../components/EventDetails/EventCover.jsx'
import Hero from '../components/Hero/Hero.jsx'
import LeaderboardSection from '../components/LeaderboardSection.jsx'
import PixelDataLoader from '../components/UI/PixelDataLoader.jsx'
import PixelScene from '../components/UI/PixelScene.jsx'
import PixelSprite from '../components/UI/PixelSprite.jsx'

const REVEAL_EASE = [0.22, 1, 0.36, 1]
const REVEAL_VIEWPORT = { once: true, amount: 0.14 }

const SLIDE_UP = {
  initial: { opacity: 0, y: 90 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.06 },
  transition: { duration: 0.55, ease: REVEAL_EASE },
}

const MAIN_ACCENTS = ['#FFD447', '#FB7185', '#FF5DA2', '#22D3EE', '#A3E635', '#FF7849']

function CategoryCard({ cat, idx }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 65 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: (idx % 3) * 0.07,
      }}
    >
      <Link
        to={`/category/${cat.id}`}
        className={`cat-card ${cat.image ? 'cat-card-has-img' : ''}`}
        style={{ '--accent': cat.color }}
        aria-label={cat.label}
      >
        <div className="cat-card-art">
          {cat.image ? (
            <img
              src={cat.image}
              alt={cat.label}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <>
              <PixelScene
                sprite={cat.sprite}
                color={cat.color}
                seed={idx * 41 + 7}
                label={`${cat.label} pixel artwork`}
              />
              <div className="cat-card-fallback" aria-hidden="true">
                <PixelSprite name={cat.sprite} size={46} />
                <span className="pixel">{cat.label}</span>
              </div>
            </>
          )}
        </div>
      </Link>
    </motion.li>
  )
}

const MAIN_SPOTLIGHTS = {
  'fs-fashion-show': {
    title: 'Fashion Show',
    image: '/images/events/fashion-show.png',
    imageAlt: 'Fashion Show stage performance',
    objectPosition: '42% 14%',
    accent: '#FFD447',
  },
  dance: {
    title: 'Dance',
    image: '/images/events/dance-main.jpg',
    imageAlt: 'Dance crew stage performance under spotlights',
    objectPosition: '50% 72%',
    accent: '#FB7185',
    side: 'right',
  },
  mime: {
    title: 'Mime',
    image: '/images/events/mime-main.jpg',
    imageAlt: 'Mime artist in top hat',
    objectPosition: '50% 20%',
    accent: '#F4F3EA',
  },
  'street-play': {
    title: 'Street Play',
    image: '/images/events/street-play-main.png',
    imageAlt: 'Street Play ensemble performers in green smoke',
    objectPosition: '50% 68%',
    accent: '#FF7849',
    side: 'right',
  },
  'face-of-disha': {
    title: 'Face of Disha',
    image: '/images/events/face-of-disha-main.jpg',
    imageAlt: 'Face of Disha crimson portrait',
    objectPosition: '50% 45%',
    accent: '#FF4D4D',
  },
  'department-magazine': {
    title: 'Department Magazine',
    image: '/images/events/department-magazine-main.png',
    imageAlt: 'Handmade CET Department Magazine on desk',
    objectPosition: '50% 56%',
    accent: '#34D399',
    side: 'right',
  },
  'disha-idol': {
    title: 'Disha Idol',
    image: '/images/events/disha-idol-main.jpg',
    imageAlt: 'Stage microphone under spotlight beams',
    objectPosition: '50% 34%',
    accent: '#22D3EE',
  },
  'battle-of-bands': {
    title: 'Battle of Bands',
    image: '/images/events/battle-of-bands-main.jpg',
    imageAlt: 'Live band vocalist and musicians under stage spotlights',
    objectPosition: '50% 34%',
    accent: '#FFFFFF',
    side: 'right',
  },
  'rj-hunt': {
    title: 'RJ Hunt',
    image: '/images/events/rj-hunt-main.png',
    imageAlt: 'Red-lit radio studio with ON AIR sign and condenser mic',
    objectPosition: '50% 42%',
    accent: '#FF4D4D',
  },
  'wall-painting': {
    title: 'Wall Painting',
    image: '/images/events/wall-painting-main.png',
    imageAlt: 'Colorful DISHA wall mural painted in shadows',
    objectPosition: '50% 62%',
    accent: '#FF5DA2',
    side: 'right',
  },
  'mx-disha': {
    title: 'MX Disha',
    image: '/images/events/mx-disha-main.jpg',
    imageAlt: 'MX Disha stage finalist speaking on microphone',
    objectPosition: '50% 72%',
    accent: '#FFAB0A',
  },
  'mx-techie': {
    title: 'MX Techie',
    image: '/images/events/mx-techie-main.png',
    imageAlt: 'Retro green CRT monitor displaying MX TECHIE on dark desk',
    objectPosition: '50% 56%',
    accent: '#A3E635',
    side: 'right',
  },
}

function MainEventActions({ event, status }) {
  const { requireLogin } = useAuthModal()
  const eventPath = `/events/${event.slug}`
  const registerPath = `/register/${event.slug}`

  const guardNav = (target) => (e) => {
    if (!requireLogin(target)) {
      e.preventDefault()
    }
  }

  return (
    <div className="main-event-actions">
      <Link
        to={eventPath}
        className="btn btn-ghost"
        onClick={guardNav(eventPath)}
      >
        View Guidelines
      </Link>
      {event.event_completed ? (
        <button type="button" className="btn" disabled>
          Event Completed
        </button>
      ) : event.is_registered ? (
        <Link
          to={eventPath}
          className="btn btn-yellow"
          onClick={guardNav(eventPath)}
        >
          Registered
        </Link>
      ) : status === 'open' ? (
        <Link
          to={registerPath}
          className="btn btn-accent"
          onClick={guardNav(registerPath)}
        >
          Register Now
        </Link>
      ) : (
        <button type="button" className="btn" disabled>
          {status === 'closed' ? 'Registration Closed' : 'Coming Soon'}
        </button>
      )}
    </div>
  )
}

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 640px)').matches
      : false,
  )

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 640px)')
    if (!mq) return undefined
    const onChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isMobile
}

const GLITCH_CELLS = Array.from({ length: 15 }, (_, i) => i)

function ScreenGlitchOverlay({ active }) {
  if (!active || typeof document === 'undefined') return null
  return createPortal(
    <div className="screen-glitch-overlay" aria-hidden="true">
      <div className="glitch-checker" />
      <div className="glitch-pixel-blocks">
        {GLITCH_CELLS.map((idx) => (
          <span key={idx} className={`gp-cell gpc-${idx % 7}`} />
        ))}
      </div>
      <div className="glitch-scanlines" />
      <div className="glitch-tear t1" />
      <div className="glitch-tear t2" />
      <div className="glitch-tear t3" />
      <div className="glitch-tear t4" />
      <div className="glitch-flash" />
    </div>,
    document.body,
  )
}

function SpotlightMainSection({
  event,
  config,
  className = '',
  useGlitchGate = false,
  isMobile = false,
}) {
  const status = event.registrationStatus ?? 'open'
  const TypeIcon = event.eventType === 'team' ? Users : User
  const headingId = `main-title-${event.slug}`
  const sectionRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
  })
  const imgParallaxY = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [-12, 12] : [-26, 26],
  )
  const imgParallaxScale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    isMobile ? [1.06, 1.01, 1.05] : [1.1, 1.03, 1.08],
  )
  const bodyParallaxY = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [0, 0] : [22, -22],
  )

  const isRight = config.side === 'right'
  const isInView = useInView(sectionRef, { once: true, amount: 0.08 })
  const revealAnim = (delay = 0, extraInitial = {}, extraVisible = {}) =>
    useGlitchGate
      ? {}
      : {
          initial: { opacity: 0, y: isMobile ? 20 : 28, ...extraInitial },
          animate: isInView
            ? { opacity: 1, y: 0, ...extraVisible }
            : { opacity: 0, y: isMobile ? 20 : 28, ...extraInitial },
          transition: { duration: isMobile ? 0.45 : 0.58, delay, ease: REVEAL_EASE },
        }

  const MediaWrap = useGlitchGate ? 'div' : motion.div
  const MediaImg = useGlitchGate ? 'img' : motion.img
  const BodyWrap = useGlitchGate ? 'div' : motion.div
  const Heading = useGlitchGate ? 'h2' : motion.h2
  const Desc = useGlitchGate ? 'p' : motion.p
  const Facts = useGlitchGate ? 'div' : motion.div
  const ActionsWrap = useGlitchGate ? 'div' : motion.div

  return (
    <section
      ref={sectionRef}
      id={`main-${event.slug}`}
      className={`fashion-show-sec ${isRight ? 'is-right' : ''} ${config.widePhoto ? 'is-wide-photo' : ''} ${className}`.trim()}
      style={{
        '--accent': config.accent,
        '--spotlight-pos': config.objectPosition,
      }}
      aria-labelledby={headingId}
    >
      <div className="fashion-show-grid">
        <MediaWrap
          className="fashion-show-media"
          {...(useGlitchGate
            ? {}
            : {
                initial: isMobile
                  ? { opacity: 0, y: 24 }
                  : { opacity: 0, x: isRight ? 54 : -54 },
                animate: isInView
                  ? { opacity: 1, x: 0, y: 0 }
                  : isMobile
                    ? { opacity: 0, y: 24 }
                    : { opacity: 0, x: isRight ? 54 : -54 },
                transition: { duration: isMobile ? 0.55 : 0.72, ease: REVEAL_EASE },
              })}
        >
          <MediaImg
            src={config.image}
            alt={config.imageAlt}
            loading="lazy"
            decoding="async"
            style={
              useGlitchGate
                ? undefined
                : { y: imgParallaxY, scale: imgParallaxScale }
            }
          />
        </MediaWrap>

        <BodyWrap
          className="fashion-show-body"
          style={useGlitchGate ? undefined : { y: bodyParallaxY }}
        >
          <Heading
            id={headingId}
            className="fashion-show-title pixel"
            {...revealAnim(0.06, { y: 32 })}
          >
            {config.title}
          </Heading>

          <Desc className="main-event-desc" {...revealAnim(0.14)}>
            {event.fullDescription || event.description || event.summary}
          </Desc>

          <Facts className="main-event-facts" {...revealAnim(0.22, { y: 22 })}>
            <span>
              <TypeIcon size={15} aria-hidden="true" />{' '}
              {event.participation_type ||
                (event.eventType === 'team' ? 'Team' : 'Individual')}
            </span>
          </Facts>

          <ActionsWrap {...revealAnim(0.3, { y: 18 })}>
            <MainEventActions event={event} status={status} />
          </ActionsWrap>
        </BodyWrap>
      </div>
    </section>
  )
}

function MainEventSection({ event, idx, total, isMobile = false }) {
  const { requireLogin } = useAuthModal()
  const accent = MAIN_ACCENTS[idx % MAIN_ACCENTS.length]
  const status = event.registrationStatus ?? 'open'
  const TypeIcon = event.eventType === 'team' ? Users : User
  const isAlt = idx % 2 === 1
  const secRef = useRef(null)
  const eventPath = `/events/${event.slug}`
  const guardEventNav = (e) => {
    if (!requireLogin(eventPath)) {
      e.preventDefault()
    }
  }

  const { scrollYProgress } = useScroll({
    target: secRef,
    offset: ['start end', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
  })
  const cardParallaxY = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [0, 0] : [20, -20],
  )

  return (
    <motion.section
      ref={secRef}
      id={`main-${event.slug}`}
      className={`main-event-sec ${isAlt ? 'is-alt' : ''}`}
      style={{ '--accent': accent }}
      aria-labelledby={`main-title-${event.slug}`}
      initial={{ opacity: 0, y: isMobile ? 42 : 72 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: isMobile ? 0.48 : 0.62, ease: REVEAL_EASE }}
    >
      <motion.div className="wrap main-event-card" style={{ y: cardParallaxY }}>
        <motion.div
          initial={
            isMobile
              ? { opacity: 0, y: 20 }
              : { opacity: 0, x: isAlt ? 44 : -44, scale: 0.96 }
          }
          whileInView={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, x: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: isMobile ? 0.48 : 0.65, ease: REVEAL_EASE }}
        >
          <Link
            to={eventPath}
            className="main-event-visual"
            aria-label={`View ${event.title}`}
            onClick={guardEventNav}
          >
            <EventCover event={event} />
            <span className="main-event-num pixel">
              {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </Link>
        </motion.div>

        <motion.div
          className="main-event-body"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.6, delay: 0.12, ease: REVEAL_EASE }}
        >
          <p className="main-event-kicker pixel">MAIN EVENT</p>
          <h3 id={`main-title-${event.slug}`} className="main-event-title pixel">
            <Link to={eventPath} onClick={guardEventNav}>
              {event.title || event.name}
            </Link>
          </h3>
          <p className="main-event-desc">
            {event.fullDescription || event.description || event.summary}
          </p>

          <div className="main-event-facts">
            <span>
              <TypeIcon size={15} aria-hidden="true" />{' '}
              {event.participation_type ||
                (event.eventType === 'team' ? 'Team' : 'Individual')}
            </span>
          </div>

          <MainEventActions event={event} status={status} />
        </motion.div>
      </motion.div>
    </motion.section>
  )
}

export default function HomePage({ user }) {
  useTitle()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const selectedCategory = params.get('category') || ''
  const isMobile = useIsMobileViewport()

  const [events, setEvents] = useState([])
  const [leaderboard, setLeaderboard] = useState({
    departments: [],
    individuals: [],
  })
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true)
  const [error, setError] = useState('')
  const [glitching, setGlitching] = useState(false)
  const [fashionReady, setFashionReady] = useState(false)
  const catInnerRef = useRef(null)
  const lastGlitchAtRef = useRef(0)
  const zoneRef = useRef('categories')
  const lockUntilRef = useRef(0)
  const downChargeRef = useRef(0)
  const upChargeRef = useRef(0)

  useEffect(() => {
    if (!selectedCategory) return
    navigate(`/category/${normalizeCategoryId(selectedCategory)}`, {
      replace: true,
    })
  }, [selectedCategory, navigate])

  useEffect(() => {
    if (loadingEvents) return
    const catInner = catInnerRef.current
    const fashionEl = document.getElementById('main-fs-fashion-show')
    if (!catInner || !fashionEl) {
      setFashionReady(true)
      return
    }

    const reducedMotion =
      document.documentElement.dataset.fx === 'off' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setFashionReady(true)
      return
    }

    let glitchTimerId = null
    let snapTimerId = null
    let chargeResetTimer = null
    let touchLastY = null
    let scrollRafId = null
    let lastScrollY = window.scrollY

    const getNavHeight = () =>
      document.querySelector('.nav')?.getBoundingClientRect().height || 68

    const getStopScrollY = () =>
      Math.max(
        0,
        catInner.getBoundingClientRect().bottom +
          window.scrollY -
          window.innerHeight +
          36,
      )

    const getFashionTopY = () =>
      Math.max(
        0,
        fashionEl.getBoundingClientRect().top + window.scrollY - getNavHeight(),
      )

    if (window.scrollY >= getFashionTopY() - 48) {
      zoneRef.current = 'fashion'
      setFashionReady(true)
    } else {
      zoneRef.current = 'categories'
    }

    const resetChargesSoon = () => {
      clearTimeout(chargeResetTimer)
      chargeResetTimer = setTimeout(() => {
        downChargeRef.current = 0
        upChargeRef.current = 0
      }, 900)
    }

    const fireGlitch = (direction) => {
      const now = Date.now()
      if (now < lockUntilRef.current || now - lastGlitchAtRef.current < 660) return
      lastGlitchAtRef.current = now
      lockUntilRef.current = now + 660
      downChargeRef.current = 0
      upChargeRef.current = 0
      zoneRef.current = direction === 'down' ? 'fashion' : 'categories'

      if (direction === 'down') {
        setFashionReady(true)
      }
      setGlitching(true)
      document.documentElement.classList.add('is-screen-glitching')

      clearTimeout(snapTimerId)
      snapTimerId = setTimeout(() => {
        const targetTop =
          direction === 'down'
            ? getFashionTopY()
            : Math.max(0, getStopScrollY() - (isMobile ? 72 : 0))
        window.scrollTo({ top: targetTop, behavior: 'instant' })
        lastScrollY = window.scrollY
      }, 210)

      clearTimeout(glitchTimerId)
      glitchTimerId = setTimeout(() => {
        setGlitching(false)
        document.documentElement.classList.remove('is-screen-glitching')
        lastScrollY = window.scrollY
      }, 580)
    }

    if (isMobile) {
      const checkMobileScroll = () => {
        scrollRafId = null
        if (Date.now() < lockUntilRef.current) {
          lastScrollY = window.scrollY
          return
        }

        const curY = window.scrollY
        const dy = curY - lastScrollY
        lastScrollY = curY

        const catBottom = catInner.getBoundingClientRect().bottom
        const fashionRect = fashionEl.getBoundingClientRect()
        const navH = getNavHeight()

        if (zoneRef.current === 'categories') {
          if (dy >= 0 && catBottom <= window.innerHeight * 0.88) {
            if (fashionRect.bottom <= 0) {
              zoneRef.current = 'fashion'
              setFashionReady(true)
            } else {
              fireGlitch('down')
            }
          }
        } else {
          if (dy < 0 && fashionRect.top >= navH + 24) {
            if (curY < 100) {
              zoneRef.current = 'categories'
            } else {
              fireGlitch('up')
            }
          }
        }
      }

      const onMobileScroll = () => {
        if (scrollRafId !== null) return
        scrollRafId = window.requestAnimationFrame(checkMobileScroll)
      }

      window.addEventListener('scroll', onMobileScroll, { passive: true })
      return () => {
        window.removeEventListener('scroll', onMobileScroll)
        if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId)
        clearTimeout(chargeResetTimer)
        clearTimeout(snapTimerId)
        clearTimeout(glitchTimerId)
        document.documentElement.classList.remove('is-screen-glitching')
      }
    }

    const handleStepDelta = (deltaY, event, multiplier = 1) => {
      if (Date.now() < lockUntilRef.current) {
        event.preventDefault()
        return
      }

      const curY = window.scrollY

      if (zoneRef.current === 'categories') {
        upChargeRef.current = 0
        const stopY = getStopScrollY()
        if (deltaY > 0 && curY + deltaY * 0.6 >= stopY && curY <= stopY + 280) {
          event.preventDefault()
          if (Math.abs(curY - stopY) > 2) {
            window.scrollTo({ top: stopY, behavior: 'instant' })
            lastScrollY = window.scrollY
          }
          downChargeRef.current += Math.min(Math.abs(deltaY) * multiplier, 95)
          resetChargesSoon()
          if (downChargeRef.current >= 180) {
            fireGlitch('down')
          }
        } else if (deltaY < 0 && curY < stopY - 20) {
          downChargeRef.current = 0
        }
      } else {
        downChargeRef.current = 0
        const fashionTopY = getFashionTopY()
        if (
          deltaY < 0 &&
          curY + deltaY * 0.6 <= fashionTopY &&
          curY >= fashionTopY - 240
        ) {
          event.preventDefault()
          if (Math.abs(curY - fashionTopY) > 2) {
            window.scrollTo({ top: fashionTopY, behavior: 'instant' })
            lastScrollY = window.scrollY
          }
          upChargeRef.current += Math.min(Math.abs(deltaY) * multiplier, 95)
          resetChargesSoon()
          if (upChargeRef.current >= 150) {
            fireGlitch('up')
          }
        } else if (deltaY > 0 && curY > fashionTopY + 24) {
          upChargeRef.current = 0
        }
      }
    }

    const onWheel = (e) => {
      handleStepDelta(e.deltaY, e, 1)
    }

    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchLastY = e.touches[0].clientY
      }
    }

    const onTouchMove = (e) => {
      if (e.touches.length !== 1 || touchLastY === null) return
      const curTouchY = e.touches[0].clientY
      const deltaY = touchLastY - curTouchY
      touchLastY = curTouchY
      handleStepDelta(deltaY, e, 1.8)
    }

    const onTouchEnd = () => {
      touchLastY = null
    }

    const onScroll = () => {
      if (Date.now() < lockUntilRef.current) {
        lastScrollY = window.scrollY
        return
      }
      const curY = window.scrollY
      const dy = curY - lastScrollY
      lastScrollY = curY
      const stopY = getStopScrollY()
      const fashionTopY = getFashionTopY()
      const fashionRect = fashionEl.getBoundingClientRect()

      if (curY > stopY + 48) {
        setFashionReady(true)
      }

      if (zoneRef.current === 'categories') {
        if (curY > stopY + 48) {
          if (fashionRect.bottom <= 0) {
            zoneRef.current = 'fashion'
            setFashionReady(true)
          } else if (curY <= fashionTopY + window.innerHeight * 0.55) {
            fireGlitch('down')
          }
        }
      } else {
        if (dy < 0 && curY < fashionTopY - 36 && curY >= stopY - 260) {
          fireGlitch('up')
        } else if (curY < stopY - 260) {
          zoneRef.current = 'categories'
        }
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId)
      clearTimeout(chargeResetTimer)
      clearTimeout(snapTimerId)
      clearTimeout(glitchTimerId)
      document.documentElement.classList.remove('is-screen-glitching')
    }
  }, [loadingEvents, isMobile])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoadingEvents(true)
        setLoadingLeaderboard(true)
        setError('')
        const [eventsList, lbData] = await Promise.all([
          fetchEvents(user?.id || null),
          fetchLeaderboard(),
        ])
        if (cancelled) return
        setEvents(eventsList || [])
        setLeaderboard(lbData)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) {
          setLoadingEvents(false)
          setLoadingLeaderboard(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  const mainEvents = events.filter((ev) => ev.category === 'main-events')
  const gridCategories = categories.filter((c) => {
    if (c.id === 'main-events') return false
    return events.some((ev) => ev.category === c.id)
  })

  return (
    <>
      <ScreenGlitchOverlay active={glitching} />
      <Hero />

      {error && (
        <div className="wrap" style={{ paddingTop: '1.5rem' }}>
          <div className="alert-box err">{error}</div>
        </div>
      )}

      <div id="events">
        <motion.section
          id="categories"
          className="section cat-hub space-cat-section"
          aria-labelledby="events-hub-title"
          {...SLIDE_UP}
        >
          <div className="space-backdrop" aria-hidden="true">
            <div className="space-nebula" />
            <div className="space-stars space-stars-far" />
            <div className="space-stars space-stars-near" />
            <svg className="space-moon" viewBox="0 0 16 16" shapeRendering="crispEdges">
              <rect x="5" y="1" width="6" height="1" fill="#cbd5e1" />
              <rect x="3" y="2" width="10" height="1" fill="#cbd5e1" />
              <rect x="2" y="3" width="12" height="2" fill="#94a3b8" />
              <rect x="1" y="5" width="14" height="6" fill="#94a3b8" />
              <rect x="2" y="11" width="12" height="2" fill="#64748b" />
              <rect x="3" y="13" width="10" height="1" fill="#64748b" />
              <rect x="5" y="14" width="6" height="1" fill="#475569" />
              <rect x="4" y="4" width="3" height="2" fill="#64748b" />
              <rect x="10" y="6" width="2" height="3" fill="#475569" />
              <rect x="5" y="9" width="3" height="2" fill="#64748b" />
              <rect x="9" y="11" width="2" height="1" fill="#475569" />
            </svg>
            <svg className="space-planet" viewBox="0 0 22 14" shapeRendering="crispEdges">
              <rect x="7" y="2" width="8" height="1" fill="#22d3ee" />
              <rect x="6" y="3" width="10" height="2" fill="#0891b2" />
              <rect x="5" y="5" width="12" height="4" fill="#38bdf8" />
              <rect x="6" y="9" width="10" height="2" fill="#0284c7" />
              <rect x="7" y="11" width="8" height="1" fill="#0369a1" />
              <rect x="1" y="6" width="4" height="2" fill="#ffd447" />
              <rect x="17" y="6" width="4" height="2" fill="#ffd447" />
              <rect x="3" y="8" width="16" height="1" fill="#ffab0a" />
            </svg>
            <span className="space-cross sc1" />
            <span className="space-cross sc2" />
            <span className="space-cross sc3" />
            <span className="space-cross sc4" />
            <span className="space-cross sc5" />
          </div>

          <div ref={catInnerRef} className="wrap space-cat-inner">
            <header className="cat-hub-head">
              <h2 id="events-hub-title" className="pixel">
                EVENT CATEGORIES
              </h2>
            </header>

            {loadingEvents ? (
              <PixelDataLoader
                label="LOADING CATEGORIES"
                sprite="star"
                cards={3}
                accent="#38bdf8"
              />
            ) : (
              <ul className="cat-cards-grid">
                {gridCategories.map((cat, idx) => (
                  <CategoryCard key={cat.id} cat={cat} idx={idx} />
                ))}
              </ul>
            )}
          </div>
        </motion.section>

        <div id="main-events" className="main-events-wrap">
          {loadingEvents ? (
            <div className="wrap">
              <PixelDataLoader
                label="LOADING MAIN EVENTS"
                sprite="trophy"
                accent="#ffd447"
              />
            </div>
          ) : (
            mainEvents.map((ev, idx) => {
              const spotlight = MAIN_SPOTLIGHTS[ev.slug]
              if (spotlight) {
                const isFashionGate = ev.slug === 'fs-fashion-show'
                const extraClass = isFashionGate
                  ? glitching
                    ? 'is-glitch-entering'
                    : fashionReady
                      ? 'is-glitch-visible'
                      : 'is-glitch-waiting'
                  : ''
                return (
                  <SpotlightMainSection
                    key={ev.id}
                    event={ev}
                    config={spotlight}
                    useGlitchGate={isFashionGate}
                    className={extraClass}
                    isMobile={isMobile}
                  />
                )
              }
              return (
                <MainEventSection
                  key={ev.id}
                  event={ev}
                  idx={idx}
                  total={mainEvents.length}
                  isMobile={isMobile}
                />
              )
            })
          )}
        </div>
      </div>

      <LeaderboardSection
        leaderboard={leaderboard}
        loading={loadingLeaderboard}
      />
    </>
  )
}
