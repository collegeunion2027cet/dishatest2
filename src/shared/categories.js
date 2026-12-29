export const categories = [
  { id: 'sports', label: 'Sports', color: '#A3E635', sprite: 'ball' },
  { id: 'esports', label: 'E Games', color: '#8B5CF6', sprite: 'gamepad' },
  { id: 'music-dance', label: 'Music', color: '#22D3EE', sprite: 'note' },
  { id: 'arts', label: 'Arts', color: '#FF7849', sprite: 'palette' },
  { id: 'technical', label: 'Technical Events', color: '#3478f6', sprite: 'chip' },
  { id: 'literary', label: 'Literary Events', color: '#FFD447', sprite: 'book' },
  { id: 'cultural', label: 'Cultural Events', color: '#FF5DA2', sprite: 'star' },
  { id: 'workshops', label: 'Workshops', color: '#FFAB0A', sprite: 'wrench' },
  { id: 'other', label: 'Other Events', color: '#c7c9e8', sprite: 'block' },
]

const LEGACY_CATEGORY_MAP = {
  sports: 'sports',
  'e games': 'esports',
  esports: 'esports',
  arts: 'arts',
  literature: 'literary',
  literary: 'literary',
  'literary events': 'literary',
  technical: 'technical',
  'technical events': 'technical',
  dance: 'cultural',
  musical: 'music-dance',
  music: 'music-dance',
  'music and dance': 'music-dance',
  theatrical: 'cultural',
  cultural: 'cultural',
  'cultural events': 'cultural',
  workshops: 'workshops',
  other: 'other',
  'other events': 'other',
}

export function normalizeCategoryId(raw) {
  const key = String(raw || '').trim().toLowerCase()
  return LEGACY_CATEGORY_MAP[key] || 'other'
}

export const categoryById = (id) => {
  const norm = normalizeCategoryId(id)
  return categories.find((c) => c.id === norm) ?? categories[categories.length - 1]
}
