<template>
    <div>
        <TableSearch :query="query" :options="searchOpt" :search="handleSearch" />
        <div class="container">
            <TableCustom :columns="columns" :tableData="tableData" :total="page.total"
                :permissionsFunc="handlePermissions" :delFunc="handleDelete" :page-change="changePage"
                :editFunc="handleEdit">
                <template #toolbarBtn>
                    <el-button type="success" :icon="CirclePlusFilled" @click="visible = true">新增</el-button>
                </template>
                <template #status="{ rows }">
                    <el-tag type="success" v-if="rows.status">启用</el-tag>
                    <el-tag type="danger" v-else>禁用</el-tag>
                </template>
            </TableCustom>
        </div>
        <el-dialog :title="isEdit ? '编辑' : '新增'" v-model="visible" width="700px" destroy-on-close
            :close-on-click-modal="false" @close="closeDialog">
            <TableEdit :form-data="rowData" :options="options" :edit="isEdit" :update="updateData" />
        </el-dialog>
        <el-dialog title="查看详情" v-model="visible1" width="700px" destroy-on-close>
            <TableDetail :data="viewData">
                <template #status="{ rows }">
                    <el-tag type="success" v-if="rows.status">启用</el-tag>
                    <el-tag type="danger" v-else>禁用</el-tag>
                </template>
            </TableDetail>
        </el-dialog>
        <el-dialog title="权限管理" v-model="visible2" width="700px" destroy-on-close>
            <div class="limit-tree-container">
                <LimitTree :data="limitData" :checkedIds="limitChecked" node-key="id" v-model="limitChecked"
                    @change="handleLimitChange" />
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="visible2 = false">取消</el-button>
                    <el-button type="primary" @click="handleEditPer">确定</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts" name="system-role">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Role } from '@/types/role';
import { findRolePage, deleteRole, addRole, findRolePermission, findPermissionList, editRolePermission } from '@/api/manager';
import TableCustom from '@/components/table-custom.vue';
import TableDetail from '@/components/table-detail.vue';
import LimitTree from '@/components/limit-tree.vue';
import { CirclePlusFilled } from '@element-plus/icons-vue';
import { FormOption, FormOptionList } from '@/types/form-option';

onMounted(() => {
    getPermissionList(); // 初始化加载权限树
});

// 查询相关
const query = reactive({
    roleName: '',
});
const searchOpt = ref<FormOptionList[]>([
    { type: 'input', label: '角色名称：', prop: 'roleName' }
])
const handleSearch = () => {
    changePage(1);
};

// 权限
const limitData = ref([]);
const limitChecked = ref([]);
const roleInfo = ref({});
const visible2 = ref(false);

// 表格相关
let columns = ref([
    { type: 'index', label: '序号', width: 55, align: 'center' },
    { prop: 'name', label: '角色名称' },
    { prop: 'code', label: '标识' },
    { prop: 'remark', label: '描述' },
    { prop: 'operator', label: '操作', width: 300 },
])
const page = reactive({
    index: 1,
    size: 10,
    total: 0,
})
const tableData = ref<Role[]>([]);
const getData = async () => {
    const params = {
        pageQo: {
            pageNo: page.index,
            pageSize: page.size,
        },
        roleName: query.roleName,
    }
    const res = await findRolePage(params)
    tableData.value = res.data.payload;
    page.total = res.data.total;
};
getData();
const changePage = (val: number) => {
    page.index = val;
    getData();
};

// 新增/编辑弹窗相关
const options = ref<FormOption>({
    labelWidth: '150px',
    span: 20,
    list: [
        { type: 'input', label: '角色名称', prop: 'name', required: true },
        { type: 'input', label: '角色标识', prop: 'code', required: false },
        { type: 'input', label: '角色描述', prop: 'remark', required: false },
    ]
})
const visible = ref(false);
const isEdit = ref(false);
const rowData = ref({});
const handleEdit = (row: Role) => {
    rowData.value = { ...row };
    isEdit.value = true;
    visible.value = true;
};
const updateData = (row: any) => {
    if (isEdit.value) {
        handleAddRole(row);
    } else {
        handleAddRole(row);
    }
};
const closeDialog = () => {
    visible.value = false;
    isEdit.value = false;
    rowData.value = {};
};

// 查看详情弹窗相关
const visible1 = ref(false);
const viewData = ref({
    row: {},
    list: [],
    column: 1
});

// 删除相关
const handleDelete = async (row: Role) => {
    const queryData = {
        roleId: row.id
    }
    const res = await deleteRole(queryData)
    if (res.data.success) {
        ElMessage.success('删除成功');
    } else {
        ElMessage.error(res.data.message || '删除失败');
        return;
    }
    getData();
}

// 新建/编辑角色api
const handleAddRole = async (row: { name: any; code: any; id: any; remark: any; }) => {
    const queryData = {
        name: row.name,
        code: row.code,
        id: row.id || '', // 如果是编辑，传入id
        remark: row.remark || '', // 描述
    }
    const res = await addRole(queryData)
    if (res.data.success) {
        ElMessage.success(`${isEdit.value ? '编辑' : '新增'}成功`);
    } else {
        ElMessage.error(res.data.message || `${isEdit.value ? '编辑' : '新增'}失败`);
        return;
    }
    closeDialog();
    getData();
};

// 分配权限
const handlePermissions = async (row: Role) => {
    roleInfo.value = row;
    visible2.value = true;
    await getRolePermission(row.id);
};
// 查询角色权限
const getRolePermission = async (roleId: any) => {
    limitChecked.value = [];
    const queryData = { roleId };
    const res = await findRolePermission(queryData);
    if (res.data.success) {
        const checkedKeys: string[] = [];
        const payload = res.data.payload;
        // 扁平化权限code
        for (const key in payload) {
            payload[key].forEach((item: any) => {
                checkedKeys.push(item.code);
            });
        }
        limitChecked.value = checkedKeys;
    } else {
        ElMessage.error(res.data.message || '获取角色权限失败');
    }
};
// 查询权限树
const getPermissionList = async () => {
    limitData.value = [];
    let data = [];
    const res = await findPermissionList();
    if (res.data.success) {
        let payload = res.data.payload;
        let index = 0;
        // 处理权限树数据，对象转数组
        for (const key in payload) {
            data.push({
                id: index,
                label: key,
                children: []
            })
            // 添加二级最终构建出权限树
            payload[key].forEach((item: any) => {
                data[index].children.push({
                    id: item.code,
                    label: item.name,
                });
            });
            index++;
        }
        limitData.value = data;
    } else {
        ElMessage.error(res.data.message || '获取权限列表失败');
    }
};

const handleLimitChange = (val: any) => {
    limitChecked.value = val;
};

const handleEditPer = async () => {
    const queryData = {
        ...roleInfo.value,
        permissionList: limitChecked.value
    }
    const res = await editRolePermission(queryData);
    if (res.data.success) {
        ElMessage.success('权限编辑成功');
    } else {
        ElMessage.error(res.data.message || '权限编辑失败');
        return;
    }
    visible2.value = false;
};

</script>

<style scoped>
.limit-tree-container {
    height: 500px;
    overflow-y: auto;
}
</style>