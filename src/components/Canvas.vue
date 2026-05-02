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

        <div class="connection-points">
          <div
            class="connection-point top"
            @mousedown.stop="handleConnectionPointMouseDown($event, node, 'top')"
            @mouseenter="hoverConnectionPoint(node, 'top')"
            @mouseleave="leaveConnectionPoint()"
          >
            <div class="connection-point-inner"></div>
          </div>
          <div
            class="connection-point right"
            @mousedown.stop="handleConnectionPointMouseDown($event, node, 'right')"
            @mouseenter="hoverConnectionPoint(node, 'right')"
            @mouseleave="leaveConnectionPoint()"
          >
            <div class="connection-point-inner"></div>
          </div>
          <div
            class="connection-point bottom"
            @mousedown.stop="handleConnectionPointMouseDown($event, node, 'bottom')"
            @mouseenter="hoverConnectionPoint(node, 'bottom')"
            @mouseleave="leaveConnectionPoint()"
          >
            <div class="connection-point-inner"></div>
          </div>
          <div
            class="connection-point left"
            @mousedown.stop="handleConnectionPointMouseDown($event, node, 'left')"
            @mouseenter="hoverConnectionPoint(node, 'left')"
            @mouseleave="leaveConnectionPoint()"
          >
            <div class="connection-point-inner"></div>
          </div>
        </div>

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

    <div class="minimap-container" v-if="nodes.length > 0" @mousedown.prevent="handleMinimapMouseDown">
      <div class="minimap-header">
        <span>迷你地图</span>
        <el-icon @click.stop="toggleMinimap"><Close /></el-icon>
      </div>
      <div class="minimap-content" ref="minimapContent">
        <svg
          class="minimap-svg"
          :width="minimapSize.width"
          :height="minimapSize.height"
          :viewBox="`0 0 ${canvasSize.width} ${canvasSize.height}`"
          preserveAspectRatio="xMidYMid meet"
        >
          <rect
            v-for="node in nodes"
            :key="'mini-' + node.id"
            :x="node.x"
            :y="node.y"
            :width="node.width"
            :height="node.height"
            :fill="isNodeSelected(node) ? '#409eff' : node.color"
            :opacity="0.8"
            :rx="node.shape === 'oval' ? '50%' : '4'"
          />
          <line
            v-for="conn in connections"
            :key="'mini-conn-' + conn.id"
            :x1="getMiniConnectionX1(conn)"
            :y1="getMiniConnectionY1(conn)"
            :x2="getMiniConnectionX2(conn)"
            :y2="getMiniConnectionY2(conn)"
            :stroke="isConnectionSelected(conn) ? '#409eff' : '#909399'"
            :stroke-width="isConnectionSelected(conn) ? '4' : '2'"
          />
        </svg>
        <div
          class="minimap-viewport"
          :style="viewportStyle"
          @mousedown.stop="handleViewportMouseDown"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useFlowStore } from '../stores/flow.js'

