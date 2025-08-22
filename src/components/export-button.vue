<template>
  <div class="export-container">
    <el-button 
      ref="buttonRef" 
      v-click-outside="onClickOutside"
      @click="togglePopover"
    >
      导出
      <el-icon class="el-icon--right"><arrow-down /></el-icon>
    </el-button>

    <el-popover
      ref="popoverRef"
      :virtual-ref="buttonRef"
      trigger="click"
      virtual-triggering
      width="160"
      popper-class="export-popover"
    >
      <template #default>
        <div class="export-options">
          <el-button 
            type="text" 
            class="export-option" 
            @click="handleExport"
          >
            <el-icon><download /></el-icon>
            <span>导出当前数据</span>
          </el-button>
          <el-divider />
          <el-button 
            type="text" 
            class="export-option" 
            @click="handleExportAll"
          >
            <el-icon><download /></el-icon>
            <span>导出全部数据</span>
          </el-button>
        </div>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { ref, unref } from 'vue'
import { ClickOutside as vClickOutside } from 'element-plus'
import { ArrowDown, Download } from '@element-plus/icons-vue'

const buttonRef = ref()
const popoverRef = ref()
const emit = defineEmits(['export', 'exportAll'])

const togglePopover = () => {
  unref(popoverRef).popperRef?.delayHide?.()
}

const onClickOutside = () => {
  unref(popoverRef).popperRef?.delayHide?.()
}

const handleExport = () => {
  unref(popoverRef).hide()
  emit('export')
}

const handleExportAll = () => {
  unref(popoverRef).hide()
  emit('exportAll')
}
</script>

<style scoped>
.export-container {
  display: inline-block;
}

.export-options {
  padding: 5px 0;
}

.export-option {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 8px 16px;
}

.export-option span {
  margin-left: 8px;
}
</style>

<style>
.export-popover.el-popover {
  padding: 5px 0;
  min-width: 160px;
}
.el-divider--horizontal {
  margin: 6px 0;
}
</style>