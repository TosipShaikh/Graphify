export function createInitialTree() {
  return {
    nextNodeId: 8,
    rootId: '1',
    nodes: {
      '1': { id: '1', value: '1', color: '#14b8a6', left: '2', right: '3' },
      '2': { id: '2', value: '2', color: '#14b8a6', left: '4', right: '5' },
      '3': { id: '3', value: '3', color: '#14b8a6', left: '6', right: '7' },
      '4': { id: '4', value: '4', color: '#14b8a6', left: null, right: null },
      '5': { id: '5', value: '5', color: '#14b8a6', left: null, right: null },
      '6': { id: '6', value: '6', color: '#14b8a6', left: null, right: null },
      '7': { id: '7', value: '7', color: '#14b8a6', left: null, right: null },
    },
  }
}

export function addTreeNode(tree, value, color = '#14b8a6') {
  const id = String(tree.nextNodeId)
  const trimmedValue = String(value ?? '').trim()
  const nodeValue = trimmedValue || id
  const nodeColor = /^#([0-9a-fA-F]{6})$/.test(String(color)) ? String(color) : '#14b8a6'
  return {
    ...tree,
    nextNodeId: tree.nextNodeId + 1,
    nodes: {
      ...tree.nodes,
      [id]: { id, value: nodeValue, color: nodeColor, left: null, right: null },
    },
    rootId: tree.rootId || id,
  }
}

export function connectTreeNode(tree, parentId, childId, side) {
  if (!tree.nodes[parentId] || !tree.nodes[childId] || parentId === childId) {
    return tree
  }

  const childInUse = Object.values(tree.nodes).some(
    (node) => node.left === childId || node.right === childId,
  )

  if (childInUse) {
    return tree
  }

  return {
    ...tree,
    nodes: {
      ...tree.nodes,
      [parentId]: {
        ...tree.nodes[parentId],
        [side]: childId,
      },
    },
  }
}

export function removeTreeNode(tree, nodeId) {
  if (!tree.nodes[nodeId]) {
    return tree
  }

  const nextNodes = { ...tree.nodes }
  delete nextNodes[nodeId]

  Object.keys(nextNodes).forEach((id) => {
    if (nextNodes[id].left === nodeId) {
      nextNodes[id] = { ...nextNodes[id], left: null }
    }
    if (nextNodes[id].right === nodeId) {
      nextNodes[id] = { ...nextNodes[id], right: null }
    }
  })

  const nextRoot = tree.rootId === nodeId ? Object.keys(nextNodes)[0] || null : tree.rootId

  return {
    ...tree,
    rootId: nextRoot,
    nodes: nextNodes,
  }
}

export function layoutTree(tree, width = 760, levelGap = 90) {
  const positionedNodes = []
  const links = []

  if (!tree.rootId || !tree.nodes[tree.rootId]) {
    return { positionedNodes, links }
  }

  const place = (id, depth, leftBound, rightBound) => {
    const node = tree.nodes[id]
    if (!node) {
      return
    }

    const x = (leftBound + rightBound) / 2
    const y = 70 + depth * levelGap

    positionedNodes.push({ id: node.id, value: node.value, color: node.color, x, y })

    if (node.left) {
      links.push({ from: node.id, to: node.left, side: 'left' })
      place(node.left, depth + 1, leftBound, x)
    }

    if (node.right) {
      links.push({ from: node.id, to: node.right, side: 'right' })
      place(node.right, depth + 1, x, rightBound)
    }
  }

  place(tree.rootId, 0, 40, width - 40)
  return { positionedNodes, links }
}
