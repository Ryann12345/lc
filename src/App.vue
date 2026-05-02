<template>
  <div class="app-container">
    <el-menu
      :default-active="activeMenu"
      mode="horizontal"
      background-color="#303133"
      text-color="#bfcbd9"
      active-text-color="#409eff"
      class="top-menu"
    >
      <el-sub-menu index="file">
        <template #title>
          <el-icon><Document /></el-icon>
          文件
        </template>
        <el-menu-item index="new" @click="handleNew">
          <el-icon><Plus /></el-icon>
          新建
          <span class="shortcut">Ctrl+N</span>
        </el-menu-item>
        <el-menu-item index="save" @click="handleSave">
          <el-icon><Download /></el-icon>
          保存
          <span class="shortcut">Ctrl+S</span>
        </el-menu-item>
        <el-menu-item index="open" @click="handleOpen">
          <el-icon><Upload /></el-icon>
          打开
          <span class="shortcut">Ctrl+O</span>
        </el-menu-item>
        <el-menu-item index="export" @click="handleSave">
          <el-icon><Download /></el-icon>
          导出JSON
          <span class="shortcut">Ctrl+S</span>
        </el-menu-item>
        <el-menu-item index="import" @click="handleOpen">
          <el-icon><Upload /></el-icon>
          导入JSON
          <span class="shortcut">Ctrl+O</span>
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="edit">
        <template #title>
          <el-icon><Edit /></el-icon>
          编辑
        </template>
        <el-menu-item index="undo" @click="handleUndo" :disabled="!canUndo">
          <el-icon><Back /></el-icon>
          撤销
          <span class="shortcut">Ctrl+Z</span>
        </el-menu-item>
        <el-menu-item index="redo" @click="handleRedo" :disabled="!canRedo">
          <el-icon><Right /></el-icon>
          重做
          <span class="shortcut">Ctrl+Y</span>
        </el-menu-item>
        <el-menu-item index="delete" @click="handleDelete" :disabled="!hasSelection">
          <el-icon><Delete /></el-icon>
          删除
          <span class="shortcut">Delete</span>
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="view">
        <template #title>
          <el-icon><View /></el-icon>
          视图
        </template>
        <el-menu-item index="zoom-in" @click="handleZoomIn">
          <el-icon><ZoomIn /></el-icon>
          放大
          <span class="shortcut">Ctrl++</span>
        </el-menu-item>
        <el-menu-item index="zoom-out" @click="handleZoomOut">
          <el-icon><ZoomOut /></el-icon>
          缩小
          <span class="shortcut">Ctrl+-</span>
        </el-menu-item>
        <el-menu-item index="zoom-reset" @click="handleZoomReset">
          <el-icon><Crop /></el-icon>
          重置缩放
          <span class="shortcut">Ctrl+0</span>
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="tools">
        <template #title>
          <el-icon><Tools /></el-icon>
          工具
        </template>
        <el-menu-item index="check-flow" @click="handleCheckFlow">
          <el-icon><CircleCheck /></el-icon>
          流程检查
          <span class="shortcut">F8</span>
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="help">
        <template #title>
          <el-icon><QuestionFilled /></el-icon>
          帮助
        </template>
        <el-menu-item index="about" @click="showAbout = true">
          <el-icon><InfoFilled /></el-icon>
          关于
        </el-menu-item>
      </el-sub-menu>
    </el-menu>

    <div class="ribbon-toolbar">
      <div class="ribbon-group">
        <div class="group-title">文件</div>
        <div class="group-buttons">
          <el-tooltip content="新建流程图 (Ctrl+N)" placement="bottom">
            <div class="ribbon-button" @click="handleNew">
              <el-icon :size="24"><Plus /></el-icon>
              <span>新建</span>
            </div>
          </el-tooltip>
          <el-tooltip content="保存为JSON (Ctrl+S)" placement="bottom">
            <div class="ribbon-button" @click="handleSave">
              <el-icon :size="24"><Download /></el-icon>
              <span>保存</span>
            </div>
          </el-tooltip>
          <el-tooltip content="打开JSON文件 (Ctrl+O)" placement="bottom">
            <div class="ribbon-button" @click="handleOpen">
              <el-icon :size="24"><Upload /></el-icon>
              <span>打开</span>
            </div>
          </el-tooltip>
        </div>
      </div>

      <el-divider direction="vertical" />

      <div class="ribbon-group">
        <div class="group-title">编辑</div>
        <div class="group-buttons">
          <el-tooltip content="撤销 (Ctrl+Z)" placement="bottom">
            <div class="ribbon-button" @click="handleUndo" :class="{ disabled: !canUndo }">
              <el-icon :size="24"><Back /></el-icon>
              <span>撤销</span>
            </div>
          </el-tooltip>
          <el-tooltip content="重做 (Ctrl+Y)" placement="bottom">
            <div class="ribbon-button" @click="handleRedo" :class="{ disabled: !canRedo }">
              <el-icon :size="24"><Right /></el-icon>
              <span>重做</span>
            </div>
          </el-tooltip>
          <el-tooltip content="删除选中项 (Delete)" placement="bottom">
            <div class="ribbon-button" @click="handleDelete" :class="{ disabled: !hasSelection }">
              <el-icon :size="24"><Delete /></el-icon>
              <span>删除</span>
            </div>
          </el-tooltip>
        </div>
      </div>

      <el-divider direction="vertical" />

      <div class="ribbon-group">
        <div class="group-title">视图</div>
        <div class="group-buttons">
          <el-tooltip content="放大 (Ctrl++)" placement="bottom">
            <div class="ribbon-button" @click="handleZoomIn">
              <el-icon :size="24"><ZoomIn /></el-icon>
              <span>放大</span>
            </div>
          </el-tooltip>
          <el-tooltip content="缩小 (Ctrl+-)" placement="bottom">
            <div class="ribbon-button" @click="handleZoomOut">
              <el-icon :size="24"><ZoomOut /></el-icon>
              <span>缩小</span>
            </div>
          </el-tooltip>
          <div class="zoom-display">
            <span>{{ Math.round(scale * 100) }}%</span>
          </div>
        </div>
      </div>

      <el-divider direction="vertical" />

      <div class="ribbon-group">
        <div class="group-title">工具</div>
        <div class="group-buttons">
          <el-tooltip content="检查流程图逻辑 (F8)" placement="bottom">
            <div class="ribbon-button primary" @click="handleCheckFlow">
              <el-icon :size="24"><CircleCheck /></el-icon>
              <span>流程检查</span>
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>

    <div class="main-content">
      <LeftPanel />
      <Canvas
        :scale="scale"
        @zoom-in="handleZoomIn"
        @zoom-out="handleZoomOut"
      />
      <RightPanel />
    </div>

    <div class="status-bar">
      <div class="status-left">
        <span class="status-item">
          <el-icon><Connection /></el-icon>
          节点: {{ flowStore.nodes.length }} | 连线: {{ flowStore.connections.length }}
        </span>
        <span class="status-separator">|</span>
        <span class="status-item">
          <template v-if="flowStore.selectedNode">
            <el-icon><Pointer /></el-icon>
            已选中节点: {{ flowStore.selectedNode.label }}
          </template>
          <template v-else-if="flowStore.selectedConnection">
            <el-icon><Connection /></el-icon>
            已选中连线
          </template>
          <template v-else>
            <el-icon><CircleCheck /></el-icon>
            就绪
          </template>
        </span>
      </div>
      <div class="status-right">
        <span class="status-item">
          {{ modified ? '已修改' : '未保存' }}
        </span>
      </div>
    </div>

    <el-dialog
      v-model="showAbout"
      title="关于流程图编辑器"
      width="400px"
      center
    >
      <div class="about-content">
        <el-icon :size="64" color="#409eff"><Share /></el-icon>
        <h2>流程图编辑器</h2>
        <p>版本 1.0.0</p>
        <p class="about-desc">
          一个简洁易用的本地流程图编辑器，支持拖拽、连线、撤销重做等功能。
        </p>
      </div>
      <template #footer>
        <el-button type="primary" @click="showAbout = false">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showFlowCheck"
      title="流程检查结果"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="flow-check-result">
        <div v-if="checkResult.type === 'success'" class="check-success">
          <el-icon :size="48" color="#67c23a"><CircleCheckFilled /></el-icon>
          <h3>流程图检查通过</h3>
          <p>{{ checkResult.message }}</p>
        </div>
        <div v-else-if="checkResult.type === 'warning'" class="check-warning">
          <el-icon :size="48" color="#e6a23c"><WarningFilled /></el-icon>
          <h3>检查发现问题</h3>
          <ul>
            <li v-for="(issue, index) in checkResult.issues" :key="index">
              {{ issue }}
            </li>
          </ul>
        </div>
        <div v-else class="check-info">
          <el-icon :size="48" color="#909399"><InfoFilled /></el-icon>
          <p>{{ checkResult.message }}</p>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="showFlowCheck = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useFlowStore } from './stores/flow.js'
