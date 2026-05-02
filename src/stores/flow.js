import { defineStore } from 'pinia'
import { ref, computed, nextTick } from 'vue'

export const NODE_TYPES = {
  START: {
    type: 'start',
    label: '开始',
    icon: 'VideoPlay',
    width: 100,
    height: 50,
    shape: 'oval',
    defaultColor: '#67c23a'
  },
  TASK: {
    type: 'task',
    label: '任务',
    icon: 'Operation',
    width: 140,
    height: 60,
    shape: 'rect',
    defaultColor: '#409eff'
  },
  DECISION: {
    type: 'decision',
    label: '判断',
    icon: 'Share',
    width: 100,
    height: 100,
    shape: 'diamond',
    defaultColor: '#e6a23c'
  },
  END: {
    type: 'end',
    label: '结束',
    icon: 'CircleClose',
    width: 100,
    height: 50,
    shape: 'oval',
    defaultColor: '#f56c6c'
  },
  NOTE: {
    type: 'note',
    label: '备注',
    icon: 'Document',
    width: 120,
    height: 80,
    shape: 'rect',
    defaultColor: '#909399'
  },
  PARALLEL: {
    type: 'parallel',
    label: '并行',
    icon: 'Grid',
    width: 80,
    height: 80,
    shape: 'diamond',
    defaultColor: '#909399'
  }
}

