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
        <el-menu-item index="export-img" @click="handleExportImage">
          <el-icon><Picture /></el-icon>
          导出图片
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

    <div class="toolbar">
      <el-tooltip content="新建 (Ctrl+N)" placement="bottom">
        <el-button type="text" @click="handleNew">
          <el-icon :size="20"><Plus /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="保存 (Ctrl+S)" placement="bottom">
        <el-button type="text" @click="handleSave">
          <el-icon :size="20"><Download /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="打开 (Ctrl+O)" placement="bottom">
        <el-button type="text" @click="handleOpen">
          <el-icon :size="20"><Upload /></el-icon>
        </el-button>
      </el-tooltip>

      <el-divider direction="vertical" />

      <el-tooltip content="撤销 (Ctrl+Z)" placement="bottom">
        <el-button type="text" @click="handleUndo" :disabled="!canUndo">
          <el-icon :size="20"><Back /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="重做 (Ctrl+Y)" placement="bottom">
        <el-button type="text" @click="handleRedo" :disabled="!canRedo">
          <el-icon :size="20"><Right /></el-icon>
        </el-button>
      </el-tooltip>

      <el-divider direction="vertical" />

      <el-tooltip content="放大 (Ctrl++)" placement="bottom">
        <el-button type="text" @click="handleZoomIn">
          <el-icon :size="20"><ZoomIn /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="缩小 (Ctrl+-)" placement="bottom">
        <el-button type="text" @click="handleZoomOut">
          <el-icon :size="20"><ZoomOut /></el-icon>
        </el-button>
      </el-tooltip>
      <span class="zoom-text">{{ Math.round(scale * 100) }}%</span>

      <el-divider direction="vertical" />

      <el-tooltip content="删除选中项 (Delete)" placement="bottom">
        <el-button type="text" @click="handleDelete" :disabled="!hasSelection">
          <el-icon :size="20"><Delete /></el-icon>
        </el-button>
      </el-tooltip>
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
      <span class="status-item">
        <el-icon><Connection /></el-icon>
        节点: {{ flowStore.nodes.length }} | 连线: {{ flowStore.connections.length }}
      </span>
      <span class="status-item">
        {{ modified ? '已修改' : '未保存' }}
      </span>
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
const scale = ref(1)
const modified = ref(false)

const canUndo = computed(() => flowStore.canUndo)
const canRedo = computed(() => flowStore.canRedo)
const hasSelection = computed(() => flowStore.selectedNode || flowStore.selectedConnection)

function handleNew() {
  if (modified.value) {
    ElMessageBox.confirm(
      '当前流程图未保存，是否继续？',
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
  const data = flowStore.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `flowchart_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  modified.value = false
  ElMessage.success('保存成功')
}

function handleOpen() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        flowStore.importData(data)
        modified.value = false
        ElMessage.success('打开成功')
      } catch (err) {
        ElMessage.error('文件格式错误')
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
    flowStore.deleteNode(flowStore.selectedNode.id)
    modified.value = true
  } else if (flowStore.selectedConnection) {
    flowStore.deleteConnection(flowStore.selectedConnection.id)
    modified.value = true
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
  height: 48px;
  line-height: 48px;
  border-bottom: 1px solid #dcdfe6;
}

.shortcut {
  float: right;
  color: #909399;
  font-size: 12px;
  margin-left: 20px;
}

.toolbar {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 16px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.toolbar .el-divider {
  margin: 0 8px;
}

.zoom-text {
  font-size: 13px;
  color: #606266;
  min-width: 40px;
  text-align: center;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  height: 28px;
  line-height: 28px;
  padding: 0 16px;
  background-color: #303133;
  color: #bfcbd9;
  font-size: 12px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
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
</style>
