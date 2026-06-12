import { useState, useCallback, useRef } from 'react'
import AddItemForm from './components/AddItemForm.jsx'
import ForceGraph from './components/ForceGraph.jsx'
import DetailPanel from './components/DetailPanel.jsx'
import { useWorkItems } from './useWorkItems.js'
import { WORK_TYPES, TYPE_STYLE } from './constants.js'
import styles from './App.module.css'

export default function App() {
  const { items, addItem, deleteItem, exportJSON, importJSON } = useWorkItems()
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedNode, setSelectedNode] = useState(null)
  const importRef = useRef(null)

  const handleNodeClick = useCallback((node) => {
    setSelectedNode(node)
  }, [])

  const handleDelete = useCallback((id) => {
    deleteItem(id)
    setSelectedNode(null)
  }, [deleteItem])

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (file) importJSON(file)
    e.target.value = ''
  }

  const activeTypes = [...new Set(items.map(i => i.type))]
  const displayedCount = activeFilter === 'all'
    ? items.length
    : items.filter(i => i.type === activeFilter).length

  return (
    <div className={styles.app}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHead}>
          <span className={styles.logo}>WorkGraph</span>
          <div className={styles.ioButtons}>
            <button className={styles.ioBtn} onClick={exportJSON} title="Export JSON">
              ↑ Export
            </button>
            <button className={styles.ioBtn} onClick={() => importRef.current?.click()} title="Import JSON">
              ↓ Import
            </button>
            <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </div>
        </div>

        {/* Legend */}
        <div className={styles.legend}>
          {WORK_TYPES.map(t => {
            const s = TYPE_STYLE[t]
            const count = items.filter(i => i.type === t).length
            if (count === 0) return null
            return (
              <div key={t} className={styles.legendRow}>
                <span className={styles.legendDot} style={{ background: s.fill, border: `1.5px solid ${s.stroke}` }} />
                <span className={styles.legendLabel}>{t}</span>
                <span className={styles.legendCount}>{count}</span>
              </div>
            )
          })}
        </div>

        <div className={styles.divider} />
        <AddItemForm onAdd={addItem} />
      </aside>

      {/* Graph area */}
      <main className={styles.graphArea}>
        {/* Filter bar */}
        <div className={styles.filterBar}>
          <button
            className={`${styles.fBtn} ${activeFilter === 'all' ? styles.active : ''}`}
            onClick={() => setActiveFilter('all')}
          >All</button>
          {activeTypes.map(t => (
            <button
              key={t}
              className={`${styles.fBtn} ${activeFilter === t ? styles.active : ''}`}
              onClick={() => setActiveFilter(t)}
            >{t}</button>
          ))}
        </div>

        {/* Graph */}
        <ForceGraph
          items={items}
          activeFilter={activeFilter}
          onNodeClick={handleNodeClick}
        />

        {/* Empty state */}
        {items.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>◎</div>
            <p>Add your first work item to start the graph</p>
            <p className={styles.emptyHint}>Nodes connect automatically by language and college</p>
          </div>
        )}

        {/* Detail panel */}
        <DetailPanel
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onDelete={handleDelete}
        />

        {/* Count badge */}
        <div className={styles.countBadge}>
          {displayedCount} item{displayedCount !== 1 ? 's' : ''}
          {activeFilter !== 'all' && ` · ${activeFilter}`}
        </div>
      </main>
    </div>
  )
}
