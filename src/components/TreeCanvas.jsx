import { useRef, useState } from 'react'
import { layoutTree } from '../lib/treeModel'

const SVG_WIDTH = 1200
const SVG_HEIGHT = 760

export default function TreeCanvas({ tree, playbackState, currentStep }) {
  const svgRef = useRef(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 })

  const { positionedNodes, links } = layoutTree(tree, SVG_WIDTH)

  const lookup = Object.fromEntries(positionedNodes.map((node) => [node.id, node]))

  const getPointerPosition = (evt) => {
    const rect = svgRef.current.getBoundingClientRect()
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top,
    }
  }

  const resetViewport = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div className="relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200">
      <div className="mb-2 flex shrink-0 items-center justify-end gap-2 text-xs text-slate-600">
        <button className="chip" onClick={() => setZoom((value) => Math.max(0.45, value - 0.12))}>-
        </button>
        <span className="w-14 text-center font-semibold">{Math.round(zoom * 100)}%</span>
        <button className="chip" onClick={() => setZoom((value) => Math.min(2.8, value + 0.12))}>+
        </button>
        <button className="chip" onClick={resetViewport}>Reset View</button>
      </div>
      <svg
        ref={svgRef}
        width="100%"
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className={`min-h-0 w-full flex-1 rounded-xl bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.1),_transparent_58%),linear-gradient(180deg,#ffffff,#f8fafc)] ${
          isPanning ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={(evt) => {
          if (evt.target !== evt.currentTarget) return
          const point = getPointerPosition(evt)
          panStartRef.current = { x: point.x, y: point.y, panX: pan.x, panY: pan.y }
          setIsPanning(true)
        }}
        onPointerMove={(evt) => {
          if (!isPanning) return
          const point = getPointerPosition(evt)
          const dx = point.x - panStartRef.current.x
          const dy = point.y - panStartRef.current.y
          setPan({
            x: panStartRef.current.panX + dx,
            y: panStartRef.current.panY + dy,
          })
        }}
        onPointerUp={() => setIsPanning(false)}
        onPointerLeave={() => setIsPanning(false)}
        style={{ touchAction: 'none' }}
      >
        <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
        {links.map((link) => {
          const from = lookup[link.from]
          const to = lookup[link.to]
          if (!from || !to) return null

          const active = playbackState.activeEdges.has(`${link.from}->${link.to}`)
          const returned = playbackState.returnEdges.has(`${link.to}->${link.from}`)
          return (
            <line
              key={`${link.from}-${link.to}`}
              x1={from.x}
              y1={from.y + 20}
              x2={to.x}
              y2={to.y - 20}
              stroke={returned ? '#8b5cf6' : active ? '#f59e0b' : '#94a3b8'}
              strokeWidth={returned ? 4 : active ? 3 : 2}
              className={active ? 'edge-traverse' : undefined}
              style={{ transition: 'stroke 280ms ease, stroke-width 280ms ease' }}
            />
          )
        })}

        {positionedNodes.map((node) => {
          const visited = playbackState.visited.has(node.id)
          const backtracked = playbackState.backtracked.has(node.id)
          const isVisiting = currentStep?.type === 'visit' && currentStep.node === node.id
          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`} className="cursor-pointer">
              <circle
                r="20"
                fill={isVisiting ? '#fb923c' : backtracked ? '#8b5cf6' : visited ? '#f59e0b' : (node.color || '#14b8a6')}
                stroke="#ffffff"
                strokeWidth={isVisiting ? '4' : '2'}
                className={isVisiting ? 'node-visiting' : undefined}
                style={{ transition: 'fill 240ms ease, stroke-width 240ms ease' }}
              />
              <text
                y="5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="700"
              >
                {node.value || node.id}
              </text>
            </g>
          )
        })}
        </g>
      </svg>
    </div>
  )
}
