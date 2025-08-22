<template>
  <el-tabs v-model="activeTab" type="card">
    <el-tab-pane :label="`未读消息(${unreadMessages.length})`" name="unread">
      <el-table :data="unreadMessages" :show-header="false" style="width: 100%">
        <el-table-column>
          <template #default="scope">
            <span class="message-title">{{ scope.row.message }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdDt" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdDt) }}
          </template>
        </el-table-column>
        <el-table-column width="120">
          <template #default="scope">
            <el-button size="small" @click="markAsRead(scope.row.id)">标为已读</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="handle-row">
        <el-button type="primary" @click="markAllAsRead">全部标为已读</el-button>
      </div>
    </el-tab-pane>

    <el-tab-pane :label="`已读消息(${readMessages.length})`" name="read">
      <el-table :data="readMessages" :show-header="false" style="width: 100%">
        <el-table-column>
          <template #default="scope">
            <span class="message-title">{{ scope.row.message }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdDt" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdDt) }}
          </template>
        </el-table-column>
        <el-table-column width="120">
          <template #default="scope">
            <el-button type="danger" size="small" @click="deleteMessage(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="handle-row">
        <el-button type="danger" @click="deleteAllRead">删除全部</el-button>
      </div>
    </el-tab-pane>
  </el-tabs>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMessageList,
  updateMessageStatus,
  deleteMessageById
} from '@/api/manager'
import dayjs from 'dayjs';

const activeTab = ref('unread')
const messageList = ref<any[]>([]) // 明确指定为数组类型

// 计算属性：未读消息 (isView === 'N')
const unreadMessages = computed(() => {
  return Array.isArray(messageList.value)
    ? messageList.value.filter(msg => msg.isView === 'N')
    : []
})

// 计算属性：已读消息 (isView === 'Y')
const readMessages = computed(() => {
  return Array.isArray(messageList.value)
    ? messageList.value.filter(msg => msg.isView === 'Y')
    : []
})

// 日期格式化
const formatDate = (dateString: string) => {
  return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss')
}

// 加载消息数据
const loadMessages = async () => {
  try {
    const res = await getMessageList()
    // 处理不同的响应结构
    messageList.value = Array.isArray(res.data.payload)
      ? res.data.payload
      : (Array.isArray(res.data.payload) ? res.data.payload : [])

  } catch (error) {
    ElMessage.error('加载消息失败')
    messageList.value = [] // 确保出错时也是数组
  }
}

// 标记单条为已读
const markAsRead = async (messageId) => {
  try {
    const params = [messageId]
    await updateMessageStatus(params)
    await loadMessages() // 重新加载数据
    ElMessage.success('标记已读成功')
  } catch (error) {
    ElMessage.error('标记已读失败')
  }
}

// 标记全部为已读
const markAllAsRead = async () => {
  ElMessageBox.confirm('确定要将未读消息全部标记为已读吗？', '提示', {
    type: 'warning'
  })
    .then(async () => {
      try {
        const unreadIds = unreadMessages.value.map(msg => msg.id)
        if (unreadIds.length === 0) {
          ElMessage.warning('没有未读消息可标记')
          return
        }
        const params = [...unreadIds]
        await updateMessageStatus(params)
        await loadMessages()
        ElMessage.success('全部标记已读成功')
      } catch (error) {
        ElMessage.error('全部标记已读失败')
      }
    })
    .catch(() => { });
}

// 删除单条消息
const deleteMessage = async (messageId) => {
  ElMessageBox.confirm('确定要删除该消息吗？', '提示', {
    type: 'warning'
  })
    .then(async () => {
      try {
        const params = [messageId]
        await deleteMessageById(params)
        await loadMessages()
        ElMessage.success('删除成功')
      } catch (error) {
        ElMessage.error('删除失败')
      }
    })
    .catch(() => { });
}

// 删除全部已读
const deleteAllRead = async () => {
  ElMessageBox.confirm('确定要删除全部消息吗？', '提示', {
    type: 'warning'
  })
    .then(async () => {
      try {
        const readIds = readMessages.value.map(msg => msg.id)
        if (readIds.length === 0) {
          ElMessage.warning('没有已读消息可删除')
          return
        }
        const params = [...readIds]
        await deleteMessageById(params)
        await loadMessages()
        ElMessage.success('全部删除成功')
      } catch (error) {
        ElMessage.error('全部删除失败')
      }
    })
    .catch(() => { });
}

// 初始化加载数据
onMounted(() => {
  loadMessages()
})
</script>

<style scoped>
.message-title {
  cursor: pointer;
  color: var(--el-color-primary);
}

.handle-row {
  margin-top: 30px;
}
</style>