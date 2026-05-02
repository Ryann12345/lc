<template>
  <div
    ref="canvasContainer"
    class="canvas-container"
    @dragover="handleDragOver"
    @drop="handleDrop"
    @click="handleCanvasClick"
    @wheel="handleWheel"
  >
    <div
      ref="canvasWrapper"
      class="canvas-wrapper"
      :style="wrapperStyle"
    >
      <svg class="connection-layer" :width="canvasSize.width" :height="canvasSize.height">
        <defs>
          <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#606266" />
        </marker>
        <marker
          id="arrowhead-selected"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#409eff" />
        </marker>
        </defs>

        <template v-if="isDrawingConnection && connectionStart">
          <line
            :x1="drawingConnectionStart.x"
            :y1="drawingConnectionStart.y"
            :x2="drawingConnectionEnd.x"
            :y2="drawingConnectionEnd.y"
            stroke="#409eff"
            stroke-width="2"
            stroke-dasharray="5,5"
            marker-end="url(#arrowhead-selected)"
          />
        </template>

        <g v-for="conn in connections" :key="conn.id">
          <path
            :d="getConnectionPath(conn)"
            :stroke="isConnectionSelected(conn) ? '#409eff' : '#606266'"
            :stroke-width="isConnectionSelected(conn) ? 3 : 2"
            fill="none"
            :marker-end="isConnectionSelected(conn) ? 'url(#arrowhead-selected)' : 'url(#arrowhead)'"
            class="connection-path"
            :class="{ 'connection-selected': isConnectionSelected(conn) }"
            @click.stop="handleConnectionClick(conn)"
            style="cursor: pointer;"
          />
          <g v-if="conn.label" class="connection-label-group">
            <rect
              :x="getConnectionLabelX(conn) - 20"
              :y="getConnectionLabelY(conn) - 10"
              width="40"
              height="20"
              rx="4"
              fill="white"
              stroke="#e4e7ed"
            />
            <text
              :x="getConnectionLabelX(conn)"
              :y="getConnectionLabelY(conn)"
              text-anchor="middle"
              dominant-baseline="middle"
              font-size="12"
              fill="#606266"
            >{{ conn.label }}</text>
          </g>
        </g>
      </svg>

      <div
        v-for="node in nodes"
        :key="node.id"
        class="node"
        :class="{
          'node-selected': isNodeSelected(node),
          'node-hover': hoveredNodeId === node.id
        }"
        :style="getNodeStyle(node)"
        @mousedown="handleNodeMouseDown($event, node)"
        @mouseenter="handleNodeMouseEnter(node)"
        @mouseleave="handleNodeMouseLeave(node)"
        @click.stop="handleNodeClick(node)"
      >
        <div
          class="node-shape-wrapper"
          :style="getNodeShapeStyle(node)"
        >
          <span class="node-label-text">{{ node.label }}</span>
        </div>

        <transition name="fade">
          <div
            v-if="hoveredNodeId === node.id || isNodeSelected(node) || isDrawingConnection"
            class="connection-points"
          >
            <div
              class="connection-point top"
              @mousedown.stop="handleConnectionPointMouseDown($event, node, 'top')"
            />
            <div
              class="connection-point right"
              @mousedown.stop="handleConnectionPointMouseDown($event, node, 'right')"
            />
            <div
              class="connection-point bottom"
              @mousedown.stop="handleConnectionPointMouseDown($event, node, 'bottom')"
            />
            <div
              class="connection-point left"
              @mousedown.stop="handleConnectionPointMouseDown($event, node, 'left')"
            />
          </div>
        </transition>

        <div
          v-if="isNodeSelected(node)"
          class="resize-handles"
        >
          <div class="resize-handle nw" @mousedown.stop="handleResizeMouseDown($event, node, 'nw')" />
          <div class="resize-handle ne" @mousedown.stop="handleResizeMouseDown($event, node, 'ne')" />
          <div class="resize-handle sw" @mousedown.stop="handleResizeMouseDown($event, node, 'sw')" />
          <div class="resize-handle se" @mousedown.stop="handleResizeMouseDown($event, node, 'se')" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useFlowStore } from '../stores/flow.js'

