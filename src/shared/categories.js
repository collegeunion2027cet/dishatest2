export const categories = [
  {
    id: 'sports',
    label: 'Sports',
    color: '#A3E635',
    sprite: 'ball',
    image: '/images/categories/sports.png?v=2',
    coordinators: [
      { name: 'Gousee', phone: '7736683105' },
      { name: 'Abhijith', phone: '8891002872' },
    ],
  },
  {
    id: 'esports',
    label: 'E-Games',
    color: '#8B5CF6',
    sprite: 'gamepad',
    image: '/images/categories/esports.png?v=2',
  },
  {
    id: 'music',
    label: 'Music',
    color: '#22D3EE',
    sprite: 'note',
    image: '/images/categories/music.png?v=2',
    coordinators: [
      { name: 'Liya', phone: '9895944352' },
      { name: 'Gia', phone: '8606458158' },
    ],
  },
  {
    id: 'arts',
    label: 'Arts',
    color: '#FF7849',
    sprite: 'palette',
    image: '/images/categories/arts.png?v=2',
    coordinators: [
      { name: 'Megha', phone: '8089905163' },
      { name: 'Farha', phone: '8891600341' },
    ],
  },
  { id: 'main-events', label: 'Main Events', color: '#FFD447', sprite: 'trophy' },
  {
    id: 'dance',
    label: 'Dance',
    color: '#FF5DA2',
    sprite: 'star',
    image: '/images/categories/dance.png?v=2',
    coordinators: [
      { name: 'Vismaya', phone: '9567199983' },
      { name: 'Gayathri', phone: '9567912990' },
    ],
  },
  {
    id: 'theatrical',
    label: 'Theatrical Events',
    color: '#FB7185',
    sprite: 'hero',
    image: '/images/categories/theatrical.png?v=2',
    coordinators: [{ name: 'Abhiram', phone: '7559972794' }],
  },
  {
    id: 'technical',
    label: 'Technical Events',
    color: '#3478f6',
    sprite: 'chip',
    image: '/images/categories/technical.png?v=2',
    coordinators: [
      { name: 'Paulson', phone: '8848953001' },
      { name: 'Madhav', phone: '8078091404' },
    ],
  },
  {
    id: 'literary',
    label: 'Literary Events',
    color: '#FACC15',
    sprite: 'book',
    image: '/images/categories/literary.png?v=2',
    coordinators: [
      { name: 'Megha', phone: '8089905163' },
      { name: 'Farha', phone: '8891600341' },
    ],
  },
  {
    id: 'miscellaneous',
    label: 'Miscellaneous Events',
    color: '#c7c9e8',
    sprite: 'block',
    image: '/images/categories/miscellaneous.png?v=2',
  },
]

const LEGACY_CATEGORY_MAP = {
  sports: 'sports',
  'e-games': 'esports',
  'e games': 'esports',
  esports: 'esports',
  music: 'music',
  'music events': 'music',
  musical: 'music',
  'music-dance': 'music',
  'music and dance': 'music',
  arts: 'arts',
  'main events': 'main-events',
  'main-events': 'main-events',
  dance: 'dance',
  theatrical: 'theatrical',
  'theatrical events': 'theatrical',
  technical: 'technical',
  'technical events': 'technical',
  literary: 'literary',
  'literary events': 'literary',
  literature: 'literary',
  miscellaneous: 'miscellaneous',
  'miscellaneous events': 'miscellaneous',
  workshops: 'miscellaneous',
  other: 'miscellaneous',
  'other events': 'miscellaneous',
  athletics: 'sports',
  'track and field': 'sports',
}

export function normalizeCategoryId(raw) {
  const key = String(raw || '').trim().toLowerCase()
  return LEGACY_CATEGORY_MAP[key] || 'miscellaneous'
}

export const categoryById = (id) => {
  const norm = normalizeCategoryId(id)
  return categories.find((c) => c.id === norm) ?? categories[categories.length - 1]
}
