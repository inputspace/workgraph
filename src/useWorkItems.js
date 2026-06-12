import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'workgraph_items_v1'

export function useWorkItems() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (e) {
      console.warn('localStorage write failed', e)
    }
  }, [items])

  const addItem = useCallback((item) => {
    setItems(prev => [...prev, { ...item, id: 'item_' + Date.now() }])
  }, [])

  const deleteItem = useCallback((id) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `workgraph-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [items])

  const importJSON = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result)
        if (!Array.isArray(parsed)) throw new Error('Invalid format')
        // Merge: skip items whose id already exists
        setItems(prev => {
          const existingIds = new Set(prev.map(i => i.id))
          const newItems = parsed.filter(i => !existingIds.has(i.id))
          return [...prev, ...newItems]
        })
      } catch {
        alert('Import failed: invalid JSON file.')
      }
    }
    reader.readAsText(file)
  }, [])

  return { items, addItem, deleteItem, exportJSON, importJSON }
}
