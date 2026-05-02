<template>
  <div class="right-panel">
    <div class="panel-header">
      <el-icon><Edit /></el-icon>
      <span>属性面板</span>
    </div>

    <div class="panel-content">
      <template v-if="selectedNode">
        <div class="property-group">
          <div class="group-title">基本属性</div>
          <div class="property-item">
            <label>节点ID</label>
            <el-input :value="selectedNode.id" readonly size="small" />
          </div>
          <div class="property-item">
            <label>节点类型</label>
            <el-input :value="getNodeTypeName(selectedNode.type)" readonly size="small" />
          </div>
        </div>

        <div class="property-group">
          <div class="group-title">显示设置</div>
          <div class="property-item">
            <label>名称</label>
            <el-input
              v-model="nodeForm.label"
              size="small"
              placeholder="输入节点名称"
              @change="handleUpdateLabel"
            />
          </div>
          <div class="property-item">
            <label>颜色</label>
            <div class="color-input">
              <el-color-picker
                v-model="nodeForm.color"
                size="small"
                @change="handleUpdateColor"
              />
              <span class="color-hex">{{ nodeForm.color }}</span>
            </div>
          </div>
        </div>

        <div class="property-group">
          <div class="group-title">位置尺寸</div>
          <div class="property-item">
            <label>X 坐标</label>
            <el-input-number
              v-model="nodeForm.x"
              :min="0"
              size="small"
              style="width: 100%"
              @change="handleUpdatePosition"
            />
          </div>
          <div class="property-item">
            <label>Y 坐标</label>
            <el-input-number
              v-model="nodeForm.y"
              :min="0"
              size="small"
              style="width: 100%"
              @change="handleUpdatePosition"
            />
          </div>
          <div class="property-item">
            <label>宽度</label>
            <el-input-number
              v-model="nodeForm.width"
              :min="40"
              :max="500"
              size="small"
              style="width: 100%"
              @change="handleUpdateSize"
            />
          </div>
          <div class="property-item">
            <label>高度</label>
            <el-input-number
              v-model="nodeForm.height"
              :min="40"
              :max="500"
              size="small"
              style="width: 100%"
              @change="handleUpdateSize"
            />
          </div>
        </div>

        <div class="property-group">
          <div class="group-title">备注</div>
          <div class="property-item">
            <el-input
              v-model="nodeForm.note"
              type="textarea"
              :rows="4"
              placeholder="输入备注信息..."
              @change="handleUpdateNote"
            />
          </div>
        </div>

        <div class="action-group">
          <el-button type="danger" @click="handleDelete" size="small" style="width: 100%">
            <el-icon><Delete /></el-icon>
            删除节点
          </el-button>
        </div>
      </template>

      <template v-else-if="selectedConnection">
        <div class="property-group">
          <div class="group-title">连线属性</div>
          <div class="property-item">
            <label>连线ID</label>
            <el-input :value="selectedConnection.id" readonly size="small" />
          </div>
          <div class="property-item">
            <label>起点节点</label>
            <el-input :value="getFromNodeLabel()" readonly size="small" />
          </div>
          <div class="property-item">
            <label>终点节点</label>
            <el-input :value="getToNodeLabel()" readonly size="small" />
          </div>
        </div>

        <div class="property-group">
          <div class="group-title">显示设置</div>
          <div class="property-item">
            <label>标签</label>
            <el-input
              v-model="connectionForm.label"
              size="small"
              placeholder="输入连线标签"
              @change="handleUpdateConnectionLabel"
            />
          </div>
        </div>

        <div class="action-group">
          <el-button type="danger" @click="handleDeleteConnection" size="small" style="width: 100%">
            <el-icon><Delete /></el-icon>
            删除连线
          </el-button>
        </div>
      </template>

      <template v-else>
        <div class="no-selection">
          <el-icon :size="48" color="#dcdfe6"><Document /></el-icon>
          <p>选择一个节点或连线</p>
          <p class="tips">点击画布中的节点或连线以查看和编辑属性</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useFlowStore } from '../stores/flow.js'
