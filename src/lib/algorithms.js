import { graphToAdjacency } from './graphModel'

function edgeStep(from, to) {
  return {
    type: 'edge',
    from,
    to,
    description: `Traverse edge ${from} -> ${to}.`,
  }
}

export function bfsSteps(graph, startNode, targetNode = null) {
  if (!startNode) return []
  const steps = []
  const adjacency = graphToAdjacency(graph)
  const visited = new Set([startNode])
  const parent = new Map()
  const queue = [startNode]

  steps.push({
    type: 'enqueue',
    node: startNode,
    queue: [...queue],
    description: `Enqueue node ${startNode}.`,
  })

  while (queue.length > 0) {
    const node = queue.shift()
    steps.push({
      type: 'dequeue',
      node,
      queue: [...queue],
      description: `Dequeue node ${node}.`,
    })
    steps.push({ type: 'visit', node, description: `Visit node ${node}.` })

    if (targetNode && node === targetNode) {
      break
    }

    const neighbors = adjacency.get(node) || []
    neighbors.forEach((next) => {
      steps.push(edgeStep(node, next.to))
      if (!visited.has(next.to)) {
        visited.add(next.to)
        parent.set(next.to, node)
        queue.push(next.to)
        steps.push({
          type: 'enqueue',
          node: next.to,
          queue: [...queue],
          description: `Enqueue node ${next.to}.`,
        })
      }
    })
  }

  if (targetNode && visited.has(targetNode)) {
    const path = []
    let cursor = targetNode
    while (cursor) {
      path.push(cursor)
      cursor = parent.get(cursor)
    }
    path.reverse()
    steps.push({ type: 'path', nodes: path, description: `Shortest path: ${path.join(' -> ')}.` })
  }

  return steps
}

export function dfsSteps(graph, startNode) {
  if (!startNode) return []
  const steps = []
  const adjacency = graphToAdjacency(graph)
  const visited = new Set()

  const visit = (node, parent = null) => {
    visited.add(node)
    steps.push({ type: 'push', node, description: `Push node ${node} to stack.` })
    steps.push({ type: 'visit', node, from: parent, description: `Visit node ${node}.` })

    ;(adjacency.get(node) || []).forEach((next) => {
      steps.push(edgeStep(node, next.to))
      if (!visited.has(next.to)) {
        visit(next.to, node)
        // Explicit return step makes DFS backtracking visible in the animation.
        steps.push({
          type: 'backtrack',
          from: next.to,
          to: node,
          description: `Backtrack from node ${next.to} to node ${node}.`,
        })
      }
    })

    steps.push({ type: 'pop', node, description: `Pop node ${node} from stack.` })
  }

  visit(startNode)
  return steps
}

export function dijkstraSteps(graph, startNode, targetNode = null) {
  if (!startNode) return []
  const steps = []
  const adjacency = graphToAdjacency(graph)

  const distances = new Map()
  const previous = new Map()
  const visited = new Set()

  graph.nodes.forEach((node) => {
    distances.set(node.id, Number.POSITIVE_INFINITY)
  })
  distances.set(startNode, 0)

  steps.push({
    type: 'init-distances',
    distances: Object.fromEntries(distances.entries()),
    description: `Initialize distances: start node ${startNode} = 0, others = infinity.`,
  })
  steps.push({
    type: 'pq-enqueue',
    node: startNode,
    distance: 0,
    description: `Priority queue: enqueue node ${startNode} with priority 0.`,
  })

  while (visited.size < graph.nodes.length) {
    let current = null
    let bestDistance = Number.POSITIVE_INFINITY

    distances.forEach((distance, nodeId) => {
      if (!visited.has(nodeId) && distance < bestDistance) {
        bestDistance = distance
        current = nodeId
      }
    })

    if (!current || bestDistance === Number.POSITIVE_INFINITY) {
      break
    }

    visited.add(current)
    steps.push({
      type: 'pq-dequeue',
      node: current,
      distance: bestDistance,
      description: `Priority queue: dequeue node ${current} with priority ${bestDistance}.`,
    })
    steps.push({ type: 'visit', node: current, description: `Visit node ${current}.` })

    if (targetNode && current === targetNode) {
      break
    }

    ;(adjacency.get(current) || []).forEach((next) => {
      if (visited.has(next.to)) return

      steps.push(edgeStep(current, next.to))
      const candidate = distances.get(current) + next.weight

      if (candidate < distances.get(next.to)) {
        distances.set(next.to, candidate)
        previous.set(next.to, current)
        steps.push({
          type: 'relax',
          from: current,
          to: next.to,
          distance: candidate,
          distances: Object.fromEntries(distances.entries()),
          description: `Relax edge ${current} -> ${next.to}; new distance is ${candidate}.`,
        })
        steps.push({
          type: 'pq-enqueue',
          node: next.to,
          distance: candidate,
          description: `Priority queue: enqueue node ${next.to} with priority ${candidate}.`,
        })
      }
    })
  }

  if (targetNode && distances.get(targetNode) < Number.POSITIVE_INFINITY) {
    const path = []
    let cursor = targetNode
    while (cursor) {
      path.push(cursor)
      cursor = previous.get(cursor)
    }
    path.reverse()
    steps.push({ type: 'path', nodes: path, description: `Shortest path: ${path.join(' -> ')}.` })
  }

  return steps
}

function buildTreeTraversal(tree, traversal) {
  const steps = []
  const nodes = tree.nodes

  const walk = (id) => {
    const node = nodes[id]
    if (!node) return

    if (traversal === 'preorder') {
      steps.push({ type: 'visit', node: id, description: `Visit node ${id}.` })
    }

    if (node.left) {
      steps.push(edgeStep(id, node.left))
      walk(node.left)
    }

    if (traversal === 'inorder') {
      steps.push({ type: 'visit', node: id, description: `Visit node ${id}.` })
    }

    if (node.right) {
      steps.push(edgeStep(id, node.right))
      walk(node.right)
    }

    if (traversal === 'postorder') {
      steps.push({ type: 'visit', node: id, description: `Visit node ${id}.` })
    }
  }

  if (tree.rootId) {
    walk(tree.rootId)
  }

  return steps
}

export function inorderSteps(tree) {
  return buildTreeTraversal(tree, 'inorder')
}

export function preorderSteps(tree) {
  return buildTreeTraversal(tree, 'preorder')
}

export function postorderSteps(tree) {
  return buildTreeTraversal(tree, 'postorder')
}
