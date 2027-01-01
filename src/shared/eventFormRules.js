const EGAMES_ID_CONFIG = {
  valorant: {
    key: 'gameId',
    label: 'Riot ID (Name#TAG)',
    placeholder: 'e.g. Player#IN1',
    required: true,
    validate: (v) => {
      const s = String(v || '').trim()
      if (!s) return 'Enter Riot ID (Name#TAG).'
      if (!/^.+#.{2,}$/.test(s)) return 'Include tagline with # (e.g. Name#TAG).'
      return ''
    },
  },
  bgmi: {
    key: 'gameId',
    label: 'BGMI IGN / Character ID',
    placeholder: 'In-game name or UID',
    required: true,
    validate: (v) =>
      String(v || '').trim().length >= 2 ? '' : 'Enter BGMI IGN or Character ID.',
  },
  'cod-mobile': {
    key: 'gameId',
    label: 'CODM IGN / UID',
    placeholder: 'In-game name or UID',
    required: true,
    validate: (v) =>
      String(v || '').trim().length >= 2 ? '' : 'Enter COD Mobile IGN or UID.',
  },
  'mini-militia': {
    key: 'gameId',
    label: 'In-Game Username',
    placeholder: 'Mini Militia username',
    required: true,
    validate: (v) =>
      String(v || '').trim().length >= 2 ? '' : 'Enter Mini Militia username.',
  },
  'free-fire': {
    key: 'gameId',
    label: 'Free Fire IGN / UID',
    placeholder: 'In-game name or UID',
    required: true,
    validate: (v) =>
      String(v || '').trim().length >= 2 ? '' : 'Enter Free Fire IGN or UID.',
  },
  efootball: {
    key: 'gameId',
    label: 'eFootball Owner ID / Username',
    placeholder: 'eFootball username or Owner ID',
    required: true,
    validate: (v) =>
      String(v || '').trim().length >= 2 ? '' : 'Enter eFootball ID or username.',
  },
}

const SLUG_CUSTOM_RULES = {
  '5s-football': {
    optionalLabel: 'Substitute',
    teamNote: '5 on-field players are compulsory + up to 3 optional rolling substitutes.',
  },
  volleyball: {
    optionalLabel: 'Substitute',
    teamNote: '6 on-court players are compulsory + up to 4 optional rolling substitutes.',
  },
  valorant: {
    optionalLabel: 'Substitute',
    leaderTitle: 'Captain / Player 1 (Compulsory)',
    playerField: EGAMES_ID_CONFIG.valorant,
    teamNote: '5 active players are compulsory + 1 optional substitute (Riot IDs required).',
  },
  'cod-mobile': {
    optionalLabel: 'Substitute',
    leaderTitle: 'Captain / Player 1 (Compulsory)',
    playerField: EGAMES_ID_CONFIG['cod-mobile'],
    teamNote: '5 active players are compulsory + 1 optional substitute.',
  },
  bgmi: {
    leaderTitle: 'IGL / Player 1 (Compulsory)',
    playerField: EGAMES_ID_CONFIG.bgmi,
    teamNote: 'All 4 squad players are compulsory (same department).',
  },
  'mini-militia': {
    leaderTitle: 'Leader / Player 1 (Compulsory)',
    playerField: EGAMES_ID_CONFIG['mini-militia'],
    teamNote: 'All 4 squad players are compulsory.',
  },
  'free-fire': {
    leaderTitle: 'IGL / Player 1 (Compulsory)',
    playerField: EGAMES_ID_CONFIG['free-fire'],
    teamNote: 'All 4 squad players are compulsory.',
  },
  efootball: {
    playerField: EGAMES_ID_CONFIG.efootball,
  },
  badminton: {
    extraFields: [
      {
        key: 'format',
        label: 'Match category',
        type: 'select',
        options: ['Singles', 'Doubles'],
        required: true,
        controlsTeamSize: { Singles: 1, Doubles: 2 },
      },
    ],
    teamNote: 'Choose Singles (1 player) or Doubles (2 compulsory players).',
  },
  carrom: {
    extraFields: [
      {
        key: 'format',
        label: 'Match category',
        type: 'select',
        options: ['Singles', 'Pair'],
        required: true,
        controlsTeamSize: { Singles: 1, Pair: 2 },
      },
    ],
    teamNote: 'Choose Singles (1 player) or Pair (2 compulsory players).',
  },
  '100m-race': {
    extraFields: [
      {
        key: 'division',
        label: 'Division',
        type: 'select',
        options: ['Men', 'Women'],
        required: true,
      },
    ],
  },
  '200m-race': {
    extraFields: [
      {
        key: 'division',
        label: 'Division',
        type: 'select',
        options: ['Men', 'Women'],
        required: true,
      },
    ],
  },
  '400m-relay': {
    leaderTitle: 'Runner 1 / Team Leader (Compulsory)',
    memberLabelPrefix: 'Runner',
    extraFields: [
      {
        key: 'division',
        label: 'Division',
        type: 'select',
        options: ['Men', 'Women'],
        required: true,
      },
    ],
    teamNote: '4 runners per team are compulsory (conducted separately for Men and Women).',
  },
  'mixed-relay': {
    leaderTitle: 'Runner 1 / Team Leader (Compulsory)',
    memberLabelPrefix: 'Runner',
    playerField: {
      key: 'gender',
      label: 'Division leg',
      type: 'select',
      options: ['Men', 'Women'],
      required: true,
    },
    getDefaultMemberMeta: (slotIndex) => ({
      gender: slotIndex < 2 ? 'Men' : 'Women',
    }),
    validateTeam: (leaderMeta, members) => {
      const all = [leaderMeta, ...members.map((m) => m.meta || {})]
      const men = all.filter((m) => m?.gender === 'Men').length
      const women = all.filter((m) => m?.gender === 'Women').length
      if (men !== 2 || women !== 2) {
        return 'Mixed Relay rules require exactly 2 Men and 2 Women runners.'
      }
      return ''
    },
    teamNote: 'All 4 runners are compulsory: 2 Men and 2 Women.',
  },
  shotput: {
    extraFields: [
      {
        key: 'division',
        label: 'Division',
        type: 'select',
        options: ['Men', 'Women'],
        required: true,
      },
    ],
  },
  'classical-music': {
    extraFields: [
      {
        key: 'division',
        label: 'Category',
        type: 'select',
        options: ['Male', 'Female'],
        required: true,
      },
    ],
  },
  'light-music-solo': {
    extraFields: [
      {
        key: 'division',
        label: 'Category',
        type: 'select',
        options: ['Male', 'Female'],
        required: true,
      },
    ],
  },
  'disha-idol': {
    extraFields: [
      {
        key: 'categoryChoice',
        label: 'Music category',
        type: 'select',
        options: ['Eastern', 'Western'],
        required: true,
      },
    ],
  },
  'mono-act': {
    extraFields: [
      {
        key: 'language',
        label: 'Language medium',
        type: 'select',
        options: ['English', 'Malayalam'],
        required: true,
      },
    ],
  },
  'book-review': {
    extraFields: [
      {
        key: 'language',
        label: 'Writing language',
        type: 'select',
        options: ['English', 'Malayalam'],
        required: true,
      },
    ],
  },
  'film-review': {
    extraFields: [
      {
        key: 'language',
        label: 'Writing language',
        type: 'select',
        options: ['English', 'Malayalam'],
        required: true,
      },
    ],
  },
  'face-painting': {
    leaderTitle: 'Painter / Team Leader (Compulsory)',
    customMemberTitles: ['Model (Compulsory)'],
    teamNote: '2 compulsory participants from the same department: 1 Painter and 1 Model.',
  },
  'battle-of-bands': {
    extraFields: [
      {
        key: 'bandName',
        label: 'Unique band name',
        type: 'text',
        placeholder: 'Official unique band name',
        required: true,
      },
    ],
    playerField: {
      key: 'role',
      label: 'Band role',
      type: 'select',
      options: ['Vocalist', 'Instrumentalist'],
      required: true,
    },
    getDefaultMemberMeta: (slotIndex) => ({
      role: slotIndex < 2 ? 'Vocalist' : 'Instrumentalist',
    }),
    validateTeam: (leaderMeta, members) => {
      const all = [leaderMeta, ...members.map((m) => m.meta || {})]
      const vocalists = all.filter((m) => m?.role === 'Vocalist').length
      if (vocalists < 2) {
        return 'Battle of Bands rules require at least 2 vocalists in the band.'
      }
      return ''
    },
    teamNote: '3 compulsory members + up to 3 optional (3–6 total, at least 2 vocalists).',
  },
  unplugged: {
    playerField: {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: ['Vocalist', 'Instrumentalist'],
      required: true,
    },
    getDefaultMemberMeta: (slotIndex) => ({
      role: slotIndex === 0 ? 'Vocalist' : 'Instrumentalist',
    }),
    validateTeam: (leaderMeta, members) => {
      const all = [leaderMeta, ...members.map((m) => m.meta || {})]
      const vocalists = all.filter((m) => m?.role === 'Vocalist').length
      const instrumentalists = all.filter((m) => m?.role === 'Instrumentalist').length
      if (vocalists > 2 || instrumentalists > 3) {
        return 'Unplugged rules allow up to 2 vocalists and up to 3 instrumentalists.'
      }
      return ''
    },
    teamNote: '2 compulsory members + up to 3 optional (max 5: up to 2 vocalists & 3 instrumentalists).',
  },
  'fs-fashion-show': {
    extraFields: [
      {
        key: 'showstopperName',
        label: 'Showstopper name',
        type: 'text',
        placeholder: 'Name of mandatory showstopper',
        required: true,
      },
    ],
    teamNote: '12 compulsory team members + up to 4 optional members (12–16 total). Showstopper is mandatory.',
  },
}

const RULE_HIGHLIGHT_PATTERN =
  /only one|maximum of|per department|first-year|men and women|male and female|showstopper|vocalist|instrumentalist|on-field|rolling substitute|strictly mandatory|conducted separately|time limit|duration|min|max|at least|language:/i

export function extractRuleHighlights(event) {
  const rules = Array.isArray(event?.rules) ? event.rules : []
  const picked = []
  for (const r of rules) {
    if (RULE_HIGHLIGHT_PATTERN.test(r)) {
      picked.push(r)
    }
    if (picked.length >= 3) break
  }
  if (picked.length === 0 && rules.length > 0) {
    picked.push(rules[0])
  }
  return picked
}

/**
 * Returns a rule-customized registration schema for any event.
 */
export function getEventFormConfig(event, currentMeta = {}) {
  const slug = event?.slug || ''
  const custom = SLUG_CUSTOM_RULES[slug] || {}
  const extraFields = custom.extraFields || []

  let baseMin = Math.max(1, Number(event?.teamSize?.min ?? 1))
  let baseMax = Math.max(baseMin, Number(event?.teamSize?.max ?? baseMin))

  // Format selector (e.g. Badminton Singles/Doubles, Carrom Singles/Pair) overrides team size dynamically
  for (const field of extraFields) {
    if (field.controlsTeamSize) {
      const selected = currentMeta?.[field.key] || field.options?.[0]
      const forcedSize = field.controlsTeamSize[selected]
      if (typeof forcedSize === 'number') {
        baseMin = forcedSize
        baseMax = forcedSize
      }
    }
  }

  const isTeam =
    baseMax > 1 ||
    event?.eventType === 'team' ||
    /team|doubles|pair/i.test(String(event?.participation_type || ''))

  const minMembers = baseMin
  const maxMembers = Math.max(minMembers, baseMax)
  const optionalCount = Math.max(0, maxMembers - minMembers)
  const optionalLabel = custom.optionalLabel || 'Teammate'
  const memberPrefix = custom.memberLabelPrefix || 'Player'

  let teamSummary = custom.teamNote
  if (!teamSummary) {
    if (maxMembers === 1) {
      teamSummary = 'Individual entry (1 participant).'
    } else if (minMembers === maxMembers) {
      teamSummary = `Exact ${minMembers} players required (all ${minMembers} compulsory).`
    } else if (minMembers === 1) {
      teamSummary = `1 participant compulsory (can compete solo) + up to ${optionalCount} optional ${optionalLabel.toLowerCase()}${optionalCount > 1 ? 's' : ''} (max ${maxMembers}).`
    } else {
      teamSummary = `${minMembers} players compulsory + up to ${optionalCount} optional ${optionalLabel.toLowerCase()}${optionalCount > 1 ? 's' : ''} (max ${maxMembers}).`
    }
  }

  const leaderTitle =
    custom.leaderTitle ||
    (maxMembers === 1 ? 'Participant' : 'Team leader (Compulsory)')

  const getMemberLabel = (memberIdx) => {
    const slotNum = memberIdx + 2
    const isCompulsory = memberIdx < minMembers - 1
    if (custom.customMemberTitles?.[memberIdx]) {
      return custom.customMemberTitles[memberIdx]
    }
    if (!isCompulsory && optionalLabel === 'Substitute') {
      return `${optionalLabel} ${slotNum - minMembers} (Optional)`
    }
    return `${memberPrefix} ${slotNum} (${isCompulsory ? 'Compulsory' : 'Optional'})`
  }

  return {
    isTeam,
    minMembers,
    maxMembers,
    compulsoryAdditional: Math.max(0, minMembers - 1),
    optionalCount,
    optionalLabel,
    leaderTitle,
    getMemberLabel,
    extraFields,
    playerField: custom.playerField || null,
    getDefaultMemberMeta: custom.getDefaultMemberMeta || null,
    validateTeam: custom.validateTeam || null,
    teamSummary,
    ruleHighlights: extractRuleHighlights(event),
  }
}