const props = defineProps({
  scale: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits(['zoom-in', 'zoom-out', 'scroll-to'])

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

const showMinimap = ref(true)
const minimapContent = ref(null)
const minimapSize = ref({ width: 200, height: 150 })
const viewportScrollLeft = ref(0)
const viewportScrollTop = ref(0)
const isDraggingViewport = ref(false)
const viewportDragStartPos = ref({ x: 0, y: 0 })
const viewportStartScroll = ref({ x: 0, y: 0 })

const wrapperStyle = computed(() => ({
  transform: `scale(${props.scale})`,
  transformOrigin: 'top left'
}))

const viewportStyle = computed(() => {
  const containerWidth = canvasContainer.value?.clientWidth || 800
  const containerHeight = canvasContainer.value?.clientHeight || 600

  const scaleX = minimapSize.value.width / canvasSize.value.width
  const scaleY = minimapSize.value.height / canvasSize.value.height

  return {
    left: (viewportScrollLeft.value / props.scale) * scaleX + 'px',
    top: (viewportScrollTop.value / props.scale) * scaleY + 'px',
    width: (containerWidth / props.scale) * scaleX + 'px',
    height: (containerHeight / props.scale) * scaleY + 'px'
  }
})

function getMiniConnectionX1(conn) {
  const fromNode = nodes.value.find(n => n.id === conn.from)
  return fromNode ? fromNode.x + fromNode.width / 2 : 0
}

function getMiniConnectionY1(conn) {
  const fromNode = nodes.value.find(n => n.id === conn.from)
  return fromNode ? fromNode.y + fromNode.height / 2 : 0
}

function getMiniConnectionX2(conn) {
  const toNode = nodes.value.find(n => n.id === conn.to)
  return toNode ? toNode.x + toNode.width / 2 : 0
}

function getMiniConnectionY2(conn) {
  const toNode = nodes.value.find(n => n.id === conn.to)
  return toNode ? toNode.y + toNode.height / 2 : 0
}

function toggleMinimap() {
  showMinimap.value = !showMinimap.value
}

function handleMinimapMouseDown(event) {
  if (event.target.classList.contains('minimap-viewport')) return
  const rect = minimapContent.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  const scaleX = minimapSize.value.width / canvasSize.value.width
  const scaleY = minimapSize.value.height / canvasSize.value.height

  const containerWidth = canvasContainer.value?.clientWidth || 800
  const containerHeight = canvasContainer.value?.clientHeight || 600

  viewportScrollLeft.value = (x / scaleX) * props.scale - (containerWidth / 2)
  viewportScrollTop.value = (y / scaleY) * props.scale - (containerHeight / 2)

  if (canvasContainer.value) {
    canvasContainer.value.scrollLeft = viewportScrollLeft.value
    canvasContainer.value.scrollTop = viewportScrollTop.value
  }
}

function handleViewportMouseDown(event) {
  isDraggingViewport.value = true
  viewportDragStartPos.value = { x: event.clientX, y: event.clientY }
  viewportStartScroll.value = {
    x: viewportScrollLeft.value,
    y: viewportScrollTop.value
  }
}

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
  if (isDraggingViewport.value) {
    const dx = (event.clientX - viewportDragStartPos.value.x) / props.scale
    const dy = (event.clientY - viewportDragStartPos.value.y) / props.scale

    const scaleX = minimapSize.value.width / canvasSize.value.width
    const scaleY = minimapSize.value.height / canvasSize.value.height

    viewportScrollLeft.value = viewportStartScroll.value.x + (dx / scaleX) * props.scale
    viewportScrollTop.value = viewportStartScroll.value.y + (dy / scaleY) * props.scale

    if (canvasContainer.value) {
      canvasContainer.value.scrollLeft = viewportScrollLeft.value
      canvasContainer.value.scrollTop = viewportScrollTop.value
    }
    return
  }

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
  if (isDraggingViewport.value) {
    isDraggingViewport.value = false
    return
  }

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

function hoverConnectionPoint(node, direction) {
}

function leaveConnectionPoint() {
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

function handleContainerScroll() {
  if (canvasContainer.value) {
    viewportScrollLeft.value = canvasContainer.value.scrollLeft
    viewportScrollTop.value = canvasContainer.value.scrollTop
  }
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
  if (canvasContainer.value) {
    canvasContainer.value.addEventListener('scroll', handleContainerScroll)
  }
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
  if (canvasContainer.value) {
    canvasContainer.value.removeEventListener('scroll', handleContainerScroll)
  }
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
  width: 16px;
  height: 16px;
  background: rgba(255, 255, 255, 0.9);
  border: 3px solid #409eff;
  border-radius: 50%;
  pointer-events: auto;
  cursor: crosshair;
  transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.connection-point-inner {
  width: 6px;
  height: 6px;
  background: #409eff;
  border-radius: 50%;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.connection-point:hover {
  transform: scale(1.4);
  background-color: #409eff;
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.5);
}

.connection-point:hover .connection-point-inner {
  background-color: #fff;
  transform: scale(1.2);
}

.connection-point.top {
  top: -8px;
  left: 50%;
  margin-left: -8px;
}

.connection-point.bottom {
  bottom: -8px;
  left: 50%;
  margin-left: -8px;
}

.connection-point.left {
  left: -8px;
  top: 50%;
  margin-top: -8px;
}

.connection-point.right {
  right: -8px;
  top: 50%;
  margin-top: -8px;
}

.minimap-container {
  position: absolute;
  right: 16px;
  bottom: 16px;
  width: 220px;
  height: 170px;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.minimap-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 28px;
  padding: 0 8px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-size: 12px;
  color: #606266;
}

.minimap-header .el-icon {
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.minimap-header .el-icon:hover {
  background-color: #e4e7ed;
}

.minimap-content {
  flex: 1;
  position: relative;
  overflow: hidden;
  padding: 4px;
}

.minimap-svg {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(100% - 8px);
  height: calc(100% - 8px);
}

.minimap-viewport {
  position: absolute;
  border: 2px solid #409eff;
  background: rgba(64, 158, 255, 0.1);
  cursor: move;
  z-index: 10;
  transition: background-color 0.2s ease;
}

.minimap-viewport:hover {
  background: rgba(64, 158, 255, 0.2);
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
