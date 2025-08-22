<template>
  <div v-loading="loading" element-loading-text="加载中..." element-loading-background="rgba(255, 255, 255, 0.8)">
    <el-tree ref="tree" :default-checked-keys="initialCheckedKeys" :data="data" node-key="id" multiple
      :render-after-expand="false" show-checkbox @check="onCheck" style="width: 80%" :props="defaultProps" />
  </div>

</template>

<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue';
const emit = defineEmits(['change'])
const defaultProps = {
  children: 'children',
  label: 'label',
}
const props = defineProps({
  data: {
    type: Array,
    default: []
  },
  checkedIds: {
    type: Array,
    default: []
  },
});

const treeRef = ref<any>(null);
const isTreeReady = ref(false);
const initialCheckedKeys = ref<any[]>([]);
const loading = ref(false);

// 初始化选中状态
const initCheckedKeys = () => {
  if (props.data.length) {
    initialCheckedKeys.value = [...props.checkedIds];
    nextTick(() => {
      treeRef.value?.setCheckedKeys(props.checkedIds);
    });
  }
};

onMounted(() => {
  isTreeReady.value = true;
  loading.value = true;
  // 确保在下一个tick设置选中
  nextTick(() => {
    if (treeRef.value && props.checkedIds.length > 0) {
      treeRef.value.setCheckedKeys(props.checkedIds);
    }
  });
});

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    if (newData.length) {
      initCheckedKeys();
    }
  },
  { immediate: true, deep: true }
);

// 监听选中ID变化
watch(
  () => props.checkedIds,
  (newVal) => {
    loading.value = false;
    if (newVal.length > 0) {
      nextTick(() => {
        initCheckedKeys();
      });
    }
  },
  { deep: true }
);
// 点击树节点
const onCheck = (item, treeData) => {
  const checkedIds = treeData.checkedKeys
    .filter(node => typeof node === 'string')
    .map(node => node.toString());
  emit('change', checkedIds);
};

</script>