<template>
  <div class="dict-list-container">
    <div v-for="item in dictList" :key="item.id" class="dict-item" :class="{ 'is-active': activeId === item.id }"
      @click="handleSelect(item)">
      <div class="dict-name">{{ item.typeName }}</div>
      <div class="dict-actions">
        <el-dropdown trigger="click" @command="handleCommand($event, item)">
          <el-icon :size="12" style="transform: rotate(90deg)">
            <MoreFilled />
          </el-icon>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="edit">编辑</el-dropdown-item>
              <el-dropdown-item command="delete">删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="dict-list">
import { ref, defineProps, defineEmits, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'

interface DictItem {
  id: number | string
  typeName?: string
  type?: string
  value?: string
  parentValue?: string
}

const props = defineProps({
  list: {
    type: Array as () => DictItem[],
    default: () => []
  }
})

const emit = defineEmits(['select', 'delete', 'edit'])
const dictList = ref<DictItem[]>(props.list)
const activeId = ref<number | string | null>(null)

// 默认选中第一项
const selectFirstItem = () => {
  if (dictList.value.length > 0 && !activeId.value) {
    activeId.value = dictList.value[0].id
    emit('select', dictList.value[0])
  }
}

// 监听list变化，重新设置默认选中
watch(() => props.list, (newList) => {
  dictList.value = newList
  selectFirstItem()
}, { immediate: true })

// 选中项
const handleSelect = (item: DictItem) => {
  activeId.value = item.id
  emit('select', item)
}

// 处理下拉菜单命令
const handleCommand = (command: string, item: DictItem) => {
  switch (command) {
    case 'edit':
      emit('edit', item)
      break
    case 'delete':
      handleDelete(item)
      break
  }
}

// 删除
const handleDelete = (item: DictItem) => {
  ElMessageBox.confirm(`确定删除 "${item.typeName}" 字典组吗?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    emit('delete', item.id)
    ElMessage.success('删除成功')
    activeId.value = null // 清除当前选中项
    // 如果删除的是当前选中的项，重新选择第一项
  }).catch(() => { })
}
</script>

<style scoped lang="less">
.dict-list-container {
  margin-top: 16px;
  width: 100%;
  border-radius: 4px;
}

.dict-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background-color: #f5f7fa;
  }

  &.is-active {
    background-color: #ecf5ff;
    color: #409eff;
  }

  &:last-child {
    border-bottom: none;
  }

  .dict-name {
    flex: 1;
    font-size: 12px;
    color: rgba(21, 22, 24, .72);
  }

  .dict-actions {
    display: flex;
    align-items: center;
    color: #909399;

    &:hover {
      color: #409eff;
    }
  }
}
</style>