<template>
    <div class="table-container">
        <div class="table-toolbar" v-if="hasToolbar">
            <div class="table-toolbar-left">
                <slot name="toolbarBtn"></slot>
            </div>
            <div class="table-toolbar-right flex-center">
                <template v-if="multipleSelection.length > 0">
                    <!-- <el-tooltip effect="dark" content="删除选中" placement="top">
                        <el-icon class="columns-setting-icon" @click="delSelection(multipleSelection)">
                            <Delete />
                        </el-icon>
                    </el-tooltip>
                    <el-divider direction="vertical" /> -->
                </template>
                <el-tooltip effect="dark" content="刷新" placement="top">
                    <el-icon class="columns-setting-icon" @click="refresh">
                        <Refresh />
                    </el-icon>
                </el-tooltip>
                <el-divider direction="vertical" />
                <el-tooltip effect="dark" content="列设置" placement="top">
                    <el-dropdown :hide-on-click="false" size="small" trigger="click">
                        <el-icon class="columns-setting-icon">
                            <Setting />
                        </el-icon>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item v-for="c in columns">
                                    <el-checkbox v-model="c.visible" :label="c.label" />
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </el-tooltip>
            </div>
        </div>
        <div class="table-wrapper">
            <el-table 
                class="mgb20" 
                :style="{ width: '100%' }" 
                :border="tableBorder"
                :data="tableData" 
                :row-key="rowKey"
                @selection-change="handleSelectionChange" 
                table-layout="auto"
                :max-height="maxHeight">
                <template v-for="item in columns" :key="item.prop">
                    <el-table-column 
                        v-if="item.visible" 
                        :prop="item.prop" 
                        :label="item.label" 
                        :width="item.width"
                        :type="item.type" 
                        :align="item.align || 'center'"
                        :show-overflow-tooltip="item.showOverflow !== false">

                        <template #default="{ row, column, $index }" v-if="item.type === 'index'">
                            {{ getIndex($index) }}
                        </template>
                        <template #default="{ row, column, $index }" v-if="!item.type">
                            <slot :name="item.prop" :rows="row" :index="$index">
                                <template v-if="item.prop == 'operator'">
                                    <!-- <el-button v-if="addRoleFunc" type="warning" size="small" :icon="RefreshRight" @click="addRoleFunc(row)">
                                        添加角色
                                    </el-button> -->
                                    <el-button v-if="permissionsFunc" type="warning" size="small" :icon="RefreshRight" @click="permissionsFunc(row)">
                                        分配权限
                                    </el-button>
                                    <el-button v-if="viewFunc" type="warning" size="small" :icon="View" @click="viewFunc(row)">
                                        查看
                                    </el-button>
                                    <el-button v-if="editFunc" type="primary" size="small" :icon="Edit" @click="editFunc(row)">
                                        编辑
                                    </el-button>
                                    <el-button v-if="editPaymentFunc" type="primary" size="small" :icon="Edit" @click="editPaymentFunc(row)">
                                        编辑/回款
                                    </el-button>
                                    <el-button v-if="shareFunc" type="success" size="small" :icon="Share" @click="shareFunc(row)">
                                        分享
                                    </el-button>
                                    <el-button v-if="editPwFunc" type="warning" size="small" :icon="RefreshRight" @click="editPwFunc(row)">
                                        重置密码
                                    </el-button>
                                    <el-button v-if="delFunc" type="danger" size="small" :icon="Delete" @click="handleDelete(row)">
                                        删除
                                    </el-button>
                                </template>
                                <span v-else-if="item.formatter">
                                    {{ item.formatter(row[item.prop]) }}
                                </span>
                                <span v-else>
                                    {{ row[item.prop] }}
                                </span>
                            </slot>
                        </template>
                    </el-table-column>
                </template>
            </el-table>
        </div>
        <el-pagination 
            v-if="hasPagination" 
            :current-page="currentPage" 
            :page-size="pageSize" 
            :background="true"
            :layout="layout" 
            :total="total" 
            @current-change="handleCurrentChange" />
    </div>
</template>