import LeftPanel from './components/LeftPanel.vue'
import Canvas from './components/Canvas.vue'
import RightPanel from './components/RightPanel.vue'

const flowStore = useFlowStore()

const activeMenu = ref('')
const showAbout = ref(false)
const showFlowCheck = ref(false)
const scale = ref(1)
const modified = ref(false)

const checkResult = ref({
  type: 'info',
  message: '',
  issues: []
})

const canUndo = computed(() => flowStore.canUndo)
const canRedo = computed(() => flowStore.canRedo)
const hasSelection = computed(() => flowStore.selectedNode || flowStore.selectedConnection)

function checkFlowChart() {
  const nodes = flowStore.nodes
  const connections = flowStore.connections
  const issues = []

  if (nodes.length === 0) {
    return {
      type: 'info',
      message: '画布为空，请先添加节点。',
      issues: []
    }
  }

  const startNodes = nodes.filter(n => n.type === 'start')
  const endNodes = nodes.filter(n => n.type === 'end')

  if (startNodes.length === 0) {
    issues.push('缺少开始节点：请添加一个"开始"节点作为流程入口。')
  } else if (startNodes.length > 1) {
    issues.push(`存在多个开始节点（共${startNodes.length}个）：通常流程图应该只有一个开始节点。`)
  }

  if (endNodes.length === 0) {
    issues.push('缺少结束节点：请添加一个或多个"结束"节点作为流程出口。')
  }

  const nodeIds = new Set(nodes.map(n => n.id))
  const hasIncoming = new Set()
  const hasOutgoing = new Set()

  connections.forEach(conn => {
    if (nodeIds.has(conn.from)) {
      hasOutgoing.add(conn.from)
    }
    if (nodeIds.has(conn.to)) {
      hasIncoming.add(conn.to)
    }
  })

  nodes.forEach(node => {
    if (node.type === 'start') {
      if (!hasOutgoing.has(node.id)) {
        issues.push(`开始节点"${node.label}"没有输出连线：开始节点应该至少有一个输出连线。`)
      }
    } else if (node.type === 'end') {
      if (!hasIncoming.has(node.id)) {
        issues.push(`结束节点"${node.label}"没有输入连线：结束节点应该至少有一个输入连线。`)
      }
    } else {
      if (!hasIncoming.has(node.id)) {
        issues.push(`节点"${node.label}"缺少输入连线：非开始/结束的节点应该有输入连线。`)
      }
      if (!hasOutgoing.has(node.id)) {
        issues.push(`节点"${node.label}"缺少输出连线：非结束的节点应该有输出连线。`)
      }
    }
  })

  const visited = new Set()
  const recursionStack = new Set()
  const cycleNodes = []

  function hasCycle(nodeId) {
    visited.add(nodeId)
    recursionStack.add(nodeId)

    const outgoing = connections.filter(c => c.from === nodeId)
    for (const conn of outgoing) {
      const toId = conn.to
      if (!visited.has(toId)) {
        if (hasCycle(toId)) {
          return true
        }
      } else if (recursionStack.has(toId)) {
        cycleNodes.push(toId)
        return true
      }
    }

    recursionStack.delete(nodeId)
    return false
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (hasCycle(node.id)) {
        const cycleNodeLabels = cycleNodes.map(id => {
          const n = nodes.find(x => x.id === id)
          return n ? n.label : '未知节点'
        }).join('、')
        issues.push(`检测到循环：流程中存在循环路径，涉及节点：${cycleNodeLabels}。`)
        break
      }
    }
  }

  if (issues.length > 0) {
    return {
      type: 'warning',
      message: '',
      issues: issues
    }
  }

  return {
    type: 'success',
    message: '流程图逻辑检查通过，结构完整：包含开始节点、结束节点，所有节点都有正确的输入输出连接，且无循环路径。',
    issues: []
  }
}

