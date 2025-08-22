<template>
  <el-dropdown trigger="click" @command="handleCommand">
    <span class="dropdown-link">
      {{ currentLabel }}
      <el-icon class="el-icon--right">
        <arrow-down />
      </el-icon>
    </span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="item in options" :key="item.value" :command="item.value" :disabled="item.disabled"
          :divided="item.divided">
          <span :class="{ 'active-item': item.value === activeValue }">
            {{ item.label }}
          </span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'

interface DropdownOption {
  label: string
  value: string
  disabled?: boolean
  divided?: boolean
}


// 定义props
const props = defineProps({
  modelValue: {
    type: String,
    default: 'all'
  }
})

// 定义emit事件
const emit = defineEmits(['update:modelValue', 'change'])

// 下拉选项
const options = ref<DropdownOption[]>([
  { label: '全部', value: 'all' },
  { label: '我创建的', value: 'createdByMe' },
  { label: '分享给我的', value: 'sharedWithMe' },
  { label: '今年新签约项目', value: 'thisYear', divided: true },
  { label: '往年在建项目', value: 'previousYears' }
])

// 当前选中的值
const activeValue = ref(props.modelValue)

// 当前显示的标签
const currentLabel = computed(() => {
  const item = options.value.find(opt => opt.value === activeValue.value)
  return item ? item.label : '全部'
})

// 处理选择事件
const handleCommand = (command: string) => {
  activeValue.value = command
  emit('update:modelValue', command)
  emit('change', command)
}
</script>

<style scoped>
.dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
  font-size: 14px;
  padding: 0 12px;
}

.active-item {
  color: var(--el-color-primary);
  font-weight: 500;
}
</style>