<script setup lang="ts">
import { toRefs, PropType, ref, onMounted } from 'vue'
import { Delete, Edit, View, Refresh, Setting, Share, RefreshRight } from '@element-plus/icons-vue';
import { ElMessageBox } from 'element-plus';

const props = defineProps({
    // 表格相关
    tableBorder: {
        type: Boolean,
        default: true
    },
    tableData: {
        type: Array,
        default: []
    },
    columns: {
        type: Array as PropType<any[]>,
        default: []
    },
    rowKey: {
        type: String,
        default: 'id'
    },
    hasToolbar: {
        type: Boolean,
        default: true
    },
    // 分页相关
    hasPagination: {
        type: Boolean,
        default: true
    },
    total: {
        type: Number,
        default: 0
    },
    currentPage: {
        type: Number,
        default: 1
    },
    pageSize: {
        type: Number,
        default: 10
    },
    // 表格高度控制
    maxHeight: {
        type: [Number, String],
        default: null
    },
    // 自动计算高度
    autoHeight: {
        type: Boolean,
        default: false
    },
    layout: {
        type: String,
        default: 'total, prev, pager, next'
    },
    // 删除功能
    delFunc: {
        type: Function,
        default: undefined
    },
    // 查看功能
    viewFunc: {
        type: Function,
        default: undefined
    },
    // 编辑功能
    editFunc: {
        type: Function,
        default: undefined
    },
    // 编辑/回款功能
    editPaymentFunc: {
        type: Function,
        default: undefined
    },
    // 修改密码功能
    editPwFunc: {
        type: Function,
        default: undefined
    },
    // 分享功能
    shareFunc: {
        type: Function,
        default: undefined
    },
    // 添加角色功能
    addRoleFunc: {
        type: Function,
        default: undefined
    },
    // 分配权限功能
    permissionsFunc: {
        type: Function,
        default: undefined
    },
    delSelection: {
        type: Function,
        default: () => { }
    },
    refresh: {
        type: Function,
        default: () => { }
    },
    changePage: {
        type: Function,
        default: () => { }
    }
})

let {
    tableData,
    columns,
    rowKey,
    hasToolbar,
    hasPagination,
    total,
    currentPage,
    pageSize,
    maxHeight: propMaxHeight,
    autoHeight,
    layout,
} = toRefs(props)

const maxHeight = ref(propMaxHeight.value)

// 自动计算表格高度
const calculateTableHeight = () => {
    if (autoHeight.value) {
        const windowHeight = window.innerHeight
        const toolbarHeight = hasToolbar.value ? 50 : 0
        const paginationHeight = hasPagination.value ? 50 : 0
        const margin = 20 // 其他边距
        maxHeight.value = windowHeight - toolbarHeight - paginationHeight - margin
    }
}

onMounted(() => {
    if (autoHeight.value) {
        calculateTableHeight()
        window.addEventListener('resize', calculateTableHeight)
    }
})

columns.value.forEach((item) => {
    if (item.visible === undefined) {
        item.visible = true
    }
    if (item.showOverflow === undefined) {
        item.showOverflow = true
    }
})

// 当选择项发生变化时会触发该事件
const multipleSelection = ref([])
const handleSelectionChange = (selection: any[]) => {
    multipleSelection.value = selection
}

// 当前页码变化的事件
const handleCurrentChange = (val: number) => {
    props.changePage(val)
}

const handleDelete = (row: any) => {
    ElMessageBox.confirm('确定要删除吗？', '提示', {
        type: 'warning'
    })
        .then(async () => {
            props.delFunc(row);
        })
        .catch(() => { });
};

const getIndex = (index: number) => {
    return index + 1 + (currentPage.value - 1) * pageSize.value
}
</script>

<style scoped>
.table-container {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.table-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 10px;
    flex-shrink: 0;
}

.table-wrapper {
    flex: 1;
    overflow: hidden;
    margin-bottom: 20px;
}

.columns-setting-icon {
    display: block;
    font-size: 18px;
    cursor: pointer;
    color: #676767;
}

:deep(.el-table) {
    height: 100%;
}

:deep(.el-table__body-wrapper) {
    overflow-x: hidden;
}

:deep(.el-table .cell) {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}
</style>

<style>
.table-header .cell {
    color: #333;
    font-weight: bold;
}
</style>