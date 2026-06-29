export function createInitialGraph() {
  return {
    directed: false,
    weighted: false,
    gridMode: false,
    nextNodeId: 5,
    nodes: [
      { id: '0', value: '0', x: 120, y: 100 },
      { id: '1', value: '1', x: 310, y: 80 },
      { id: '2', value: '2', x: 520, y: 130 },
      { id: '3', value: '3', x: 210, y: 260 },
      { id: '4', value: '4', x: 430, y: 280 },
    ],
    edges: [
      { id: 'e1', from: '0', to: '1', weight: 2 },
      { id: 'e2', from: '1', to: '2', weight: 4 },
      { id: 'e3', from: '0', to: '3', weight: 1 },
      { id: 'e4', from: '3', to: '4', weight: 3 },
      { id: 'e5', from: '4', to: '2', weight: 2 },
    ],
  }
}

export function addGraphNode(graph, x, y, value) {
  const id = String(graph.nextNodeId)
  const trimmedValue = String(value ?? '').trim()
  const nodeValue = trimmedValue || id
  return {
    ...graph,
    nextNodeId: graph.nextNodeId + 1,
    nodes: [...graph.nodes, { id, value: nodeValue, x, y }],
  }
}

export function moveGraphNode(graph, nodeId, x, y) {
  return {
    ...graph,
    nodes: graph.nodes.map((node) =>
      node.id === nodeId ? { ...node, x, y } : node,
    ),
  }
}

export function removeGraphNode(graph, nodeId) {
  return {
    ...graph,
    nodes: graph.nodes.filter((node) => node.id !== nodeId),
    edges: graph.edges.filter((edge) => edge.from !== nodeId && edge.to !== nodeId),
  }
}

export function addGraphEdge(graph, from, to, weight = 1) {
  if (!from || !to || from === to) {
    return graph
  }

  const exists = graph.edges.some(
    (edge) =>
      (edge.from === from && edge.to === to) ||
      (!graph.directed && edge.from === to && edge.to === from),
  )

  if (exists) {
    return graph
  }

  const edgeId = `e${Date.now()}_${Math.floor(Math.random() * 999)}`
  return {
    ...graph,
    edges: [...graph.edges, { id: edgeId, from, to, weight }],
  }
}

export function removeGraphEdge(graph, edgeId) {
  return {
    ...graph,
    edges: graph.edges.filter((edge) => edge.id !== edgeId),
  }
}

export function randomizeGraph(nodeCount = 8, edgeDensity = 0.32) {
  const nodes = []
  for (let i = 0; i < nodeCount; i += 1) {
    nodes.push({
      id: String(i),
      value: String(i),
      x: 100 + Math.random() * 600,
      y: 70 + Math.random() * 350,
    })
  }

  const edges = []
  for (let i = 0; i < nodeCount; i += 1) {
    for (let j = i + 1; j < nodeCount; j += 1) {
      if (Math.random() < edgeDensity) {
        edges.push({
          id: `e${i}_${j}`,
          from: String(i),
          to: String(j),
          weight: 1 + Math.floor(Math.random() * 9),
        })
      }
    }
  }

  return {
    directed: false,
    weighted: true,
    gridMode: false,
    nextNodeId: nodeCount,
    nodes,
    edges,
  }
}

export function generateGridGraph(size = 5) {
  const nodes = []
  const edges = []
  let idCounter = 1

  const spacing = 80
  const startX = 90
  const startY = 80

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      nodes.push({
        id: String(idCounter),
        value: String(idCounter),
        x: startX + col * spacing,
        y: startY + row * spacing,
      })
      idCounter += 1
    }
  }

  const nodeIdAt = (row, col) => String(row * size + col + 1)

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (col + 1 < size) {
        edges.push({
          id: `e_h_${row}_${col}`,
          from: nodeIdAt(row, col),
          to: nodeIdAt(row, col + 1),
          weight: 1,
        })
      }
      if (row + 1 < size) {
        edges.push({
          id: `e_v_${row}_${col}`,
          from: nodeIdAt(row, col),
          to: nodeIdAt(row + 1, col),
          weight: 1,
        })
      }
    }
  }

  return {
    directed: false,
    weighted: false,
    gridMode: true,
    nextNodeId: idCounter,
    nodes,
    edges,
  }
}

export function graphToAdjacency(graph) {
  const adjacency = new Map()

  graph.nodes.forEach((node) => {
    adjacency.set(node.id, [])
  })

  graph.edges.forEach((edge) => {
    adjacency.get(edge.from)?.push({
      to: edge.to,
      weight: graph.weighted ? Number(edge.weight || 1) : 1,
      edgeId: edge.id,
    })

    if (!graph.directed) {
      adjacency.get(edge.to)?.push({
        to: edge.from,
        weight: graph.weighted ? Number(edge.weight || 1) : 1,
        edgeId: edge.id,
      })
    }
  })

  adjacency.forEach((neighbors) => {
    neighbors.sort((a, b) => Number(a.to) - Number(b.to))
  })

  return adjacency
}