import { ElMessage } from 'element-plus'

const flowStore = useFlowStore()

const selectedNode = computed(() => flowStore.selectedNode)
const selectedConnection = computed(() => flowStore.selectedConnection)

const nodeForm = ref({
  label: '',
  color: '#409eff',
  x: 0,
  y: 0,
  width: 140,
  height: 60,
  note: ''
})

const connectionForm = ref({
  label: ''
})

watch(selectedNode, (node) => {
  if (node) {
    nodeForm.value = {
      label: node.label,
      color: node.color,
      x: Math.round(node.x),
      y: Math.round(node.y),
      width: node.width,
      height: node.height,
      note: node.note
    }
  }
}, { deep: true })

watch(selectedConnection, (conn) => {
  if (conn) {
    connectionForm.value = {
      label: conn.label || ''
    }
  }
})

const nodeTypeNames = {
  start: '开始',
  end: '结束',
  task: '任务',
  decision: '判断',
  note: '备注',
  parallel: '并行'
}

function getNodeTypeName(type) {
  return nodeTypeNames[type] || type
}

function getFromNodeLabel() {
  const node = flowStore.nodes.find(n => n.id === selectedConnection.value?.from)
  return node ? node.label : '未知节点'
}

function getToNodeLabel() {
  const node = flowStore.nodes.find(n => n.id === selectedConnection.value?.to)
  return node ? node.label : '未知节点'
}

function handleUpdateLabel() {
  if (selectedNode.value) {
    flowStore.updateNode(selectedNode.value.id, { label: nodeForm.value.label })
    flowStore.saveToHistory()
  }
}

function handleUpdateColor() {
  if (selectedNode.value) {
    flowStore.updateNode(selectedNode.value.id, { color: nodeForm.value.color })
    flowStore.saveToHistory()
  }
}

function handleUpdatePosition() {
  if (selectedNode.value) {
    flowStore.updateNode(selectedNode.value.id, {
      x: nodeForm.value.x,
      y: nodeForm.value.y
    })
    flowStore.saveToHistory()
  }
}

function handleUpdateSize() {
  if (selectedNode.value) {
    flowStore.updateNode(selectedNode.value.id, {
      width: nodeForm.value.width,
      height: nodeForm.value.height
    })
    flowStore.saveToHistory()
  }
}

function handleUpdateNote() {
  if (selectedNode.value) {
    flowStore.updateNode(selectedNode.value.id, { note: nodeForm.value.note })
    flowStore.saveToHistory()
  }
}

function handleUpdateConnectionLabel() {
  if (selectedConnection.value) {
    flowStore.updateConnection(selectedConnection.value.id, { label: connectionForm.value.label })
    flowStore.saveToHistory()
  }
}

function handleDelete() {
  if (selectedNode.value) {
    flowStore.deleteNode(selectedNode.value.id)
    ElMessage.success('节点已删除')
  }
}

function handleDeleteConnection() {
  if (selectedConnection.value) {
    flowStore.deleteConnection(selectedConnection.value.id)
    ElMessage.success('连线已删除')
  }
}
</script>

<style scoped>
.right-panel {
  width: 260px;
  min-width: 260px;
  height: 100%;
  background-color: #fff;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.property-group {
  margin-bottom: 16px;
}

.group-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #ebeef5;
}

.property-item {
  margin-bottom: 12px;
}

.property-item label {
  display: block;
  font-size: 12px;
  color: #606266;
  margin-bottom: 6px;
}

.color-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-hex {
  font-size: 12px;
  color: #909399;
}

.action-group {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: #909399;
}

.no-selection p {
  margin: 8px 0;
  font-size: 14px;
}

.no-selection .tips {
  font-size: 12px;
  color: #c0c4cc;
}
</style>