function handleCheckFlow() {
  checkResult.value = checkFlowChart()
  showFlowCheck.value = true

  if (checkResult.value.type === 'success') {
    ElMessage.success('流程检查通过')
  } else if (checkResult.value.type === 'warning') {
    ElMessage.warning(`发现 ${checkResult.value.issues.length} 个问题`)
  }
}

function handleNew() {
  if (modified.value) {
    ElMessageBox.confirm(
      '当前流程图已修改，是否继续新建？未保存的更改将丢失。',
      '提示',
      {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      flowStore.clearAll()
      modified.value = false
      ElMessage.success('已创建新流程图')
    }).catch(() => {})
  } else {
    flowStore.clearAll()
    ElMessage.success('已创建新流程图')
  }
}

function handleSave() {
  if (flowStore.nodes.length === 0) {
    ElMessage.warning('画布为空，无需保存')
    return
  }

  const data = flowStore.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `flowchart_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  modified.value = false
  ElMessage.success('保存成功！文件已下载为JSON格式。')
}

function handleOpen() {
  if (modified.value && flowStore.nodes.length > 0) {
    ElMessageBox.confirm(
      '当前流程图已修改，打开新文件将覆盖当前内容，是否继续？',
      '提示',
      {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      doOpenFile()
    }).catch(() => {})
  } else {
    doOpenFile()
  }
}

function doOpenFile() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.name.endsWith('.json')) {
      ElMessage.error('请选择JSON格式的流程图文件')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (!data.nodes || !data.connections) {
          throw new Error('无效的流程图格式')
        }
        flowStore.importData(data)
        modified.value = false
        ElMessage.success(`成功打开文件：${file.name}，共 ${data.nodes.length} 个节点`)
      } catch (err) {
        ElMessage.error('文件格式错误，请确认是有效的流程图JSON文件')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

function handleExportImage() {
  ElMessage.info('导出图片功能需要SVG支持，已将数据保存为JSON格式。您可以使用浏览器截图功能保存图片。')
  handleSave()
}

function handleUndo() {
  flowStore.undo()
  modified.value = true
}

function handleRedo() {
  flowStore.redo()
  modified.value = true
}

function handleDelete() {
  if (flowStore.selectedNode) {
    const label = flowStore.selectedNode.label
    ElMessageBox.confirm(
      `确定要删除节点"${label}"吗？`,
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      flowStore.deleteNode(flowStore.selectedNode.id)
      modified.value = true
      ElMessage.success('节点已删除')
    }).catch(() => {})
  } else if (flowStore.selectedConnection) {
    ElMessageBox.confirm(
      '确定要删除选中的连线吗？',
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      flowStore.deleteConnection(flowStore.selectedConnection.id)
      modified.value = true
      ElMessage.success('连线已删除')
    }).catch(() => {})
  }
}

function handleZoomIn() {
  scale.value = Math.min(scale.value + 0.1, 3)
}

function handleZoomOut() {
  scale.value = Math.max(scale.value - 0.1, 0.3)
}

function handleZoomReset() {
  scale.value = 1
}

function handleKeyDown(e) {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      case 'z':
        e.preventDefault()
        if (e.shiftKey) {
          handleRedo()
        } else {
          handleUndo()
        }
        break
      case 'y':
        e.preventDefault()
        handleRedo()
        break
      case 's':
        e.preventDefault()
        handleSave()
        break
      case 'o':
        e.preventDefault()
        handleOpen()
        break
      case 'n':
        e.preventDefault()
        handleNew()
        break
      case '0':
        e.preventDefault()
        handleZoomReset()
        break
      case '+':
      case '=':
        e.preventDefault()
        handleZoomIn()
        break
      case '-':
        e.preventDefault()
        handleZoomOut()
        break
    }
  } else if (e.key === 'F8') {
    e.preventDefault()
    handleCheckFlow()
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (flowStore.selectedNode || flowStore.selectedConnection) {
      handleDelete()
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
}

.top-menu {
  height: 36px;
  line-height: 36px;
  border-bottom: 1px solid #dcdfe6;
}

.top-menu .el-menu-item,
.top-menu .el-sub-menu__title {
  height: 36px;
  line-height: 36px;
}

.shortcut {
  float: right;
  color: #909399;
  font-size: 12px;
  margin-left: 20px;
}

.ribbon-toolbar {
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  background: linear-gradient(to bottom, #fff, #f5f7fa);
  border-bottom: 1px solid #e4e7ed;
}

.ribbon-toolbar .el-divider {
  margin: 0 16px;
  height: 48px;
}

.ribbon-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.ribbon-group:hover {
  background-color: rgba(64, 158, 255, 0.05);
}

.group-title {
  font-size: 11px;
  color: #909399;
  margin-top: 2px;
}

.group-buttons {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}

.ribbon-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 56px;
}

.ribbon-button:hover:not(.disabled) {
  background-color: rgba(64, 158, 255, 0.1);
}

.ribbon-button.primary:hover:not(.disabled) {
  background-color: rgba(64, 158, 255, 0.2);
}

.ribbon-button.primary .el-icon {
  color: #409eff;
}

.ribbon-button span {
  font-size: 12px;
  color: #606266;
  margin-top: 2px;
}

.ribbon-button.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.zoom-display {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  padding: 6px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.zoom-display span {
  font-size: 14px;
  font-weight: 600;
  color: #409eff;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 28px;
  padding: 0 16px;
  background: linear-gradient(to bottom, #303133, #2a2a2b);
  color: #bfcbd9;
  font-size: 12px;
}

.status-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-right {
  display: flex;
  align-items: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-separator {
  color: #606266;
}

.about-content {
  text-align: center;
  padding: 20px;
}

.about-content h2 {
  margin: 16px 0 8px;
  color: #303133;
}

.about-content p {
  color: #606266;
  margin: 4px 0;
}

.about-desc {
  margin-top: 16px !important;
  line-height: 1.6;
}

.flow-check-result {
  text-align: center;
  padding: 20px;
}

.check-success,
.check-warning,
.check-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.check-success h3 {
  color: #67c23a;
  margin: 0;
}

.check-warning h3 {
  color: #e6a23c;
  margin: 0;
}

.check-warning ul {
  text-align: left;
  margin: 0;
  padding-left: 20px;
}

.check-warning li {
  color: #606266;
  line-height: 1.8;
  margin-bottom: 8px;
}
</style>
