<template>
    <div>
        <div class="container">
            <div class="list-content-left">
                <div class="dictionary-title">
                    <span class="title">检索字典</span>
                    <span class="add-but" @click="handleAdd"><el-icon style="font-weight: 800;">
                            <Plus />
                        </el-icon></span>
                </div>
                <DictList :list="dictData" @select="handleSelect" @delete="handleDelete" @edit="handleEdit"/>
            </div>
            <div class="list-content-right">
                <TableCustom :columns="columns" :tableData="tableData" :total="page.total" :page-change="changePage"
                    :delFunc="handleDelete2" :editFunc="handleEdit2">
                    <template #toolbarBtn>
                        <el-button type="success" :icon="CirclePlusFilled" @click="handleAdd2">新增</el-button>
                    </template>
                </TableCustom>
            </div>
        </div>
        <el-dialog :title="isEdit ? '编辑字典' : '新增字典'" v-model="visible" width="500px" destroy-on-close
            :close-on-click-modal="false" @close="closeDialog">
            <TableEdit :form-data="rowData" :options="options" :edit="isEdit" :update="handleSave"></TableEdit>
        </el-dialog>
        <el-dialog :title="isEdit ? '编辑字典项' : '新建字典项'" v-model="visible2" width="500px" destroy-on-close
            :close-on-click-modal="false" @close="closeDialog">
            <TableEdit :form-data="rowData2" :options="options2" :edit="isEdit" :update="handleSaveValue"></TableEdit>
        </el-dialog>
    </div>

</template>

