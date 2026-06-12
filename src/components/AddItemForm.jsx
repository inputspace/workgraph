import { useState } from 'react'
import { WORK_TYPES, LANGUAGES } from '../constants.js'
import styles from './AddItemForm.module.css'

export default function AddItemForm({ onAdd }) {
  const [type, setType] = useState('')
  const [college, setCollege] = useState('')
  const [langs, setLangs] = useState(new Set())
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  function toggleLang(l) {
    setLangs(prev => {
      const next = new Set(prev)
      next.has(l) ? next.delete(l) : next.add(l)
      return next
    })
  }

  function handleSubmit() {
    if (!type) { setError('Select a type.'); return }
    if (!date)  { setError('Pick a date.'); return }
    setError('')
    onAdd({ type, college: college.trim(), langs: [...langs], date, notes: notes.trim() })
    setType(''); setCollege(''); setLangs(new Set()); setNotes('')
    setDate(new Date().toISOString().slice(0, 10))
  }

  return (
    <div className={styles.form}>
      <div className={styles.field}>
        <label>Type *</label>
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="">Select type…</option>
          {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className={styles.field}>
        <label>College / Client</label>
        <input
          type="text"
          value={college}
          onChange={e => setCollege(e.target.value)}
          placeholder="Leave blank if general"
        />
      </div>

      <div className={styles.field}>
        <label>Programming language(s)</label>
        <div className={styles.tagGrid}>
          {LANGUAGES.map(l => (
            <button
              key={l}
              className={`${styles.tagBtn} ${langs.has(l) ? styles.sel : ''}`}
              onClick={() => toggleLang(l)}
              type="button"
            >{l}</button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <label>Date *</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      <div className={styles.field}>
        <label>Notes</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Brief description…"
          rows={3}
        />
      </div>

      {error && <p className={styles.err}>{error}</p>}

      <button className={styles.submit} onClick={handleSubmit} type="button">
        Add to graph
      </button>
    </div>
  )
}
