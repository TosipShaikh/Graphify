import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CircleMinus,
  GitBranchPlus,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react'
import graphifyLogo from './assets/graphify-logo.svg'
import CodeSnippetPage from './components/CodeSnippetPage'
import ControlPanel from './components/ControlPanel'
import GraphCanvas from './components/GraphCanvas'
import Sidebar from './components/Sidebar'
import TreeCanvas from './components/TreeCanvas'
import { usePlayback } from './hooks/usePlayback'
import {
  bfsSteps,
  dfsSteps,
  dijkstraSteps,
  inorderSteps,
  postorderSteps,
  preorderSteps,
} from './lib/algorithms'
import {
  addGraphEdge,
  addGraphNode,
  createInitialGraph,
  moveGraphNode,
  randomizeGraph,
  removeGraphEdge,
  removeGraphNode,
} from './lib/graphModel'
import {
  addTreeNode,
  createInitialTree,
  removeTreeNode,
} from './lib/treeModel'

const GRAPH_ALGORITHMS = ['BFS', 'DFS', 'Dijkstra']
const TREE_ALGORITHMS = ['Inorder', 'Preorder', 'Postorder']
const PAGES = ['visualization', 'code']
const NODE_VALUE_MODES = ['numeric', 'uppercase', 'lowercase']

function modeToken(mode) {
  if (mode === 'uppercase') return 'A'
  if (mode === 'lowercase') return 'a'
  return '0'
}

function alphaLabelFromIndex(index, uppercase = false) {
  let n = Math.max(0, Number(index) || 0) + 1
  let label = ''
  const baseCharCode = uppercase ? 65 : 97

  while (n > 0) {
    const remainder = (n - 1) % 26
    label = String.fromCharCode(baseCharCode + remainder) + label
    n = Math.floor((n - 1) / 26)
  }

  return label
}

function nextNodeValueByMode(nextNodeId, mode) {
  if (mode === 'lowercase') return alphaLabelFromIndex(nextNodeId, false)
  if (mode === 'uppercase') return alphaLabelFromIndex(nextNodeId, true)
  return String(nextNodeId)
}