export const useFlowStore = defineStore('flow', () => {
  const nodes = ref([])
  const connections = ref([])
  const selectedNode = ref(null)
  const selectedConnection = ref(null)
  const history = ref([])
  const historyIndex = ref(-1)
  const maxHistory = ref(50)
  const isDrawingConnection = ref(false)
  const connectionStart = ref(null)
  const connectionEnd = ref({ x: 0, y: 0 })

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)

  let nodeIdCounter = 0
  let connectionIdCounter = 0

  function generateNodeId() {
    nodeIdCounter++
    return `node_${Date.now()}_${nodeIdCounter}`
  }

  function generateConnectionId() {
    connectionIdCounter++
    return `connection_${Date.now()}_${connectionIdCounter}`
  }

  function saveToHistory() {
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }

    const state = JSON.stringify({
      nodes: nodes.value,
      connections: connections.value
    })

    history.value.push(state)

    if (history.value.length > maxHistory.value) {
      history.value.shift()
    } else {
      historyIndex.value = history.value.length - 1
    }
  }

  function addNode(type, x, y) {
    const nodeType = NODE_TYPES[type.toUpperCase()]
    if (!nodeType) return

    const newNode = {
      id: generateNodeId(),
      type: nodeType.type,
      label: nodeType.label,
      x: x - nodeType.width / 2,
      y: y - nodeType.height / 2,
      width: nodeType.width,
      height: nodeType.height,
      shape: nodeType.shape,
      color: nodeType.defaultColor,
      note: ''
    }

    nodes.value.push(newNode)
    selectNode(newNode)
    saveToHistory()
    return newNode
  }

  function updateNode(id, updates) {
    const index = nodes.value.findIndex(n => n.id === id)
    if (index !== -1) {
      nodes.value[index] = { ...nodes.value[index], ...updates }
      if (selectedNode.value?.id === id) {
        selectedNode.value = nodes.value[index]
      }
    }
  }

  function moveNode(id, dx, dy) {
    const node = nodes.value.find(n => n.id === id)
    if (node) {
      node.x += dx
      node.y += dy
    }
  }

  function deleteNode(id) {
    nodes.value = nodes.value.filter(n => n.id !== id)
    connections.value = connections.value.filter(c => c.from !== id && c.to !== id)
    if (selectedNode.value?.id === id) {
      selectedNode.value = null
    }
    saveToHistory()
  }

  function selectNode(node) {
    selectedNode.value = node
    selectedConnection.value = null
  }

  function clearSelection() {
    selectedNode.value = null
    selectedConnection.value = null
  }

  function addConnection(from, to, label = '') {
    const exists = connections.value.some(c => c.from === from && c.to === to)
    if (exists) return

    const newConnection = {
      id: generateConnectionId(),
      from,
      to,
      label
    }

    connections.value.push(newConnection)
    saveToHistory()
    return newConnection
  }

  function deleteConnection(id) {
    connections.value = connections.value.filter(c => c.id !== id)
    if (selectedConnection.value?.id === id) {
      selectedConnection.value = null
    }
    saveToHistory()
  }

  function updateConnection(id, updates) {
    const index = connections.value.findIndex(c => c.id === id)
    if (index !== -1) {
      connections.value[index] = { ...connections.value[index], ...updates }
      if (selectedConnection.value?.id === id) {
        selectedConnection.value = connections.value[index]
      }
    }
  }

  function selectConnection(connection) {
    selectedConnection.value = connection
    selectedNode.value = null
  }

  function undo() {
    if (!canUndo.value) return

    historyIndex.value--
    const state = JSON.parse(history.value[historyIndex.value])
    nodes.value = JSON.parse(JSON.stringify(state.nodes))
    connections.value = JSON.parse(JSON.stringify(state.connections))
    selectedNode.value = null
    selectedConnection.value = null
  }

  function redo() {
    if (!canRedo.value) return

    historyIndex.value++
    const state = JSON.parse(history.value[historyIndex.value])
    nodes.value = JSON.parse(JSON.stringify(state.nodes))
    connections.value = JSON.parse(JSON.stringify(state.connections))
    selectedNode.value = null
    selectedConnection.value = null
  }

  function saveToHistoryAfterMove() {
    saveToHistory()
  }

  function exportData() {
    return {
      nodes: nodes.value,
      connections: connections.value,
      version: '1.0'
    }
  }

  function importData(data) {
    if (!data.nodes || !data.connections) {
      throw new Error('无效的数据格式')
    }

    nodes.value = JSON.parse(JSON.stringify(data.nodes))
    connections.value = JSON.parse(JSON.stringify(data.connections))
    selectedNode.value = null
    selectedConnection.value = null
    history.value = []
    historyIndex.value = -1
    saveToHistory()

    if (nodes.value.length > 0) {
      const maxId = Math.max(...nodes.value.map(n => {
        const match = n.id.match(/node_\d+_(\d+)/)
        return match ? parseInt(match[1]) : 0
      }))
      nodeIdCounter = maxId
    }

    if (connections.value.length > 0) {
      const maxId = Math.max(...connections.value.map(c => {
        const match = c.id.match(/connection_\d+_(\d+)/)
        return match ? parseInt(match[1]) : 0
      }))
      connectionIdCounter = maxId
    }
  }

  function clearAll() {
    nodes.value = []
    connections.value = []
    selectedNode.value = null
    selectedConnection.value = null
    saveToHistory()
  }

  function startDrawingConnection(nodeId, x, y) {
    isDrawingConnection.value = true
    connectionStart.value = { nodeId, x, y }
    connectionEnd.value = { x, y }
  }

  function updateDrawingConnection(x, y) {
    if (isDrawingConnection.value) {
      connectionEnd.value = { x, y }
    }
  }

  function finishDrawingConnection(targetNodeId) {
    if (isDrawingConnection.value && connectionStart.value && targetNodeId) {
      if (connectionStart.value.nodeId !== targetNodeId) {
        addConnection(connectionStart.value.nodeId, targetNodeId)
      }
    }
    cancelDrawingConnection()
  }

  function cancelDrawingConnection() {
    isDrawingConnection.value = false
    connectionStart.value = null
    connectionEnd.value = { x: 0, y: 0 }
  }

  function getNodeCenter(node) {
    return {
      x: node.x + node.width / 2,
      y: node.y + node.height / 2
    }
  }

  function getNodeConnectionPoint(fromNode, toNode) {
    const fromCenter = getNodeCenter(fromNode)
    const toCenter = getNodeCenter(toNode)

    const dx = toCenter.x - fromCenter.x
    const dy = toCenter.y - fromCenter.y

    let fromPoint
    let toPoint

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        fromPoint = { x: fromNode.x + fromNode.width, y: fromCenter.y }
        toPoint = { x: toNode.x, y: toCenter.y }
      } else {
        fromPoint = { x: fromNode.x, y: fromCenter.y }
        toPoint = { x: toNode.x + toNode.width, y: toCenter.y }
      }
    } else {
      if (dy > 0) {
        fromPoint = { x: fromCenter.x, y: fromNode.y + fromNode.height }
        toPoint = { x: toCenter.x, y: toNode.y }
      } else {
        fromPoint = { x: fromCenter.x, y: fromNode.y }
        toPoint = { x: toCenter.x, y: toNode.y + toNode.height }
      }
    }

    return { from: fromPoint, to: toPoint }
  }

  saveToHistory()

  return {
    nodes,
    connections,
    selectedNode,
    selectedConnection,
    history,
    historyIndex,
    maxHistory,
    canUndo,
    canRedo,
    isDrawingConnection,
    connectionStart,
    connectionEnd,
    addNode,
    updateNode,
    moveNode,
    deleteNode,
    selectNode,
    clearSelection,
    addConnection,
    deleteConnection,
    updateConnection,
    selectConnection,
    undo,
    redo,
    saveToHistory,
    saveToHistoryAfterMove,
    exportData,
    importData,
    clearAll,
    startDrawingConnection,
    updateDrawingConnection,
    finishDrawingConnection,
    cancelDrawingConnection,
    getNodeCenter,
    getNodeConnectionPoint
  }
})
