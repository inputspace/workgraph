export const WORK_TYPES = [
  'Assessment Creation',
  'Lab',
  'TOC Management',
  'Content Upload',
  'Library Audit',
  'Practice Content',
  'Platform Support',
]

export const LANGUAGES = [
  'Python', 'JavaScript', 'Java', 'C++', 'C',
  'SQL', 'HTML/CSS', 'TypeScript', 'R', 'Rust',
]

// CSS variable names per type — resolved at render time
export const TYPE_STYLE = {
  'Assessment Creation': { fill: 'var(--c-purple-fill)', stroke: 'var(--c-purple-stroke)', text: 'var(--c-purple-text)' },
  'Lab':                 { fill: 'var(--c-teal-fill)',   stroke: 'var(--c-teal-stroke)',   text: 'var(--c-teal-text)'   },
  'TOC Management':      { fill: 'var(--c-coral-fill)',  stroke: 'var(--c-coral-stroke)',  text: 'var(--c-coral-text)'  },
  'Content Upload':      { fill: 'var(--c-pink-fill)',   stroke: 'var(--c-pink-stroke)',   text: 'var(--c-pink-text)'   },
  'Library Audit':       { fill: 'var(--c-amber-fill)',  stroke: 'var(--c-amber-stroke)',  text: 'var(--c-amber-text)'  },
  'Practice Content':    { fill: 'var(--c-green-fill)',  stroke: 'var(--c-green-stroke)',  text: 'var(--c-green-text)'  },
  'Platform Support':    { fill: 'var(--c-blue-fill)',   stroke: 'var(--c-blue-stroke)',   text: 'var(--c-blue-text)'   },
}

export const LANG_STYLE  = { fill: 'var(--c-lang-fill)', stroke: 'var(--c-lang-stroke)', text: 'var(--c-lang-text)' }
export const COL_STYLE   = { fill: 'var(--c-col-fill)',  stroke: 'var(--c-col-stroke)',  text: 'var(--c-col-text)'  }

export function getTypeStyle(type) {
  return TYPE_STYLE[type] || TYPE_STYLE['Platform Support']
}