function App() {
  const [page, setPage] = useState('visualization')
  const [mode, setMode] = useState('graph')
  const [graph, setGraph] = useState(createInitialGraph)
  const [tree, setTree] = useState(createInitialTree)
  const [steps, setSteps] = useState([])
  const [algorithm, setAlgorithm] = useState('BFS')
  const [graphTool, setGraphTool] = useState('add-node')
  const [nodeValueMode, setNodeValueMode] = useState('numeric')
  const [graphNodeValue, setGraphNodeValue] = useState('5')
  const [startNode, setStartNode] = useState('0')
  const [targetNode, setTargetNode] = useState('4')
  const [showEdgeModal, setShowEdgeModal] = useState(false)
  const [showDeleteEdgeModal, setShowDeleteEdgeModal] = useState(false)
  const [edgeFrom, setEdgeFrom] = useState('0')
  const [edgeTo, setEdgeTo] = useState('1')
  const [edgeToDelete, setEdgeToDelete] = useState('')
  const [edgeDirection, setEdgeDirection] = useState('undirected')
  const [edgeUseWeight, setEdgeUseWeight] = useState(true)
  const [edgeWeightInput, setEdgeWeightInput] = useState(1)
  const [treeNodeColor, setTreeNodeColor] = useState('#14b8a6')
  const [treeNodeValue, setTreeNodeValue] = useState('')
  const [showTreeAddModal, setShowTreeAddModal] = useState(false)
  const [showTreeDeleteModal, setShowTreeDeleteModal] = useState(false)
  const [treeParent, setTreeParent] = useState('1')
  const [treeSide, setTreeSide] = useState('left')
  const [treeNodeToDelete, setTreeNodeToDelete] = useState('')
  const [canvasHeight, setCanvasHeight] = useState(560)
  const [isResizingCanvas, setIsResizingCanvas] = useState(false)
  const [isCanvasFullscreen, setIsCanvasFullscreen] = useState(false)

  const canvasShellRef = useRef(null)
  const treeColorInputRef = useRef(null)
  const resizeStartRef = useRef({ y: 0, height: 560 })

  const playback = usePlayback(steps)

  const algorithmChoices = mode === 'graph' ? GRAPH_ALGORITHMS : TREE_ALGORITHMS

  const currentStep = steps[playback.stepIndex - 1] ?? null
  const currentStepDescription = currentStep?.description || ''

  const sortedGraphNodeIds = useMemo(
    () => graph.nodes.map((node) => node.id).sort((a, b) => Number(a) - Number(b)),
    [graph.nodes],
  )

  const sortedTreeNodeIds = useMemo(
    () => Object.keys(tree.nodes).sort((a, b) => Number(a) - Number(b)),
    [tree.nodes],
  )

  const graphNodeLabelById = useMemo(
    () => Object.fromEntries(graph.nodes.map((node) => [node.id, node.value || node.id])),
    [graph.nodes],
  )

  const graphNodeOptionLabel = (id) => {
    const label = graphNodeLabelById[id] || id
    return String(label)
  }

  const graphEdgeOptions = useMemo(
    () => graph.edges.map((edge) => ({
      id: edge.id,
      label: `${graphNodeOptionLabel(edge.from)} -> ${graphNodeOptionLabel(edge.to)}`,
    })),
    [graph.edges, graphNodeLabelById],
  )

  const eligibleTreeParentIds = useMemo(
    () => sortedTreeNodeIds.filter((id) => {
      const node = tree.nodes[id]
      return node && (!node.left || !node.right)
    }),
    [sortedTreeNodeIds, tree.nodes],
  )

  const availableTreeSides = useMemo(() => {
    if (!treeParent || !tree.nodes[treeParent]) {
      return ['left', 'right']
    }

    const node = tree.nodes[treeParent]
    const sides = []
    if (!node.left) sides.push('left')
    if (!node.right) sides.push('right')
    return sides
  }, [treeParent, tree.nodes])

  const cycleNodeValueMode = () => {
    setNodeValueMode((previous) => {
      const currentIndex = NODE_VALUE_MODES.indexOf(previous)
      const nextIndex = (currentIndex + 1) % NODE_VALUE_MODES.length
      return NODE_VALUE_MODES[nextIndex]
    })
  }

  const resetExecution = () => {
    setSteps([])
    playback.reset()
  }

  const runSelectedAlgorithm = () => {
    let generatedSteps = []

    if (mode === 'graph') {
      if (algorithm === 'BFS') {
        generatedSteps = bfsSteps(graph, startNode, targetNode || null)
      }
      if (algorithm === 'DFS') {
        generatedSteps = dfsSteps(graph, startNode)
      }
      if (algorithm === 'Dijkstra') {
        generatedSteps = dijkstraSteps(graph, startNode, targetNode || null)
      }
    }

    if (mode === 'tree') {
      if (algorithm === 'Inorder') generatedSteps = inorderSteps(tree)
      if (algorithm === 'Preorder') generatedSteps = preorderSteps(tree)
      if (algorithm === 'Postorder') generatedSteps = postorderSteps(tree)
    }

    setSteps(generatedSteps)
    playback.setIsPlaying(false)
    playback.setStepIndex(0)
  }

  const clearGraph = () => {
    setGraph({
      directed: false,
      weighted: true,
      gridMode: false,
      nextNodeId: 0,
      nodes: [],
      edges: [],
    })
    setStartNode('')
    setTargetNode('')
    resetExecution()
  }

  const clearTree = () => {
    setTree({
      nextNodeId: 1,
      rootId: null,
      nodes: {},
    })
    resetExecution()
  }

  const saveGraph = () => {
    window.localStorage.setItem('graphify_saved_graph', JSON.stringify(graph))
  }

  const loadGraph = () => {
    const raw = window.localStorage.getItem('graphify_saved_graph')
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      setGraph(parsed)
      resetExecution()
    } catch {
      // Ignore invalid local cache payloads.
    }
  }

  const handleGraphCanvasClick = (x, y) => {
    if (graphTool === 'add-node') {
      setGraph((previous) => addGraphNode(previous, x, y, graphNodeValue))
      resetExecution()
    }
  }

  const handleGraphNodeClick = (nodeId) => {
    if (graphTool === 'delete') {
      setGraph((previous) => removeGraphNode(previous, nodeId))
      if (startNode === nodeId) setStartNode('')
      if (targetNode === nodeId) setTargetNode('')
      resetExecution()
    }
  }

  const handleGraphNodeRightClick = (nodeId) => {
    setGraph((previous) => removeGraphNode(previous, nodeId))
    resetExecution()
  }

  const handleEdgeClick = (edgeId) => {
    if (graphTool === 'delete') {
      setGraph((previous) => removeGraphEdge(previous, edgeId))
      resetExecution()
    }
  }

  const openEdgeModal = () => {
    if (sortedGraphNodeIds.length === 0) return
    const from = sortedGraphNodeIds[0]
    const to = sortedGraphNodeIds[1] || sortedGraphNodeIds[0]
    setEdgeFrom(from)
    setEdgeTo(to)
    setEdgeDirection(graph.directed ? 'directed' : 'undirected')
    setEdgeUseWeight(graph.weighted)
    setEdgeWeightInput(1)
    setShowEdgeModal(true)
  }

  const openDeleteEdgeModal = () => {
    if (graphEdgeOptions.length === 0) return
    setEdgeToDelete(graphEdgeOptions[0].id)
    setShowDeleteEdgeModal(true)
  }

  const submitEdgeModal = () => {
    if (!edgeFrom || !edgeTo || edgeFrom === edgeTo) return

    setGraph((previous) =>
      addGraphEdge(
        {
          ...previous,
          directed: edgeDirection === 'directed',
          weighted: edgeUseWeight,
        },
        edgeFrom,
        edgeTo,
        edgeUseWeight ? Number(edgeWeightInput) || 1 : 1,
      ),
    )

    setShowEdgeModal(false)
    resetExecution()
  }

  const submitDeleteEdgeModal = () => {
    if (!edgeToDelete) return
    setGraph((previous) => removeGraphEdge(previous, edgeToDelete))
    setShowDeleteEdgeModal(false)
    resetExecution()
  }

  const openTreeAddModal = () => {
    const parent = eligibleTreeParentIds[0] || ''
    setTreeParent(parent)
    setTreeNodeColor('#14b8a6')
    setTreeNodeValue(nextNodeValueByMode(tree.nextNodeId, nodeValueMode))
    if (parent && tree.nodes[parent]) {
      const parentNode = tree.nodes[parent]
      setTreeSide(parentNode.left ? 'right' : 'left')
    } else {
      setTreeSide('left')
    }
    setShowTreeAddModal(true)
  }

  const submitTreeAddModal = () => {
    setTree((previous) => {
      const newNodeId = String(previous.nextNodeId)
      const withNode = addTreeNode(previous, treeNodeValue || newNodeId, treeNodeColor)

      if (!treeParent || !withNode.nodes[treeParent]) {
        return withNode
      }

      const parentNode = withNode.nodes[treeParent]
      const side =
        (treeSide === 'left' && !parentNode.left) || (treeSide === 'right' && !parentNode.right)
          ? treeSide
          : !parentNode.left
            ? 'left'
            : !parentNode.right
              ? 'right'
              : null

      if (!side) {
        return withNode
      }

      return {
        ...withNode,
        nodes: {
          ...withNode.nodes,
          [treeParent]: {
            ...parentNode,
            [side]: newNodeId,
          },
        },
      }
    })
    setShowTreeAddModal(false)
    resetExecution()
  }

  const openTreeDeleteModal = () => {
    if (sortedTreeNodeIds.length === 0) return
    setTreeNodeToDelete(sortedTreeNodeIds[0])
    setShowTreeDeleteModal(true)
  }

  const submitTreeDeleteModal = () => {
    if (!treeNodeToDelete) return
    setTree((previous) => removeTreeNode(previous, treeNodeToDelete))
    setShowTreeDeleteModal(false)
    resetExecution()
  }

  const toggleCanvasFullscreen = async () => {
    if (!canvasShellRef.current) return

    try {
      if (document.fullscreenElement === canvasShellRef.current) {
        await document.exitFullscreen()
      } else {
        await canvasShellRef.current.requestFullscreen()
      }
    } catch {
      // Ignore fullscreen API errors.
    }
  }

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsCanvasFullscreen(document.fullscreenElement === canvasShellRef.current)
    }

    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    if (!isResizingCanvas) return undefined

    const onPointerMove = (evt) => {
      const deltaY = evt.clientY - resizeStartRef.current.y
      const next = resizeStartRef.current.height + deltaY
      setCanvasHeight(Math.max(380, Math.min(920, next)))
    }

    const onPointerUp = () => setIsResizingCanvas(false)

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [isResizingCanvas])

  useEffect(() => {
    setGraphNodeValue(nextNodeValueByMode(graph.nextNodeId, nodeValueMode))
  }, [graph.nextNodeId, nodeValueMode])

  useEffect(() => {
    setTreeNodeValue(nextNodeValueByMode(tree.nextNodeId, nodeValueMode))
  }, [tree.nextNodeId, nodeValueMode])

  return (
    <div className="min-h-screen bg-grid px-4 py-6 text-slate-800 md:px-8">
      <header className="mx-auto mb-6 max-w-[1760px] rounded-2xl border border-cyan-200 bg-white/95 px-4 py-3 shadow-lg shadow-cyan-100 backdrop-blur md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={graphifyLogo} alt="Graphify logo" className="h-10 w-10 rounded-xl" />
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900 md:text-xl">Graphify</p>
              <p className="text-xs uppercase tracking-[0.18em] text-cyan-700">Algorithm Visualizer</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
          {PAGES.map((item) => (
            <button
              key={item}
              className={`chip ${page === item ? 'chip-active' : ''}`}
              onClick={() => setPage(item)}
            >
              {item === 'visualization' ? 'Visualization' : 'Code Viewer'}
            </button>
          ))}
          </div>
        </div>
      </header>

      {page === 'visualization' && (
        <main className="mx-auto grid max-w-[1760px] gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200">
              <div className="flex flex-wrap items-end gap-3">
                <label className="field">
                  <span>Mode</span>
                  <select
                    value={mode}
                    onChange={(evt) => {
                      const nextMode = evt.target.value
                      setMode(nextMode)
                      setAlgorithm(nextMode === 'graph' ? 'BFS' : 'Inorder')
                      resetExecution()
                    }}
                  >
                    <option value="graph">Graph</option>
                    <option value="tree">Tree</option>
                  </select>
                </label>

                <label className="field">
                  <span>Algorithm</span>
                  <select value={algorithm} onChange={(evt) => setAlgorithm(evt.target.value)}>
                    {algorithmChoices.map((choice) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </select>
                </label>

                {mode === 'graph' && (
                  <>
                    <label className="field field-compact">
                      <span>Start</span>
                      <select value={startNode} onChange={(evt) => setStartNode(evt.target.value)}>
                        <option value="">None</option>
                        {sortedGraphNodeIds.map((id) => (
                          <option key={id} value={id}>
                            {graphNodeOptionLabel(id)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field field-compact">
                      <span>Target</span>
                      <select value={targetNode} onChange={(evt) => setTargetNode(evt.target.value)}>
                        <option value="">None</option>
                        {sortedGraphNodeIds.map((id) => (
                          <option key={id} value={id}>
                            {graphNodeOptionLabel(id)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field field-compact">
                      <span>Node Value</span>
                      <input
                        type="text"
                        value={graphNodeValue}
                        maxLength={6}
                        readOnly
                      />
                    </label>
                  </>
                )}

                <button className="cta-btn" onClick={runSelectedAlgorithm}>
                  Generate Steps
                </button>
              </div>

              {mode === 'graph' && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <button
                      className={`chip inline-flex h-11 w-11 items-center justify-center p-0 ${graphTool === 'add-node' ? 'chip-active' : ''}`}
                      onClick={() => setGraphTool('add-node')}
                      title="Add node"
                      aria-label="Add node"
                    >
                      <PlusCircle size={20} />
                    </button>
                    <button
                      className="chip inline-flex h-11 w-11 items-center justify-center p-0"
                      onClick={openEdgeModal}
                      title="Add edge"
                      aria-label="Add edge"
                    >
                      <GitBranchPlus size={20} />
                    </button>
                    <button
                      className={`chip inline-flex h-11 w-11 items-center justify-center p-0 ${graphTool === 'delete' ? 'chip-active' : ''}`}
                      onClick={() => setGraphTool('delete')}
                      title="Delete mode"
                      aria-label="Delete mode"
                    >
                      <CircleMinus size={20} />
                    </button>
                    <button className="chip" onClick={openDeleteEdgeModal}>
                      Delete Edge
                    </button>

                    <button
                      className="chip"
                      onClick={() => {
                        const randomized = randomizeGraph()
                        setGraph(randomized)
                        setStartNode('0')
                        setTargetNode('4')
                        resetExecution()
                      }}
                    >
                      Random
                    </button>

                    <button className="chip" onClick={clearGraph}>
                      Clear
                    </button>

                    <button className="chip" onClick={saveGraph}>
                      Save
                    </button>

                    <button className="chip" onClick={loadGraph}>
                      Load
                    </button>

                    <button
                      type="button"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-cyan-400 bg-cyan-50 text-lg font-semibold text-cyan-800"
                      onClick={cycleNodeValueMode}
                      aria-label="Cycle value mode"
                      title="Cycle value mode"
                    >
                      {modeToken(nodeValueMode)}
                    </button>
                  </div>

                </div>
              )}

              {mode === 'graph' && showEdgeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
                  <div className="w-full max-w-md rounded-2xl border border-cyan-200 bg-white p-4 shadow-2xl">
                    <p className="text-sm font-semibold text-slate-800">Add Edge</p>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <label className="field field-compact min-w-0">
                        <span>From</span>
                        <select value={edgeFrom} onChange={(evt) => setEdgeFrom(evt.target.value)}>
                          {sortedGraphNodeIds.map((id) => (
                            <option key={id} value={id}>
                              {graphNodeOptionLabel(id)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>To</span>
                        <select value={edgeTo} onChange={(evt) => setEdgeTo(evt.target.value)}>
                          {sortedGraphNodeIds.map((id) => (
                            <option key={id} value={id}>
                              {graphNodeOptionLabel(id)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Type</span>
                        <select value={edgeDirection} onChange={(evt) => setEdgeDirection(evt.target.value)}>
                          <option value="undirected">Undirected</option>
                          <option value="directed">Directed</option>
                        </select>
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Weighted</span>
                        <select
                          value={edgeUseWeight ? 'yes' : 'no'}
                          onChange={(evt) => setEdgeUseWeight(evt.target.value === 'yes')}
                        >
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </label>

                      {edgeUseWeight && (
                        <label className="field field-compact min-w-0">
                          <span>Weight</span>
                          <input
                            type="number"
                            min="1"
                            max="99"
                            value={edgeWeightInput}
                            onChange={(evt) => setEdgeWeightInput(evt.target.value)}
                          />
                        </label>
                      )}
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button className="chip" onClick={() => setShowEdgeModal(false)}>
                        Cancel
                      </button>
                      <button className="cta-btn" onClick={submitEdgeModal}>
                        Create
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {mode === 'graph' && showDeleteEdgeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
                  <div className="w-full max-w-md rounded-2xl border border-cyan-200 bg-white p-4 shadow-2xl">
                    <p className="text-sm font-semibold text-slate-800">Delete Edge</p>

                    <div className="mt-3 grid grid-cols-1 gap-3">
                      <label className="field field-compact min-w-0">
                        <span>Edge</span>
                        <select value={edgeToDelete} onChange={(evt) => setEdgeToDelete(evt.target.value)}>
                          {graphEdgeOptions.map((edge) => (
                            <option key={edge.id} value={edge.id}>
                              {edge.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button className="chip" onClick={() => setShowDeleteEdgeModal(false)}>
                        Cancel
                      </button>
                      <button className="cta-btn" onClick={submitDeleteEdgeModal}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {mode === 'tree' && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <button
                      className="chip inline-flex h-11 w-11 items-center justify-center p-0"
                      title="Add node"
                      aria-label="Add node"
                      onClick={openTreeAddModal}
                    >
                      <PlusCircle size={20} />
                    </button>

                    <button
                      className="chip inline-flex h-11 w-11 items-center justify-center p-0"
                      title="Delete node"
                      aria-label="Delete node"
                      onClick={openTreeDeleteModal}
                    >
                      <CircleMinus size={20} />
                    </button>

                    <button className="chip" onClick={clearTree}>
                      Clear
                    </button>
                  </div>

                </div>
              )}

              {mode === 'tree' && showTreeAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
                  <div className="w-full max-w-md rounded-2xl border border-cyan-200 bg-white p-4 shadow-2xl">
                    <p className="text-sm font-semibold text-slate-800">Add Tree Node</p>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <label className="field field-compact min-w-0">
                        <span>Value</span>
                        <input
                          type="text"
                          maxLength={10}
                          value={treeNodeValue}
                          readOnly
                        />
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Value Mode</span>
                        <button
                          type="button"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-cyan-400 bg-cyan-50 text-lg font-semibold text-cyan-800"
                          onClick={cycleNodeValueMode}
                          aria-label="Cycle value mode"
                          title="Cycle value mode"
                        >
                          {modeToken(nodeValueMode)}
                        </button>
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Parent</span>
                        <select value={treeParent} onChange={(evt) => setTreeParent(evt.target.value)}>
                          {!tree.rootId && <option value="">None</option>}
                          {eligibleTreeParentIds.map((id) => (
                            <option key={id} value={id}>
                              {id}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Color</span>
                        <button
                          type="button"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-300"
                          onClick={() => treeColorInputRef.current?.click()}
                          aria-label="Pick node color"
                          title="Pick node color"
                        >
                          <span
                            className="h-6 w-6 rounded-full border border-white/80"
                            style={{ backgroundColor: treeNodeColor }}
                          />
                        </button>
                        <input
                          ref={treeColorInputRef}
                          type="color"
                          value={treeNodeColor}
                          onChange={(evt) => setTreeNodeColor(evt.target.value)}
                          className="sr-only"
                        />
                      </label>

                      <label className="field field-compact min-w-0">
                        <span>Side</span>
                        <select value={treeSide} onChange={(evt) => setTreeSide(evt.target.value)}>
                          {availableTreeSides.map((side) => (
                            <option key={side} value={side}>
                              {side === 'left' ? 'Left' : 'Right'}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button className="chip" onClick={() => setShowTreeAddModal(false)}>
                        Cancel
                      </button>
                      <button className="cta-btn" onClick={submitTreeAddModal}>
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {mode === 'tree' && showTreeDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
                  <div className="w-full max-w-md rounded-2xl border border-cyan-200 bg-white p-4 shadow-2xl">
                    <p className="text-sm font-semibold text-slate-800">Delete Tree Node</p>

                    <div className="mt-3 grid grid-cols-1 gap-3">
                      <label className="field field-compact min-w-0">
                        <span>Node</span>
                        <select value={treeNodeToDelete} onChange={(evt) => setTreeNodeToDelete(evt.target.value)}>
                          {sortedTreeNodeIds.map((id) => (
                            <option key={id} value={id}>
                              {id}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button className="chip" onClick={() => setShowTreeDeleteModal(false)}>
                        Cancel
                      </button>
                      <button className="cta-btn" onClick={submitTreeDeleteModal}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>

            <div
              ref={canvasShellRef}
              className="canvas-shell relative overflow-hidden"
              style={{ height: isCanvasFullscreen ? '100vh' : `${canvasHeight}px` }}
            >
              <div className="mb-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div />

                {!isCanvasFullscreen ? (
                  <ControlPanel
                    isPlaying={playback.isPlaying}
                    setIsPlaying={playback.setIsPlaying}
                    stepBackward={playback.stepBackward}
                    stepForward={playback.stepForward}
                    reset={playback.reset}
                    speed={playback.speed}
                    setSpeed={playback.setSpeed}
                    stepIndex={playback.stepIndex}
                    totalSteps={playback.totalSteps}
                  />
                ) : (
                  <div />
                )}

                <div className="flex justify-end">
                  <button
                    className="chip inline-flex h-9 w-9 items-center justify-center p-0"
                    onClick={toggleCanvasFullscreen}
                    aria-label={isCanvasFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    title={isCanvasFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  >
                    {isCanvasFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                </div>
              </div>

              <div className="h-[calc(100%-56px)] min-h-0">
                {mode === 'graph' ? (
                  <GraphCanvas
                    graph={graph}
                    playbackState={playback.playbackState}
                    currentStep={currentStep}
                    selectedStartNode={startNode}
                    selectedTargetNode={targetNode}
                    onCanvasClick={handleGraphCanvasClick}
                    onNodeClick={handleGraphNodeClick}
                    onNodeRightClick={handleGraphNodeRightClick}
                    onEdgeClick={handleEdgeClick}
                    onNodeMove={(nodeId, x, y) => {
                      setGraph((previous) => moveGraphNode(previous, nodeId, x, y))
                    }}
                  />
                ) : (
                  <TreeCanvas
                    tree={tree}
                    playbackState={playback.playbackState}
                    currentStep={currentStep}
                  />
                )}
              </div>

              {isCanvasFullscreen && (
                <>
                  <div className="pointer-events-none absolute inset-y-0 right-0 z-30 flex w-[360px] max-w-[46vw] items-start p-3">
                    <div className="pointer-events-auto max-h-full w-full overflow-auto rounded-2xl bg-white/95 p-2 shadow-xl shadow-slate-900/20 backdrop-blur">
                      <Sidebar
                        algorithm={algorithm}
                        currentStep={currentStep}
                        playbackState={playback.playbackState}
                        steps={steps}
                        graph={graph}
                      />
                    </div>
                  </div>

                  <div className="pointer-events-none absolute bottom-4 left-1/2 z-30 w-full max-w-[1080px] -translate-x-1/2 px-4">
                    <div className="pointer-events-auto mx-auto max-w-fit rounded-2xl border border-slate-200/80 bg-white/95 px-2.5 py-1.5 shadow-xl shadow-slate-900/20 backdrop-blur">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <button
                          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
                          onClick={playback.stepBackward}
                          disabled={playback.stepIndex <= 0}
                          aria-label="Previous step"
                          title="Previous step"
                        >
                          <SkipBack size={16} />
                        </button>

                        <button
                          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
                          onClick={() => playback.setIsPlaying((value) => !value)}
                          disabled={playback.totalSteps === 0}
                          aria-label={playback.isPlaying ? 'Pause' : 'Play'}
                          title={playback.isPlaying ? 'Pause' : 'Play'}
                        >
                          {playback.isPlaying ? <Pause size={16} /> : <Play size={16} />}
                        </button>

                        <button
                          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
                          onClick={playback.stepForward}
                          disabled={playback.stepIndex >= playback.totalSteps}
                          aria-label="Next step"
                          title="Next step"
                        >
                          <SkipForward size={16} />
                        </button>

                        <button
                          className="chip inline-flex h-9 w-9 items-center justify-center p-0"
                          onClick={playback.reset}
                          aria-label="Reset"
                          title="Reset"
                        >
                          <RotateCcw size={16} />
                        </button>

                        <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">
                          {playback.stepIndex}/{playback.totalSteps}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {!isCanvasFullscreen && (
                <div
                  className="resize-hotspot"
                  onPointerDown={(evt) => {
                    resizeStartRef.current = { y: evt.clientY, height: canvasHeight }
                    setIsResizingCanvas(true)
                  }}
                  aria-hidden="true"
                />
              )}
            </div>
          </section>

          <Sidebar
            algorithm={algorithm}
            currentStep={currentStep}
            playbackState={playback.playbackState}
            steps={steps}
            graph={graph}
            nodeLabelById={graphNodeLabelById}
            nodeLabelById={graphNodeLabelById}
          />
        </main>
      )}

      {page === 'code' && (
        <main className="mx-auto max-w-[1760px]">
          <CodeSnippetPage initialAlgorithm={algorithm} currentStepDescription={currentStepDescription} />
        </main>
      )}
    </div>
  )
}

export default App
