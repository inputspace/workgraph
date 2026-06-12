import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'
import { getTypeStyle, LANG_STYLE, COL_STYLE } from '../constants.js'
import styles from './ForceGraph.module.css'

export default function ForceGraph({ items, activeFilter, onNodeClick }) {
  const svgRef = useRef(null)
  const simRef = useRef(null)
  const nodesRef = useRef([])
  const linksRef = useRef([])

  const buildGraph = useCallback(() => {
    const svg = svgRef.current
    if (!svg) return
    const w = svg.clientWidth || 700
    const h = svg.clientHeight || 620

    const filteredItems = activeFilter === 'all'
      ? items
      : items.filter(i => i.type === activeFilter)

    const nodeMap = new Map()
    const nodes = []
    const links = []

    function getOrCreate(id, label, group, meta) {
      if (!nodeMap.has(id)) {
        // Preserve positions from previous simulation if node existed
        const prev = nodesRef.current.find(n => n.id === id)
        const n = {
          id, label, group, meta,
          x: prev?.x ?? w / 2 + (Math.random() - 0.5) * 240,
          y: prev?.y ?? h / 2 + (Math.random() - 0.5) * 240,
          vx: prev?.vx ?? 0,
          vy: prev?.vy ?? 0,
        }
        nodeMap.set(id, n)
        nodes.push(n)
      }
      return nodeMap.get(id)
    }

    filteredItems.forEach(item => {
      getOrCreate(item.id, item.type, 'item', item)
      if (item.college) {
        getOrCreate('col_' + item.college, item.college, 'college', { college: item.college })
        links.push({ source: item.id, target: 'col_' + item.college })
      }
      item.langs?.forEach(l => {
        getOrCreate('lang_' + l, l, 'lang', { lang: l })
        links.push({ source: item.id, target: 'lang_' + l })
      })
    })

    nodesRef.current = nodes
    linksRef.current = links

    const root = d3.select(svg)
    root.selectAll('*').remove()

    // Arrow marker
    root.append('defs').append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 8).attr('refY', 5)
      .attr('markerWidth', 5).attr('markerHeight', 5)
      .attr('orient', 'auto-start-reverse')
      .append('path')
      .attr('d', 'M2 1L8 5L2 9')
      .attr('fill', 'none')
      .attr('stroke', 'currentColor')
      .attr('stroke-width', 1.5)

    const linkG = root.append('g').attr('class', 'links')
    const nodeG = root.append('g').attr('class', 'nodes')

    const linkSel = linkG.selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('class', styles.link)

    const nodeSel = nodeG.selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('class', styles.node)
      .on('click', (e, d) => { e.stopPropagation(); onNodeClick(d) })
      .call(
        d3.drag()
          .on('start', (e, d) => { if (!e.active) simRef.current?.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y })
          .on('drag',  (e, d) => { d.fx = e.x; d.fy = e.y })
          .on('end',   (e, d) => { if (!e.active) simRef.current?.alphaTarget(0); d.fx = null; d.fy = null })
      )

    // Draw each node
    nodeSel.each(function(d) {
      const g = d3.select(this)
      const isItem = d.group === 'item'
      const r = isItem ? 24 : 18
      let style
      if (isItem) style = getTypeStyle(d.label)
      else if (d.group === 'lang') style = LANG_STYLE
      else style = COL_STYLE

      g.append('circle')
        .attr('r', r)
        .attr('fill', style.fill)
        .attr('stroke', style.stroke)
        .attr('stroke-width', isItem ? 1.5 : 1)

      if (isItem) {
        const abbr = d.label.split(' ').map(w => w[0]).join('').slice(0, 3)
        g.append('text')
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-size', '9')
          .attr('font-weight', '600')
          .attr('fill', style.text)
          .text(abbr)
      }

      const labelText = d.label.length > 12 ? d.label.slice(0, 11) + '…' : d.label
      g.append('text')
        .attr('class', styles.nodeLabel)
        .attr('text-anchor', 'middle')
        .attr('y', r + 13)
        .attr('font-size', '10')
        .text(isItem ? '' : labelText)

      // For item nodes, show label below
      if (isItem) {
        g.append('text')
          .attr('class', styles.nodeLabel)
          .attr('text-anchor', 'middle')
          .attr('y', r + 13)
          .attr('font-size', '10')
          .text(d.meta?.date?.slice(5) || '') // show MM-DD as subtle date hint
      }
    })

    if (simRef.current) simRef.current.stop()

    simRef.current = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links)
        .id(d => d.id)
        .distance(d => {
          if (d.source.group === 'item' && d.target.group === 'item') return 90
          return 60
        })
        .strength(0.35)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(w / 2, h / 2))
      .force('collide', d3.forceCollide().radius(d => d.group === 'item' ? 30 : 24).iterations(3))
      .on('tick', () => {
        linkSel
          .attr('x1', d => d.source.x)
          .attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x)
          .attr('y2', d => d.target.y)
        nodeSel.attr('transform', d => `translate(${d.x},${d.y})`)
      })

    // Click on background closes detail
    root.on('click', () => onNodeClick(null))

  }, [items, activeFilter, onNodeClick])

  useEffect(() => {
    buildGraph()
    const observer = new ResizeObserver(() => buildGraph())
    if (svgRef.current) observer.observe(svgRef.current)
    return () => { observer.disconnect(); simRef.current?.stop() }
  }, [buildGraph])

  return (
    <svg
      ref={svgRef}
      className={styles.svg}
      aria-label="Work output graph"
    />
  )
}
