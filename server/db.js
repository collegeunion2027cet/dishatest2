import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = path.join(__dirname, 'data')
fs.mkdirSync(DATA_DIR, { recursive: true })

export const DB_PATH = path.join(DATA_DIR, 'disha.db')
export const db = new DatabaseSync(DB_PATH)

db.exec('PRAGMA foreign_keys = ON;')
db.exec('PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    mobile TEXT NOT NULL,
    department TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    rules_json TEXT NOT NULL,
    venue TEXT NOT NULL,
    event_date TEXT NOT NULL,
    participation_type TEXT NOT NULL DEFAULT 'Individual',
    points_first INTEGER NOT NULL DEFAULT 10,
    points_second INTEGER NOT NULL DEFAULT 6,
    points_third INTEGER NOT NULL DEFAULT 4
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(event_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position IN (1, 2, 3)),
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    points INTEGER NOT NULL,
    announced_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(event_id, position),
    UNIQUE(event_id, user_id)
  );
`)

export const CATEGORIES = [
  'Sports',
  'E Games',
  'Arts',
  'Literature',
  'Technical',
  'Dance',
  'Musical',
  'Theatrical',
]

export const DEPARTMENTS = [
  'CSE',
  'ECE',
  'EEE',
  'ME',
  'CE',
  'AEI',
  'IE',
  'ARCH',
  'MCA',
]

const SEED_EVENTS = [
  // Sports
  {
    slug: '5s-football',
    title: '5s Football',
    category: 'Sports',
    image_url: '/images/events/sports.svg',
    summary: 'Fast-paced 5-a-side turf knockout exclusively for CET freshers.',
    description:
      'Represent your batch in the Disha 5s Football tournament on the CET ground. High-tempo 10-minute halves with sudden-death penalties in case of a tie.',
    rules: [
      'Open exclusively to first-year CET students with valid college ID.',
      'Each squad consists of 5 on-field players and up to 3 rolling substitutes.',
      'Match duration: two halves of 10 minutes each.',
      'Referee decisions on fouls and off-pitch calls are final.',
      'Reporting time is 20 minutes prior to the scheduled kickoff.',
    ],
    venue: 'CET Main Ground',
    event_date: 'Day 1 • 09:00 AM',
    participation_type: 'Team (Lead Reg)',
  },
  {
    slug: 'table-tennis',
    title: 'Table Tennis',
    category: 'Sports',
    image_url: '/images/events/sports.svg',
    summary: 'Singles knockout table tennis championship.',
    description:
      'Test your reflexes and spin control in the Disha Singles Table Tennis Championship at the Indoor Sports Complex.',
    rules: [
      'Best of 3 sets (11 points each) up to quarter-finals; best of 5 for semis and finals.',
      'ITTF standard service and scoring rules apply.',
      'Participants are encouraged to bring their own rackets; spare paddles will be available.',
      'Non-marking indoor footwear is mandatory.',
    ],
    venue: 'Indoor Stadium',
    event_date: 'Day 1 • 11:00 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'arm-wrestling',
    title: 'Arm Wrestling',
    category: 'Sports',
    image_url: '/images/events/sports.svg',
    summary: 'Head-to-head strength showdown across weight brackets.',
    description:
      'Step up to the table and prove your raw grip and technique in a single-elimination arm wrestling bracket.',
    rules: [
      'Participants will be weighed in before bracket seeding.',
      'Elbows must remain firmly planted on the pad throughout the bout.',
      'Two consecutive fouls result in disqualification for that round.',
      'Both right-arm and open category rounds will be conducted as announced.',
    ],
    venue: 'Student Activity Porch',
    event_date: 'Day 2 • 02:00 PM',
    participation_type: 'Individual',
  },

  // E Games
  {
    slug: 'valorant-clash',
    title: 'Valorant Clash',
    category: 'E Games',
    image_url: '/images/events/egames.svg',
    summary: '5v5 tactical shooter tournament with standard competitive rules.',
    description:
      'Battle through single-elimination brackets in Valorant. Squad captains register and coordinate roster check-ins on Discord/lobby.',
    rules: [
      'Standard competitive 5v5 tournament draft mode (Mumbai server).',
      'Map veto will take place 15 minutes before the match.',
      'Any third-party overlays, scripts, or exploits lead to immediate ban.',
      'Players must join the match lobby within 10 minutes of scheduled time.',
    ],
    venue: 'Online / CS Lab Hub',
    event_date: 'Day 1 • 05:00 PM',
    participation_type: 'Team (Lead Reg)',
  },
  {
    slug: 'bgmi-squad',
    title: 'BGMI Squad',
    category: 'E Games',
    image_url: '/images/events/egames.svg',
    summary: 'Custom room battle royale points series across Erangel & Miramar.',
    description:
      'Drop in, survive, and rack up finish points across two classic maps to top the BGMI leaderboard.',
    rules: [
      'Mobile devices only; emulators and triggers are strictly prohibited.',
      'Placement points + 1 point per finish determine final standings.',
      'Room ID and password will be shared 15 minutes prior to match start.',
      'Teaming with rival squads results in zero points for the match.',
    ],
    venue: 'Lecture Hall Complex 2',
    event_date: 'Day 2 • 04:00 PM',
    participation_type: 'Team (Lead Reg)',
  },
  {
    slug: 'efootball-mobile',
    title: 'eFootball Mobile',
    category: 'E Games',
    image_url: '/images/events/egames.svg',
    summary: '1v1 mobile football knockout cup.',
    description:
      'Bring your dream squad and outplay fellow freshers in crisp 1v1 eFootball Mobile friend matches.',
    rules: [
      '6-minute match duration, standard conditions, extra time & penalties ON for knockouts.',
      'Maximum team strength cap will be announced before Round 1.',
      'Match disconnection is evaluated by the event coordinator based on game state.',
    ],
    venue: 'Seminar Hall 1',
    event_date: 'Day 1 • 03:00 PM',
    participation_type: 'Individual',
  },

  // Arts
  {
    slug: 'pencil-sketching',
    title: 'Pencil Sketching',
    category: 'Arts',
    image_url: '/images/events/arts.svg',
    summary: 'Monochrome graphite sketching based on a surprise on-spot theme.',
    description:
      'Express form, shadow, and story using only graphite pencils on an A3 sheet within 90 minutes.',
    rules: [
      'Duration: 90 minutes. Drawing sheets will be provided at the venue.',
      'Only graphite pencils, erasers, and sharpeners are permitted (no charcoal/colors).',
      'Theme will be announced on the spot at the start of the event.',
      'Reference photos or electronic devices are not allowed.',
    ],
    venue: 'Architecture Studio 1',
    event_date: 'Day 1 • 10:30 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'poster-making',
    title: 'Poster Making',
    category: 'Arts',
    image_url: '/images/events/arts.svg',
    summary: 'Design an impactful awareness or fest poster by hand.',
    description:
      'Combine typography, visual composition, and bold messaging on an A3 board around a social or campus theme.',
    rules: [
      'Duration: 2 hours. A3 chart paper will be provided.',
      'Participants must bring their own paints, markers, brushes, or pens.',
      'No pre-drawn stencils or printed cutouts allowed.',
      'Judging criteria: originality, clarity of message, and visual balance.',
    ],
    venue: 'Architecture Lawn',
    event_date: 'Day 2 • 10:00 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'face-painting',
    title: 'Face Painting',
    category: 'Arts',
    image_url: '/images/events/arts.svg',
    summary: 'Creative face art showcase using skin-safe pigments.',
    description:
      'Transform a canvas like no other—create intricate thematic patterns and storytelling art in real time.',
    rules: [
      'Time limit: 90 minutes.',
      'Participants must use skin-safe, non-toxic face paints only.',
      'You may bring one volunteer model (must be a CET student).',
      'Judging considers creativity, detailing, and adherence to the theme.',
    ],
    venue: 'Quadrangle North',
    event_date: 'Day 2 • 01:30 PM',
    participation_type: 'Individual',
  },

  // Literature
  {
    slug: 'creative-writing',
    title: 'Creative Writing',
    category: 'Literature',
    image_url: '/images/events/literature.svg',
    summary: 'Short story or micro-fiction penned on an unexpected prompt.',
    description:
      'Craft an original piece of prose in English or Malayalam inspired by the prompt unveiled at the desk.',
    rules: [
      'Duration: 75 minutes; word limit: 800–1200 words.',
      'Writing sheets will be provided; bring your own pens.',
      'Zero tolerance for plagiarism or pre-written drafts.',
      'Entries are judged anonymously using participant codes.',
    ],
    venue: 'Civil Block Room 204',
    event_date: 'Day 1 • 11:30 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'extempore-speech',
    title: 'Extempore Speech',
    category: 'Literature',
    image_url: '/images/events/literature.svg',
    summary: 'Think fast and command the room on an impromptu topic.',
    description:
      'Draw a chit, gather your thoughts for 2 minutes, and deliver a compelling 3-minute speech.',
    rules: [
      'Preparation time: 2 minutes; speaking time: 3 minutes.',
      'Warning bell at 2:30 minutes, final bell at 3:00 minutes.',
      'No mobile phones or notes allowed during preparation.',
      'Judged on structure, fluency, confidence, and perspective.',
    ],
    venue: 'Diamond Jubilee Hall',
    event_date: 'Day 1 • 02:30 PM',
    participation_type: 'Individual',
  },
  {
    slug: 'quiz-arena',
    title: 'Quiz Arena',
    category: 'Literature',
    image_url: '/images/events/literature.svg',
    summary: 'General, pop-culture, and tech trivia hosted live.',
    description:
      'Preliminary written round followed by an intense buzzer-style stage final with the top freshers minds.',
    rules: [
      'Preliminary round: 25 written questions in 30 minutes.',
      'Top 6 qualifiers advance to the stage finale.',
      'Electronic devices must remain switched off inside the hall.',
      'Quizmaster decision is final and binding.',
    ],
    venue: 'CET Auditorium',
    event_date: 'Day 2 • 11:00 AM',
    participation_type: 'Individual',
  },

  // Technical
  {
    slug: 'code-sprint',
    title: 'Code Sprint',
    category: 'Technical',
    image_url: '/images/events/technical.svg',
    summary: 'Timed algorithmic problem solving for first-year programmers.',
    description:
      'Solve progressively challenging programming puzzles using C, C++, Python, or Java within a 2-hour sprint.',
    rules: [
      'Duration: 120 minutes across 5 algorithmic problems.',
      'Supported languages: C, C++, Python 3, Java.',
      'Use of AI code generators or external internet search is strictly banned.',
      'Ties are broken by total submission penalty time.',
    ],
    venue: 'MCA / CSE Programming Lab',
    event_date: 'Day 1 • 10:00 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'ui-ux-prototype',
    title: 'UI/UX Prototype',
    category: 'Technical',
    image_url: '/images/events/technical.svg',
    summary: 'Design a clean user interface flow for a campus problem statement.',
    description:
      'Take a real CET freshers challenge and wireframe/prototype a crisp interactive solution in Figma or paper-plus-digital.',
    rules: [
      'Duration: 2.5 hours including a 3-minute pitch to judges.',
      'Bring your own laptop with Figma or design tool pre-installed.',
      'Pre-built full templates are not allowed; start from a blank canvas.',
      'Evaluated on usability, hierarchy, visual clarity, and problem fit.',
    ],
    venue: 'TBI Innovation Hub',
    event_date: 'Day 2 • 09:30 AM',
    participation_type: 'Individual',
  },
  {
    slug: 'circuit-debug',
    title: 'Circuit Debug',
    category: 'Technical',
    image_url: '/images/events/technical.svg',
    summary: 'Spot faults, fix breadboard builds, and verify output waveforms.',
    description:
      'Put your foundational electronics instincts to work by diagnosing intentional faults in analog and digital circuits.',
    rules: [
      'Round 1: Written schematic debugging (30 mins).',
      'Round 2: Hands-on breadboard & multimeter troubleshooting.',
      'All components and testing instruments will be supplied.',
      'Follow lab safety rules at all times.',
    ],
    venue: 'ECE Basic Electronics Lab',
    event_date: 'Day 2 • 02:00 PM',
    participation_type: 'Individual',
  },

  // Dance
  {
    slug: 'solo-freestyle-dance',
    title: 'Solo Classical / Freestyle',
    category: 'Dance',
    image_url: '/images/events/dance.svg',
    summary: 'High-energy solo stage performance in any dance form.',
    description:
      'Own the Disha main stage with classical grace, hip-hop precision, contemporary flow, or street freestyle.',
    rules: [
      'Time limit: 3 to 4 minutes including stage setup.',
      'Audio tracks in MP3 format must be submitted 2 hours before the event.',
      'Props are allowed provided they do not damage or stain the stage.',
      'Judged on choreography, musicality, expressions, and stage presence.',
    ],
    venue: 'CET Open Air Auditorium',
    event_date: 'Day 1 • 05:30 PM',
    participation_type: 'Individual',
  },
  {
    slug: 'group-choreo',
    title: 'Group Choreo',
    category: 'Dance',
    image_url: '/images/events/dance.svg',
    summary: 'Synchronized batch dance showcase on the grand stage.',
    description:
      'Bring your crew together for an unforgettable synchronized choreography set celebrating rhythm and energy.',
    rules: [
      'Time limit: 5 to 7 minutes; team size: 6 to 14 dancers.',
      'Team lead registers here and submits full roster at check-in.',
      'Fire, water, or confetti cannons are prohibited on stage.',
      'Judged on synchronization, formations, energy, and theme execution.',
    ],
    venue: 'CET Open Air Auditorium',
    event_date: 'Day 2 • 06:00 PM',
    participation_type: 'Team (Lead Reg)',
  },

  // Musical
  {
    slug: 'solo-vocal',
    title: 'Solo Vocal',
    category: 'Musical',
    image_url: '/images/events/musical.svg',
    summary: 'Unplugged or karaoke solo singing across genres.',
    description:
      'Step up to the mic and captivate CET with classical, folk, indie, or western vocal performances.',
    rules: [
      'Performance time: maximum 4 minutes.',
      'One acoustic accompaniment or pre-submitted karaoke track allowed.',
      'Karaoke tracks must have zero lead guide vocals.',
      'Judged on pitch accuracy, rhythm, tonal quality, and expression.',
    ],
    venue: 'Main Stage Pavilion',
    event_date: 'Day 1 • 04:00 PM',
    participation_type: 'Individual',
  },
  {
    slug: 'battle-of-bands',
    title: 'Battle of Bands',
    category: 'Musical',
    image_url: '/images/events/musical.svg',
    summary: 'Live freshers bands competing with originals and covers.',
    description:
      'Plug in guitars, drums, and keys for Disha’s loudest live music showdown.',
    rules: [
      'Total slot: 12 minutes (including soundcheck and clearance).',
      'Standard drum kit and vocal mics provided; bring personal guitars/pedals.',
      'At least 3 live instrumentalists/vocalists must perform on stage.',
      'No pre-recorded backing tracks allowed.',
    ],
    venue: 'CET Open Air Auditorium',
    event_date: 'Day 2 • 07:30 PM',
    participation_type: 'Team (Lead Reg)',
  },
  {
    slug: 'instrumental-solo',
    title: 'Instrumental Solo',
    category: 'Musical',
    image_url: '/images/events/musical.svg',
    summary: 'Pure instrumental mastery on strings, keys, wind, or percussion.',
    description:
      'Let your instrument speak—perform an original composition or classical/modern arrangement.',
    rules: [
      'Time limit: 4 minutes.',
      'Participants must bring their own instruments.',
      'Direct line-in / mic pickup will be arranged at the console.',
      'Judged on technique, dynamics, and arrangement.',
    ],
    venue: 'Main Stage Pavilion',
    event_date: 'Day 1 • 01:30 PM',
    participation_type: 'Individual',
  },

  // Theatrical
  {
    slug: 'mono-act',
    title: 'Mono Act',
    category: 'Theatrical',
    image_url: '/images/events/theatrical.svg',
    summary: 'One performer, multiple characters, complete dramatic control.',
    description:
      'Command the spotlight solo—switch voices, postures, and emotions to tell a gripping story in under 5 minutes.',
    rules: [
      'Time limit: 4 to 5 minutes.',
      'Language: English, Malayalam, or Hindi.',
      'Minimal handheld props only; no background narration tracks.',
      'Judged on voice modulation, character transitions, and script impact.',
    ],
    venue: 'CET Auditorium',
    event_date: 'Day 1 • 03:30 PM',
    participation_type: 'Individual',
  },
  {
    slug: 'mime',
    title: 'Mime',
    category: 'Theatrical',
    image_url: '/images/events/theatrical.svg',
    summary: 'Silent physical theatre conveying stories purely through movement.',
    description:
      'No dialogue, no props—just crisp illusion, timing, and expressive movement on stage.',
    rules: [
      'Time limit: 5 minutes.',
      'Zero spoken words or lip-syncing permitted.',
      'Background instrumental score without vocals is allowed.',
      'Classic monochrome mime makeup/attire is encouraged.',
    ],
    venue: 'CET Auditorium',
    event_date: 'Day 2 • 03:00 PM',
    participation_type: 'Team (Lead Reg)',
  },
  {
    slug: 'street-play',
    title: 'Street Play',
    category: 'Theatrical',
    image_url: '/images/events/theatrical.svg',
    summary: 'High-impact nukkad natak performed in the open quadrangle.',
    description:
      'Rally the crowd in the CET courtyard with sharp satire, social commentary, and raw acoustic energy.',
    rules: [
      'Time limit: 8 to 10 minutes.',
      'Acoustic percussion (dholak, clapbox) only; no microphones allowed.',
      'Performances take place in a 360-degree circle formation.',
      'Judged on energy, clarity, relevance, and audience engagement.',
    ],
    venue: 'CET Quadrangle',
    event_date: 'Day 2 • 04:30 PM',
    participation_type: 'Team (Lead Reg)',
  },
]

function seedEventsIfEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM events').get()
  if (row.count > 0) return

  const insert = db.prepare(`
    INSERT INTO events (
      slug, title, category, image_url, summary, description,
      rules_json, venue, event_date, participation_type,
      points_first, points_second, points_third
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 10, 6, 4)
  `)

  db.exec('BEGIN')
  try {
    for (const ev of SEED_EVENTS) {
      insert.run(
        ev.slug,
        ev.title,
        ev.category,
        ev.image_url,
        ev.summary,
        ev.description,
        JSON.stringify(ev.rules),
        ev.venue,
        ev.event_date,
        ev.participation_type,
      )
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

seedEventsIfEmpty()
