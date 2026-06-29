function Badge({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}

function relabelText(text, nodeLabelById) {
  if (typeof text !== 'string' || !text) return text

  let result = text
  const ids = Object.keys(nodeLabelById).sort((a, b) => b.length - a.length)

  ids.forEach((id) => {
    const label = nodeLabelById[id]
    if (!label || label === id) return
    const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    result = result.replace(new RegExp(`\\b${escapedId}\\b`, 'g'), String(label))
  })

  return result
}

function mapValueWithLabels(value, nodeLabelById) {
  if (Array.isArray(value)) {
    return value.map((item) => mapValueWithLabels(item, nodeLabelById))
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, mapValueWithLabels(item, nodeLabelById)]),
    )
  }

  if (typeof value === 'string') {
    return nodeLabelById[value] || relabelText(value, nodeLabelById)
  }

  return value
}

function describeStep(step, labelNode, nodeLabelById) {
  if (!step) {
    return 'No step selected yet. Click Generate Steps and press Play.'
  }

  if (step.description) return relabelText(step.description, nodeLabelById)

  if (step.type === 'init-distances') return 'Initialized distance table.'
  if (step.type === 'visit') return `Visiting node ${labelNode(step.node)}.`
  if (step.type === 'edge') return `Traverse edge ${labelNode(step.from)} -> ${labelNode(step.to)}.`
  if (step.type === 'enqueue') return `Queue operation: added node ${labelNode(step.node)}.`
  if (step.type === 'dequeue') return `Queue operation: removed node ${labelNode(step.node)}.`
  if (step.type === 'push') return `Stack operation: pushed node ${labelNode(step.node)}.`
  if (step.type === 'pop') return `Stack operation: popped node ${labelNode(step.node)}.`
  if (step.type === 'pq-enqueue') return `Priority queue: enqueued node ${labelNode(step.node)}.`
  if (step.type === 'pq-dequeue') return `Priority queue: dequeued node ${labelNode(step.node)}.`
  if (step.type === 'backtrack') {
    return `Backtracking from node ${labelNode(step.from)} to node ${labelNode(step.to)}.`
  }
  if (step.type === 'relax') {
    return `Updated shortest distance to node ${labelNode(step.to)} via ${labelNode(step.from)} = ${step.distance}.`
  }
  if (step.type === 'path') return `Shortest path found: ${step.nodes.map(labelNode).join(' -> ')}.`

  return `Processing step type: ${step.type}.`
}

export default function Sidebar({ algorithm, currentStep, playbackState, steps, graph, nodeLabelById = {} }) {
  const labelNode = (nodeId) => {
    const key = String(nodeId ?? '')
    return nodeLabelById[key] || key
  }

  const formatNodeList = (values, separator = ', ') => values.map(labelNode).join(separator)

  const pathText = playbackState.shortestPath.length
    ? playbackState.shortestPath.map(labelNode).join(' -> ')
    : 'None yet'

  const explanation = describeStep(currentStep, labelNode, nodeLabelById)
  const displayedCurrentStep = currentStep ? mapValueWithLabels(currentStep, nodeLabelById) : null

  return (
    <aside className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <h3 className="text-lg font-semibold text-slate-800">Execution Insights</h3>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
        <p className="text-xs uppercase tracking-wide text-sky-600">What is happening now</p>
        <p className="mt-2 text-sm font-medium text-slate-700">{explanation}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Color Guide</p>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-700">
          <p><span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-500" /> Unvisited</p>
          <p><span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" /> Visited</p>
          <p><span className="inline-block h-2.5 w-2.5 rounded-full bg-pink-500" /> Backtracked</p>
          <p><span className="inline-block h-2.5 w-2.5 rounded-full bg-green-600" /> Shortest path</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Badge title="Algorithm" value={algorithm} />
        <Badge title="Visited" value={String(playbackState.visited.size)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Visited Nodes</p>
        <p className="mt-2 min-h-8 text-sm text-slate-700">
          {playbackState.order.length ? formatNodeList(playbackState.order) : 'Waiting...'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Traversal Order</p>
        <p className="mt-2 min-h-10 text-sm text-slate-700">
          {playbackState.order.length ? formatNodeList(playbackState.order, ' -> ') : 'Waiting...'}
        </p>
      </div>

      {(algorithm === 'Dijkstra' || graph.gridMode) && (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Distance Table</p>
          <div className="mt-2 max-h-36 overflow-auto text-sm text-slate-700">
            {Object.keys(playbackState.distances).length === 0 && <p>Waiting...</p>}
            {Object.entries(playbackState.distances).map(([node, dist]) => (
              <div key={node} className="flex items-center justify-between border-b border-slate-200 py-1">
                <span>Node {labelNode(node)}</span>
                <span>{Number.isFinite(dist) ? dist : '∞'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(algorithm === 'Dijkstra' || graph.gridMode) && (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Parent Tracking</p>
          <div className="mt-2 max-h-36 overflow-auto text-sm text-slate-700">
            {Object.keys(playbackState.parents).length === 0 && <p>Waiting...</p>}
            {Object.entries(playbackState.parents).map(([node, parent]) => (
              <div key={node} className="flex items-center justify-between border-b border-slate-200 py-1">
                <span>Node {labelNode(node)}</span>
                <span>{parent ? labelNode(parent) : parent}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Queue / Stack</p>
        <p className="mt-2 text-sm text-slate-700">
          Queue: {playbackState.queue.length ? formatNodeList(playbackState.queue) : 'empty'}
        </p>
        <p className="mt-1 text-sm text-slate-700">
          Stack: {playbackState.stack.length ? formatNodeList(playbackState.stack) : 'empty'}
        </p>
        <p className="mt-1 text-sm text-slate-700">
          Priority Queue:{' '}
          {playbackState.priorityQueue.length
            ? playbackState.priorityQueue
                .map((item) => `${labelNode(item.node)}(${item.distance})`)
                .join(', ')
            : 'empty'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Shortest Path</p>
        <p className="mt-2 text-sm text-emerald-700">{pathText}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Current Step Data</p>
        <pre className="mt-2 overflow-x-auto text-xs text-slate-700">
          {displayedCurrentStep ? JSON.stringify(displayedCurrentStep, null, 2) : 'No step selected'}
        </pre>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Timeline</p>
        <div className="mt-2 max-h-40 space-y-1 overflow-auto text-xs text-slate-600">
          {steps.length === 0 && <p>Run an algorithm to generate steps.</p>}
          {steps.map((step, index) => (
            <p key={`${step.type}_${index}`}>
              {index + 1}. {describeStep(step, labelNode, nodeLabelById)}
            </p>
          ))}
        </div>
      </div>
    </aside>
  )
}