const props = defineProps({
  scale: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits(['zoom-in', 'zoom-out'])

const flowStore = useFlowStore()

const canvasContainer = ref(null)
const canvasWrapper = ref(null)
const canvasSize = ref({ width: 3000, height: 2000 })

const nodes = computed(() => flowStore.nodes)
const connections = computed(() => flowStore.connections)
const selectedNode = computed(() => flowStore.selectedNode)
const selectedConnection = computed(() => flowStore.selectedConnection)
const isDrawingConnection = computed(() => flowStore.isDrawingConnection)
const connectionStart = computed(() => flowStore.connectionStart)
const connectionEnd = computed(() => flowStore.connectionEnd)

const hoveredNodeId = ref(null)
const isDragging = ref(false)
const dragNode = ref(null)
const dragStartPos = ref({ x: 0, y: 0 })
const nodeStartPos = ref({ x: 0, y: 0 })

const isResizing = ref(false)
const resizeNode = ref(null)
const resizeDirection = ref('')
const resizeStartPos = ref({ x: 0, y: 0 })
const nodeStartSize = ref({ width: 0, height: 0, x: 0, y: 0 })

const drawingConnectionStart = ref({ x: 0, y: 0 })
const drawingConnectionEnd = ref({ x: 0, y: 0 })
const connectionStartNode = ref(null)
const connectionStartDirection = ref('')

const wrapperStyle = computed(() => ({
  transform: `scale(${props.scale})`,
  transformOrigin: 'top left'
}))

function isNodeSelected(node) {
  return selectedNode.value?.id === node.id
}

function isConnectionSelected(conn) {
  return selectedConnection.value?.id === conn.id
}

function getNodeStyle(node) {
  return {
    left: `${node.x}px`,
    top: `${node.y}px`,
    width: `${node.width}px`,
    height: `${node.height}px`
  }
}

function getNodeShapeStyle(node) {
  let borderRadius = '8px'

  if (node.shape === 'oval') {
    borderRadius = '50%'
  } else if (node.shape === 'diamond') {
    const size = Math.min(node.width, node.height) * 0.7
    const offset = -size / 2
    return {
      backgroundColor: node.color,
      transform: 'rotate(45deg)',
      width: size + 'px',
      height: size + 'px',
      position: 'absolute',
      left: '50%',
      top: '50%',
      marginLeft: offset + 'px',
      marginTop: offset + 'px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }

  return {
    backgroundColor: node.color,
    borderRadius
  }
}

function getNodeCenter(node) {
  return flowStore.getNodeCenter(node)
}

function getConnectionPoint(node, direction) {
  const center = getNodeCenter(node)
  switch (direction) {
    case 'top':
      return { x: center.x, y: node.y }
    case 'bottom':
      return { x: center.x, y: node.y + node.height }
    case 'left':
      return { x: node.x, y: center.y }
    case 'right':
      return { x: node.x + node.width, y: center.y }
    default:
      return center
  }
}

function getConnectionPath(conn) {
  const fromNode = nodes.value.find(n => n.id === conn.from)
  const toNode = nodes.value.find(n => n.id === conn.to)

  if (!fromNode || !toNode) return ''

  const { from, to } = flowStore.getNodeConnectionPoint(fromNode, toNode)

  const dx = to.x - from.x
  const dy = to.y - from.y
  const controlPointOffset = Math.min(Math.abs(dx), Math.abs(dy), 50)

  let path = `M ${from.x} ${from.y}`

  if (Math.abs(dx) > Math.abs(dy)) {
    const midX = (from.x + to.x) / 2
    path += ` C ${from.x + controlPointOffset} ${from.y}, ${to.x - controlPointOffset} ${to.y}, ${to.x} ${to.y}`
  } else {
    path += ` C ${from.x} ${from.y + controlPointOffset}, ${to.x} ${to.y - controlPointOffset}, ${to.x} ${to.y}`
  }

  return path
}

function getConnectionLabelX(conn) {
  const fromNode = nodes.value.find(n => n.id === conn.from)
  const toNode = nodes.value.find(n => n.id === conn.to)

  if (!fromNode || !toNode) return 0

  const { from, to } = flowStore.getNodeConnectionPoint(fromNode, toNode)
  return (from.x + to.x) / 2
}

function getConnectionLabelY(conn) {
  const fromNode = nodes.value.find(n => n.id === conn.from)
  const toNode = nodes.value.find(n => n.id === conn.to)

  if (!fromNode || !toNode) return 0

  const { from, to } = flowStore.getNodeConnectionPoint(fromNode, toNode)
  return (from.y + to.y) / 2
}

function handleDragOver(event) {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
}

function handleDrop(event) {
  event.preventDefault()
  const nodeType = event.dataTransfer.getData('nodeType')
  if (!nodeType) return

  const rect = canvasWrapper.value.getBoundingClientRect()
  const x = (event.clientX - rect.left) / props.scale
  const y = (event.clientY - rect.top) / props.scale

  flowStore.addNode(nodeType, x, y)
}

function handleCanvasClick(event) {
  if (flowStore.isDrawingConnection) {
    flowStore.cancelDrawingConnection()
  }
  flowStore.clearSelection()
}

function handleNodeClick(node) {
  flowStore.selectNode(node)
}

function handleConnectionClick(conn) {
  flowStore.selectConnection(conn)
}

function handleNodeMouseEnter(node) {
  hoveredNodeId.value = node.id
}

function handleNodeMouseLeave(node) {
  if (!isDragging.value || dragNode.value?.id !== node.id) {
    hoveredNodeId.value = null
  }
}

function handleNodeMouseDown(event, node) {
  if (event.button !== 0) return

  isDragging.value = true
  dragNode.value = node
  dragStartPos.value = { x: event.clientX, y: event.clientY }
  nodeStartPos.value = { x: node.x, y: node.y }

  flowStore.selectNode(node)
}

function handleMouseMove(event) {
  if (isDragging.value && dragNode.value) {
    const dx = (event.clientX - dragStartPos.value.x) / props.scale
    const dy = (event.clientY - dragStartPos.value.y) / props.scale

    flowStore.moveNode(dragNode.value.id, dx, dy)
    dragStartPos.value = { x: event.clientX, y: event.clientY }
  }

  if (isResizing.value && resizeNode.value) {
    const dx = (event.clientX - resizeStartPos.value.x) / props.scale
    const dy = (event.clientY - resizeStartPos.value.y) / props.scale

    const minWidth = 40
    const minHeight = 40

    let newWidth = nodeStartSize.value.width
    let newHeight = nodeStartSize.value.height
    let newX = nodeStartSize.value.x
    let newY = nodeStartSize.value.y

    switch (resizeDirection.value) {
      case 'se':
        newWidth = Math.max(minWidth, nodeStartSize.value.width + dx)
        newHeight = Math.max(minHeight, nodeStartSize.value.height + dy)
        break
      case 'sw':
        newWidth = Math.max(minWidth, nodeStartSize.value.width - dx)
        newHeight = Math.max(minHeight, nodeStartSize.value.height + dy)
        newX = nodeStartSize.value.x + (nodeStartSize.value.width - newWidth)
        break
      case 'ne':
        newWidth = Math.max(minWidth, nodeStartSize.value.width + dx)
        newHeight = Math.max(minHeight, nodeStartSize.value.height - dy)
        newY = nodeStartSize.value.y + (nodeStartSize.value.height - newHeight)
        break
      case 'nw':
        newWidth = Math.max(minWidth, nodeStartSize.value.width - dx)
        newHeight = Math.max(minHeight, nodeStartSize.value.height - dy)
        newX = nodeStartSize.value.x + (nodeStartSize.value.width - newWidth)
        newY = nodeStartSize.value.y + (nodeStartSize.value.height - newHeight)
        break
    }

    flowStore.updateNode(resizeNode.value.id, {
      width: newWidth,
      height: newHeight,
      x: newX,
      y: newY
    })
  }

  if (isDrawingConnection.value) {
    const rect = canvasWrapper.value.getBoundingClientRect()
    drawingConnectionEnd.value = {
      x: (event.clientX - rect.left) / props.scale,
      y: (event.clientY - rect.top) / props.scale
    }
    flowStore.updateDrawingConnection(
      drawingConnectionEnd.value.x,
      drawingConnectionEnd.value.y
    )
  }
}

function handleMouseUp(event) {
  if (isDragging.value && dragNode.value) {
    const dx = (event.clientX - dragStartPos.value.x)
    const dy = (event.clientY - dragStartPos.value.y)

    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      flowStore.saveToHistoryAfterMove()
    }
  }

  if (isResizing.value && resizeNode.value) {
    flowStore.saveToHistory()
  }

  if (flowStore.isDrawingConnection && connectionStartNode.value) {
    const rect = canvasWrapper.value.getBoundingClientRect()
    const mouseX = (event.clientX - rect.left) / props.scale
    const mouseY = (event.clientY - rect.top) / props.scale

    const targetNode = nodes.value.find(node => {
      return node.id !== connectionStartNode.value.id &&
        mouseX >= node.x &&
        mouseX <= node.x + node.width &&
        mouseY >= node.y &&
        mouseY <= node.y + node.height
    })

    if (targetNode) {
      flowStore.finishDrawingConnection(targetNode.id)
    } else {
      flowStore.cancelDrawingConnection()
    }
  }

  isDragging.value = false
  dragNode.value = null
  isResizing.value = false
  resizeNode.value = null
}

function handleResizeMouseDown(event, node, direction) {
  isResizing.value = true
  resizeNode.value = node
  resizeDirection.value = direction
  resizeStartPos.value = { x: event.clientX, y: event.clientY }
  nodeStartSize.value = {
    width: node.width,
    height: node.height,
    x: node.x,
    y: node.y
  }
}

function handleConnectionPointMouseDown(event, node, direction) {
  const point = getConnectionPoint(node, direction)
  const rect = canvasWrapper.value.getBoundingClientRect()

  connectionStartNode.value = node
  connectionStartDirection.value = direction
  drawingConnectionStart.value = point

  flowStore.startDrawingConnection(node.id, point.x, point.y)
}

function handleWheel(event) {
  event.preventDefault()
  if (event.ctrlKey || event.metaKey) {
    if (event.deltaY < 0) {
      emit('zoom-in')
    } else {
      emit('zoom-out')
    }
  }
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<style scoped>
.canvas-container {
  flex: 1;
  overflow: auto;
  background-color: #f8f9fa;
  background-image:
    linear-gradient(#e9ecef 1px, transparent 1px),
    linear-gradient(90deg, #e9ecef 1px, transparent 1px);
  background-size: 20px 20px;
  position: relative;
}

.canvas-wrapper {
  position: relative;
  min-width: 100%;
  min-height: 100%;
  width: 3000px;
  height: 2000px;
}

.connection-layer {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 1;
}

.connection-layer path {
  pointer-events: stroke;
  cursor: pointer;
}

.connection-path:hover {
  stroke: #409eff;
}

.connection-selected {
  cursor: pointer;
}

.node {
  position: absolute;
  cursor: move;
  user-select: none;
  z-index: 10;
  transition: box-shadow 0.2s ease;
}

.node:hover {
  z-index: 20;
}

.node-shape-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  position: relative;
}

.node-label-text {
  max-width: 90%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-selected .node-shape-wrapper {
  box-shadow: 0 0 0 2px #409eff, 0 2px 12px rgba(64, 158, 255, 0.4);
}

.node-hover .node-shape-wrapper {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.connection-points {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 15;
}

.connection-point {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #fff;
  border: 2px solid #409eff;
  border-radius: 50%;
  pointer-events: auto;
  cursor: crosshair;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.connection-point:hover {
  transform: scale(1.3);
  background-color: #409eff;
}

.connection-point.top {
  top: -6px;
  left: 50%;
  margin-left: -6px;
}

.connection-point.bottom {
  bottom: -6px;
  left: 50%;
  margin-left: -6px;
}

.connection-point.left {
  left: -6px;
  top: 50%;
  margin-top: -6px;
}

.connection-point.right {
  right: -6px;
  top: 50%;
  margin-top: -6px;
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 15;
}

.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #fff;
  border: 2px solid #409eff;
  pointer-events: auto;
}

.resize-handle.nw {
  top: -4px;
  left: -4px;
  cursor: nw-resize;
}

.resize-handle.ne {
  top: -4px;
  right: -4px;
  cursor: ne-resize;
}

.resize-handle.sw {
  bottom: -4px;
  left: -4px;
  cursor: sw-resize;
}

.resize-handle.se {
  bottom: -4px;
  right: -4px;
  cursor: se-resize;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
