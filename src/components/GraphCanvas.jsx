import { useRef, useState } from 'react'

const SVG_WIDTH = 1200
const SVG_HEIGHT = 760

function edgeKey(from, to) {
  return `${from}->${to}`
}

export default function GraphCanvas({
  graph,
  playbackState,
  currentStep,
  selectedStartNode,
  selectedTargetNode,
  onCanvasClick,
  onNodeClick,
  onNodeRightClick,
  onEdgeClick,
  onNodeMove,
}) {
  const svgRef = useRef(null)
  const [draggingNodeId, setDraggingNodeId] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 })
  const didPanRef = useRef(false)

  const currentNode = currentStep?.node || null

  const isCurrentEdge = (from, to) => {
    if (currentStep?.type !== 'edge') return false
    if (currentStep.from === from && currentStep.to === to) return true
    if (!graph.directed && currentStep.from === to && currentStep.to === from) return true
    return false
  }

  const getPointerPosition = (evt) => {
    const svg = svgRef.current
    if (!svg) {
      return { x: 0, y: 0 }
    }

    const point = svg.createSVGPoint()
    point.x = evt.clientX
    point.y = evt.clientY

    const ctm = svg.getScreenCTM()
    if (!ctm) {
      return { x: 0, y: 0 }
    }

    const transformed = point.matrixTransform(ctm.inverse())
    return { x: transformed.x, y: transformed.y }
  }

  const toCanvasCoordinates = (point) => ({
    x: (point.x - pan.x) / zoom,
    y: (point.y - pan.y) / zoom,
  })

  const handleBackgroundClick = (evt) => {
    if (evt.target !== evt.currentTarget) return
    if (didPanRef.current) {
      didPanRef.current = false
      return
    }
    const point = getPointerPosition(evt)
    const local = toCanvasCoordinates(point)
    onCanvasClick(local.x, local.y)
  }

  const handlePointerMove = (evt) => {
    const point = getPointerPosition(evt)
    if (draggingNodeId) {
      const local = toCanvasCoordinates(point)
      onNodeMove(draggingNodeId, local.x, local.y)
      return
    }

    if (!isPanning) return

    const dx = point.x - panStartRef.current.x
    const dy = point.y - panStartRef.current.y
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      didPanRef.current = true
    }

    setPan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy,
    })
  }

  const resetViewport = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200">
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
        className={`min-h-0 w-full flex-1 rounded-xl bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.12),_transparent_58%),linear-gradient(180deg,#ffffff,#f8fafc)] ${
          isPanning ? 'cursor-grabbing' : 'cursor-crosshair'
        }`}
        onClick={handleBackgroundClick}
        onPointerMove={handlePointerMove}
        onPointerDown={(evt) => {
          if (evt.target !== evt.currentTarget) return
          const point = getPointerPosition(evt)
          panStartRef.current = { x: point.x, y: point.y, panX: pan.x, panY: pan.y }
          didPanRef.current = false
          setIsPanning(true)
        }}
        onPointerUp={() => {
          setDraggingNodeId(null)
          setIsPanning(false)
        }}
        onPointerLeave={() => {
          setDraggingNodeId(null)
          setIsPanning(false)
        }}
        style={{ touchAction: 'none' }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="8"
            refX="8"
            refY="4"
            orient="auto"
          >
            <polygon points="0 0, 10 4, 0 8" fill="#0284c7" />
          </marker>
        </defs>

        <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>

        {graph.edges.map((edge) => {
          const fromNode = graph.nodes.find((node) => node.id === edge.from)
          const toNode = graph.nodes.find((node) => node.id === edge.to)
          if (!fromNode || !toNode) return null

          const dx = toNode.x - fromNode.x
          const dy = toNode.y - fromNode.y
          const length = Math.hypot(dx, dy) || 1
          const ux = dx / length
          const uy = dy / length
          const startOffset = 22
          const endOffset = graph.directed ? 30 : 22
          const lineX1 = fromNode.x + ux * startOffset
          const lineY1 = fromNode.y + uy * startOffset
          const lineX2 = toNode.x - ux * endOffset
          const lineY2 = toNode.y - uy * endOffset

          const isActive =
            playbackState.activeEdges.has(edgeKey(edge.from, edge.to)) ||
            playbackState.activeEdges.has(edgeKey(edge.to, edge.from))

          const isBacktrackEdge =
            playbackState.returnEdges.has(edgeKey(edge.from, edge.to)) ||
            playbackState.returnEdges.has(edgeKey(edge.to, edge.from))

          const pathContainsEdge = playbackState.shortestPath.some((nodeId, i) => {
            if (i === 0) return false
            const a = playbackState.shortestPath[i - 1]
            const b = nodeId
            return (
              (a === edge.from && b === edge.to) ||
              (!graph.directed && a === edge.to && b === edge.from)
            )
          })

          const progressiveContainsEdge = playbackState.progressivePath.some((nodeId, i) => {
            if (i === 0) return false
            const a = playbackState.progressivePath[i - 1]
            const b = nodeId
            return (
              (a === edge.from && b === edge.to) ||
              (!graph.directed && a === edge.to && b === edge.from)
            )
          })

          const stroke = pathContainsEdge
            ? '#22c55e'
            : progressiveContainsEdge
              ? '#34d399'
            : isCurrentEdge(edge.from, edge.to)
              ? '#f97316'
            : isBacktrackEdge
              ? '#8b5cf6'
            : isActive
              ? '#f59e0b'
              : '#94a3b8'

          return (
            <g
              key={edge.id}
              onClick={(evt) => {
                evt.stopPropagation()
                onEdgeClick(edge.id)
              }}
              className="cursor-pointer"
            >
              <line
                x1={lineX1}
                y1={lineY1}
                x2={lineX2}
                y2={lineY2}
                stroke={stroke}
                strokeWidth={
                  pathContainsEdge
                    ? 5
                    : progressiveContainsEdge
                      ? 4
                      : isCurrentEdge(edge.from, edge.to)
                        ? 4
                        : isBacktrackEdge
                          ? 4
                          : isActive
                            ? 3
                            : 2
                }
                markerEnd={graph.directed ? 'url(#arrowhead)' : undefined}
                className={isCurrentEdge(edge.from, edge.to) ? 'edge-traverse' : undefined}
                style={{ transition: 'stroke 280ms ease, stroke-width 280ms ease' }}
              />

              {graph.weighted && (
                <text
                  x={(fromNode.x + toNode.x) / 2}
                  y={(fromNode.y + toNode.y) / 2 - 8}
                  fill="#0f172a"
                  fontSize="12"
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  {edge.weight}
                </text>
              )}
            </g>
          )
        })}

        {graph.nodes.map((node) => {
          const visited = playbackState.visited.has(node.id)
          const isStart = selectedStartNode === node.id
          const isTarget = selectedTargetNode === node.id
          const inShortestPath = playbackState.shortestPath.includes(node.id)
          const inProgressivePath = playbackState.progressivePath.includes(node.id)
          const isBacktracked = playbackState.backtracked.has(node.id)
          const isVisiting = currentStep?.type === 'visit' && currentNode === node.id

          const fill = isVisiting
            ? '#fb923c'
            : inShortestPath
            ? '#16a34a'
            : inProgressivePath
              ? '#10b981'
            : isBacktracked
              ? '#8b5cf6'
            : visited
              ? '#f59e0b'
              : '#0ea5e9'

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={(evt) => {
                evt.stopPropagation()
                onNodeClick(node.id)
              }}
              onContextMenu={(evt) => {
                evt.preventDefault()
                evt.stopPropagation()
                onNodeRightClick(node.id)
              }}
              onPointerDown={(evt) => {
                evt.stopPropagation()
                setDraggingNodeId(node.id)
              }}
              className="cursor-pointer"
            >
              <circle
                r="22"
                fill={fill}
                stroke={isTarget ? '#dc2626' : isStart ? '#7c3aed' : '#ffffff'}
                strokeWidth={isVisiting ? '5' : '3'}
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
