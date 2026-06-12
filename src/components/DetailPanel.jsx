import { LANG_STYLE, COL_STYLE, getTypeStyle } from '../constants.js'
import styles from './DetailPanel.module.css'

export default function DetailPanel({ node, onClose, onDelete }) {
  if (!node) return null

  const isItem = node.group === 'item'
  const isLang = node.group === 'lang'
  const isCollege = node.group === 'college'

  return (
    <div className={styles.panel}>
      <button className={styles.close} onClick={onClose} aria-label="Close">×</button>

      <h3 className={styles.title}>
        {isItem ? node.meta.type : isLang ? '🔤 Language' : '🏫 College'}
      </h3>

      {isItem && (
        <>
          <Row label="Date"    value={node.meta.date || '—'} />
          {node.meta.college && <Row label="College" value={node.meta.college} />}
          {node.meta.langs?.length > 0 && (
            <div className={styles.row}>
              <span className={styles.label}>Langs</span>
              <span className={styles.chips}>
                {node.meta.langs.map(l => (
                  <Chip key={l} text={l} style={LANG_STYLE} />
                ))}
              </span>
            </div>
          )}
          {node.meta.notes && <Row label="Notes" value={node.meta.notes} />}
          <button
            className={styles.deleteBtn}
            onClick={() => onDelete(node.meta.id)}
          >Delete item</button>
        </>
      )}

      {isLang && (
        <Row label="Node" value={node.label} />
      )}

      {isCollege && (
        <Row label="College" value={node.label} />
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  )
}

function Chip({ text, style }) {
  return (
    <span className={styles.chip} style={{ background: style.fill, color: style.text, border: `0.5px solid ${style.stroke}` }}>
      {text}
    </span>
  )
}
