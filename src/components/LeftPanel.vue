<template>
  <div class="left-panel">
    <div class="panel-header">
      <el-icon><Share /></el-icon>
      <span>流程图模块</span>
    </div>

    <div class="panel-content">
      <div class="module-group">
        <div class="group-title">基础节点</div>
        <div
          v-for="item in basicNodes"
          :key="item.type"
          class="node-item"
          draggable="true"
          @dragstart="handleDragStart($event, item.type)"
        >
          <div class="node-shape" :style="{ backgroundColor: item.color }">
            <component :is="item.iconComponent" />
          </div>
          <span class="node-label">{{ item.label }}</span>
        </div>
      </div>

      <div class="module-group">
        <div class="group-title">流程节点</div>
        <div
          v-for="item in flowNodes"
          :key="item.type"
          class="node-item"
          draggable="true"
          @dragstart="handleDragStart($event, item.type)"
        >
          <div class="node-shape" :style="{ backgroundColor: item.color }">
            <component :is="item.iconComponent" />
          </div>
          <span class="node-label">{{ item.label }}</span>
        </div>
      </div>

      <div class="module-group">
        <div class="group-title">操作说明</div>
        <div class="help-text">
          <p><el-icon><Pointer /></el-icon> 拖拽节点到画布</p>
          <p><el-icon><Aim /></el-icon> 悬停节点显示连接点</p>
          <p><el-icon><Connection /></el-icon> 点击连接点开始连线</p>
          <p><el-icon><Delete /></el-icon> Delete键删除选中项</p>
          <p><el-icon><Cursor /></el-icon> 拖拽选中节点可移动</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { markRaw } from 'vue'
import {
  VideoPlay,
  Operation,
  Share,
  CircleClose,
  Document,
  Grid
} from '@element-plus/icons-vue'
import { NODE_TYPES } from '../stores/flow.js'

const basicNodes = [
  {
    type: NODE_TYPES.START.type,
    label: NODE_TYPES.START.label,
    color: NODE_TYPES.START.defaultColor,
    iconComponent: markRaw(VideoPlay)
  },
  {
    type: NODE_TYPES.END.type,
    label: NODE_TYPES.END.label,
    color: NODE_TYPES.END.defaultColor,
    iconComponent: markRaw(CircleClose)
  }
]

const flowNodes = [
  {
    type: NODE_TYPES.TASK.type,
    label: NODE_TYPES.TASK.label,
    color: NODE_TYPES.TASK.defaultColor,
    iconComponent: markRaw(Operation)
  },
  {
    type: NODE_TYPES.DECISION.type,
    label: NODE_TYPES.DECISION.label,
    color: NODE_TYPES.DECISION.defaultColor,
    iconComponent: markRaw(Share)
  },
  {
    type: NODE_TYPES.NOTE.type,
    label: NODE_TYPES.NOTE.label,
    color: NODE_TYPES.NOTE.defaultColor,
    iconComponent: markRaw(Document)
  },
  {
    type: NODE_TYPES.PARALLEL.type,
    label: NODE_TYPES.PARALLEL.label,
    color: NODE_TYPES.PARALLEL.defaultColor,
    iconComponent: markRaw(Grid)
  }
]

const emit = defineEmits(['node-drop'])

function handleDragStart(event, nodeType) {
  event.dataTransfer.setData('nodeType', nodeType)
  event.dataTransfer.effectAllowed = 'copy'
}
</script>

<style scoped>
.left-panel {
  width: 220px;
  min-width: 220px;
  height: 100%;
  background-color: #fff;
  border-right: 1px solid #e4e7ed;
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

.module-group {
  margin-bottom: 16px;
}

.group-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  padding-left: 4px;
}

.node-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 8px;
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s ease;
}

.node-item:hover {
  background-color: #ecf5ff;
  border-color: #409eff;
  transform: translateX(4px);
}

.node-item:active {
  cursor: grabbing;
}

.node-shape {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.node-label {
  font-size: 13px;
  color: #606266;
}

.help-text {
  font-size: 12px;
  color: #909399;
  line-height: 1.8;
  padding: 8px;
}

.help-text p {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 4px 0;
}
</style>
