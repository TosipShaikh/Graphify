export function derivePlaybackState(steps, currentStepIndex) {
  const visited = new Set()
  const activeEdges = new Set()
  const returnEdges = new Set()
  const backtracked = new Set()
  const queue = []
  const stack = []
  const priorityQueue = []
  const distances = {}
  const parents = {}
  const order = []
  let progressivePath = []
  let shortestPath = []

  const buildPathFromParents = (nodeId) => {
    if (!nodeId) return []
    const path = []
    const seen = new Set()
    let cursor = nodeId

    while (cursor && !seen.has(cursor)) {
      path.push(cursor)
      seen.add(cursor)
      cursor = parents[cursor]
    }

    return path.reverse()
  }

  for (let i = 0; i < currentStepIndex; i += 1) {
    const step = steps[i]
    if (!step) continue

    if (step.type === 'init-distances') {
      Object.assign(distances, step.distances)
    }

    if (step.type === 'visit') {
      visited.add(step.node)
      order.push(step.node)
    }

    if (step.type === 'edge') {
      activeEdges.add(`${step.from}->${step.to}`)
      activeEdges.add(`${step.to}->${step.from}`)
    }

    if (step.type === 'backtrack') {
      returnEdges.add(`${step.from}->${step.to}`)
      backtracked.add(step.from)
    }

    if (step.type === 'enqueue') {
      queue.push(step.node)
    }

    if (step.type === 'dequeue') {
      const index = queue.indexOf(step.node)
      if (index >= 0) queue.splice(index, 1)
    }

    if (step.type === 'push') {
      stack.push(step.node)
    }

    if (step.type === 'pop') {
      const index = stack.lastIndexOf(step.node)
      if (index >= 0) stack.splice(index, 1)
    }

    if (step.type === 'relax') {
      distances[step.to] = step.distance
      distances[step.from] = distances[step.from] ?? 0
      parents[step.to] = step.from
      progressivePath = buildPathFromParents(step.to)
    }

    if (step.type === 'pq-enqueue') {
      priorityQueue.push({ node: step.node, distance: step.distance })
    }

    if (step.type === 'pq-dequeue') {
      const index = priorityQueue.findIndex(
        (item) => item.node === step.node && item.distance === step.distance,
      )
      if (index >= 0) {
        priorityQueue.splice(index, 1)
      }
    }

    if (step.type === 'path') {
      shortestPath = [...step.nodes]
    }
  }

  return {
    visited,
    activeEdges,
    returnEdges,
    backtracked,
    queue,
    stack,
    priorityQueue,
    distances,
    parents,
    order,
    progressivePath,
    shortestPath,
  }
}