<script setup lang="ts" name="system-menu">
import { ref, reactive } from 'vue';
import { CirclePlusFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { FormOption } from '@/types/form-option';
import DictList from '@/components/dictList.vue'
import { getEnumsList, postEnumsSave, getEnumsByType, postEnumsTypeSave, deleteEnums, deleteEnumsType } from '@/api/manager';
import TableCustom from '@/components/table-custom.vue';


// 左侧菜单相关
interface DictItem {
    id: number | string
    typeName?: string
    type?: string
    value?: string
    parentValue?: string
}
const dictData = ref<DictItem[]>([])
const isEdit = ref(false);
const visible = ref(false);
const visible2 = ref(false);
const rowData = ref<any>({});
const rowData2 = ref<any>({});
// 新增字典相关
let options = ref<FormOption>({
    labelWidth: '100px',
    span: 20,
    list: [
        { type: 'input', label: '字典ID', placeholder: '请填写字典ID', prop: 'type', required: true, disabled: false },
        { type: 'input', label: '字典名称', placeholder: '请填写字典名称', prop: 'name', required: true },
    ]
})

// 父级目录
const parentOpts = ref([])

// 新增字典项相关
let options2 = ref<FormOption>({
    labelWidth: '100px',
    span: 20,
    list: [
        { type: 'input', label: '字典值', placeholder: '请填写字典值', prop: 'value', required: true },
        {
            type: 'select',
            label: '是否存在父级',
            prop: 'parent',
            placeholder: '请选择父级',
            clearable: true,
            opts: parentOpts.value
        },
        {
            type: 'select',
            label: '父级字典值',
            prop: 'parentValue',
            placeholder: '请选择父级字典值',
            required: true,
            opts: [] // 初始为空，选择父级后会动态填充
        }
    ]
})

// 表格相关
let columns = ref([
    { prop: 'id', label: '字典项ID', width: 200 },
    { prop: 'value', label: '字典值' },
    { prop: 'operator', label: '操作', width: 300 },
])
const page = reactive({
    index: 1,
    size: 20,
    total: 0,
})
const tableData = ref<any[]>([]);

// 选中的字典项
const checkDictName = ref<DictItem>({ id: '', type: '', typeName: '' });

const getData = () => {
    getEnumsList().then((res) => {
        if (res.data.success) {
            dictData.value = res.data.payload.payload;
            parentOpts.value = dictData.value.map(item => ({
                label: item.typeName,
                value: item.type
            }));
        } else {
            ElMessage.error(res.data.message || '获取数据失败');
        }
    }).catch((error) => {
        ElMessage.error('获取数据失败，请稍后再试' + error);
    });
}

// 选中字典项时获取对应的字典值
const handleSelect = (item: DictItem) => {
    checkDictName.value = item;
    tableData.value = [];
    const params = {
        type: item.type,
    };
    getEnumsByType(params).then((res) => {
        if (res.data.success) {
            tableData.value = res.data.payload.payload;
            page.total = res.data.payload.payload.length;
            rowData2.value = { type: item.id, typeName: item.typeName };
        } else {
            ElMessage.error(res.data.message || '获取字典项失败');
        }
    }).catch((error) => {
        ElMessage.error('获取字典项失败，请稍后再试' + error);
    });
};

const closeDialog = () => {
    visible.value = false;
    visible2.value = false;
    rowData.value = {}; // 清空表单数据
    rowData2.value = {}; // 清空表单数据
};

const changePage = (val: number) => {
    page.index = val;
    getData();
};

// 删除字典
const handleDelete = (item) => {
    deleteEnumsType({ id: item }).then(() => {
        getData(); // 重新获取字典列表
    })
}
// 删除字典项
const handleDelete2 = (item) => {
    deleteEnums({ id: item.id }).then(() => {
        handleSelect(checkDictName.value); // 重新加载当前字典项
    })
}

// 编辑字典
const handleEdit = (item) => {
    options.value.list[0].disabled = true; // 禁用字典ID输入框
    isEdit.value = true;
    visible.value = true;
    rowData.value = { ...item, name: item.typeName }; // 传入当前字典项数据
}
// 编辑字典项
const handleEdit2 = (item) => {
    options2.value.list = [{ type: 'input', label: '字典值', placeholder: '请填写字典值', prop: 'value', required: true }]
    isEdit.value = true;
    visible2.value = true;
    rowData2.value = { ...item }; // 传入当前字典项数据
}

// 点击添加
const handleAdd = () => {
    options.value.list[0].disabled = false; // 禁用字典ID输入框
    isEdit.value = false; // 重置编辑状态
    visible.value = true;
}
const handleAdd2 = () => {
    options2.value.list = [
        { type: 'input', label: '字典值', placeholder: '请填写字典值', prop: 'value', required: true },
        {
            type: 'select',
            label: '是否存在父级',
            prop: 'parent',
            placeholder: '请选择父级',
            clearable: true,
            opts: parentOpts.value
        },
        {
            type: 'select',
            label: '父级字典值',
            prop: 'parentValue',
            placeholder: '请选择父级字典值',
            required: true,
            opts: [] // 初始为空，选择父级后会动态填充
        }
    ]
    isEdit.value = false; // 重置编辑状态
    visible2.value = true;
}

// 新增/编辑字典类型
const handleSave = (item) => {
    // 区分新增和编辑
    if (isEdit.value) {
        // 编辑操作
        const params = {
            type: item.type,
            typeName: item.name,
        }
        postEnumsTypeSave(params).then((res) => {
            if (res.data.success) {
                getData(); // 重新获取字典列表
                closeDialog();
                ElMessage.success('编辑字典成功');
            } else {
                ElMessage.error(res.data.message || '编辑失败');
            }
        }).catch((error) => {
            ElMessage.error('编辑字典失败，请稍后再试' + error);
        });
        return;
    }

    // 检查type是否已存在
    if (item.type && dictData.value.some(dict => dict.type === item.type)) {
        ElMessage.warning(`字典ID ${item.type} 已存在，请勿重复添加`);
        return;
    }
    const params = {
        typeName: item.name,
        type: item.type || '',
    }
    postEnumsTypeSave(params).then((res) => {
        if (res.data.success) {
            getData(); // 重新获取字典列表
            closeDialog();
            ElMessage.success('新增字典成功');
        } else {
            ElMessage.error(res.data.message || '新增失败');
        }
    }).catch((error) => {
        ElMessage.error('新增字典失败，请稍后再试' + error);
    });
}
// 新增字典项
const handleSaveValue = (item) => {
    // 区分新增和编辑
    if (isEdit.value) {
        // 编辑操作
        const params = {
            id: item.id,
            typeName: item.typeName,
            parentValue: rowData2.value.parentValue || '',
            type: item.type || '',
            value: item.value,
        }
        postEnumsSave(params).then((res) => {
            if (res.data.success) {
                handleSelect(checkDictName.value); // 重新加载当前字典项
                closeDialog();
                ElMessage.success('编辑字典项成功');
            } else {
                ElMessage.error(res.data.message || '编辑失败');
            }
        }).catch((error) => {
            ElMessage.error('编辑字典项失败，请稍后再试' + error);
        });
        return;
    }

    const params = {
        type: checkDictName.value.type,
        typeName: checkDictName.value.typeName,
        value: item.value,
        parentValue: item.parentValue ? item.parentValue : '',
    }
    postEnumsSave(params).then((res) => {
        if (res.data.success) {
            ElMessage.success('新增字典成功');
            handleSelect(checkDictName.value); // 重新加载当前字典项
            closeDialog();
        } else {
            ElMessage.error(res.data.message || '新增失败');
        }
    }).catch((error) => {
        ElMessage.error('新增字典失败，请稍后再试');
    });
}

getData()
</script>

<style lang="less" scoped>
.container {
    display: flex;
    height: calc(100vh - 200px);
    overflow: hidden;
    padding: 0;

    .list-content-left {
        position: relative;
        width: 200px;
        height: 100%;
        color: #5B5B5B;
        border-right: 1px solid #E6E6E6;
        padding-right: 1px;

        .dictionary-title {
            padding: 16px;
            padding-bottom: 0;
            display: flex;
            justify-content: space-between;

            .title {
                font-weight: 600;
                font-size: 16px;
            }

            .add-but {
                cursor: pointer;

                i {
                    font-size: 18px;
                    font-weight: 800;
                    color: #000;
                }
            }
        }

        .search-wrapper {
            text-align: center;
            padding-top: 16px;

            .search-input {
                width: 168px;
                height: 32px;

                .ant-input {
                    height: 32px;
                    border-radius: 2px;
                }

                .ant-input-suffix {
                    color: #C3CACF;
                    cursor: pointer;

                    &:hover {
                        color: #4C7DEE;
                    }
                }
            }
        }

        .left-spin {
            height: 100%;

            .ant-spin-container {
                height: 100%;
            }
        }

        .name-list {
            margin-top: 16px;
            min-height: 410px;
            height: calc(100vh - 280px);
            overflow-y: auto;

            .name-list-item {
                position: relative;
                display: flex;
                height: 32px;
                line-height: 32px;
                text-align: left;
                color: #5B5B5B;
                cursor: pointer;

                &.active,
                &:hover {
                    border-left: 2px #79ac43 solid;
                    color: #4C7DEE;
                    position: relative;
                    left: -2px;
                }

                .item-name {
                    display: inline-block;
                    margin-left: 16px;
                    width: 155px;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }

                .iconfont {
                    display: none;
                    float: right;
                    margin-left: 12px;
                }

                &:hover {
                    i {
                        display: inline-block;
                    }
                }

                i {
                    right: 10px;
                    width: 18px;
                    height: 18px;
                    color: #C3CACF;
                    margin-top: 7px;
                    display: inline-block;
                }
            }
        }

        .create-dictionary {
            position: absolute;
            bottom: 20px;
            left: 34px;
            width: 132px;
            height: 36px;
            border: 1px solid #E6E6E6;
            border-radius: 20px;
            text-align: center;
            color: #5B5B5B;
            line-height: 36px;
            cursor: pointer;

            &:hover {
                color: #4C7DEE;
                border: 1px solid #4C7DEE;
            }

            .icon-increase {
                margin-right: 10px;
            }
        }
    }

    .list-content-right {
        color: #5B5B5B;
        // width: calc(100% - 220px);
        width: 100%;
        padding: 24px;

        .list-top-container {
            margin: 16px 16px 16px 0;

            .search-wrapper {
                display: inline-block;

                .search-input {
                    width: auto;
                    height: 32px;

                    .ant-input {
                        width: 239px;
                        height: 32px;
                    }

                    .ant-input-suffix {
                        color: #C3CACF;
                        cursor: pointer;

                        &:hover {
                            color: #4C7DEE;
                        }
                    }
                }

                .reset-btn {
                    cursor: pointer;
                    margin-left: 8px;
                    line-height: 32px;
                    padding: 0 8px;
                }
            }

            .operate-box {
                float: right;

                .ant-btn {
                    margin-right: 8px;
                }

                .ant-btn-primary {
                    color: white;
                }
            }
        }

        .list-content-container {
            .list-wapper {
                overflow: auto;
                margin-top: 8px;

                .list-item-head {
                    font-weight: 600;
                    border: none;
                    color: #42444C;
                    border-bottom: 1px solid rgba(195, 202, 207, 0.3);
                }

                .list-item {
                    display: flex;
                    line-height: 40px;
                    border-radius: 2px;
                    color: #5B5B5B;
                    border-bottom: 1px solid rgba(195, 202, 207, 0.3);
                    height: 40px;

                    .list-item-left {
                        flex: 1;
                        padding-left: 30px;
                        text-align: left;
                        overflow: hidden;
                        white-space: nowrap;
                        text-overflow: ellipsis;
                    }

                    .list-item-middle {
                        flex: 1;
                        text-align: left;
                        overflow: hidden;
                        white-space: nowrap;
                        text-overflow: ellipsis;
                    }

                    .list-item-right {
                        width: 200px;
                        text-align: center;

                        .edit-btn {
                            margin-right: 10px;
                        }

                        .edit-btn,
                        .delete-btn {
                            cursor: pointer;
                            display: none;
                            width: 60px;
                            height: 30px;
                            line-height: 30px;
                        }
                    }
                }

                .list-item-head {
                    display: flex;
                    line-height: 44px;

                    .list-item-left {
                        flex: 1;
                        padding-left: 30px;
                    }

                    .list-item-middle {
                        flex: 1;
                        text-align: left;
                    }

                    .list-item-right {
                        width: 200px;
                        text-align: right;
                        padding-right: 30px;
                    }
                }

                .no-data {
                    width: 200px;
                    margin: 179px auto 254px;

                    img {
                        width: 200px;
                    }

                    .no-date-text {
                        color: #b3b3b3;
                        margin: 10px 0 0 47px;
                    }
                }
            }

            .page-wrapper {
                margin-top: 22px;
                text-align: right;

                .list-count {
                    float: left;
                    margin: 0 0 22px 16px;

                    span {
                        margin: 0 4px;
                    }
                }
            }
        }

        .no-data-blue {
            margin: 220px auto 254px;
            width: 200px;

            img {
                width: 200px;
            }

            .no-date-text {
                color: #b3b3b3;
                margin: 16px 0 0 30px;
            }
        }
    }
}
</style>