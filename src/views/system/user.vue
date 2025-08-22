<template>
    <div>
        <TableSearch :query="query" :options="searchOpt" :search="handleSearch" :hasExport="false" />
        <div class="container">
            <TableCustom :columns="columns" :tableData="tableData" :total="page.total" :delFunc="handleDelete"
                :page-change="changePage" :editFunc="handleEdit" :editPwFunc="handleEditPw">
                <template #toolbarBtn>
                    <el-button type="success" :icon="CirclePlusFilled" @click="handleAdd">新增</el-button>
                </template>
                <template #enabledFlag="{ rows }">
                    <el-switch v-model="rows.enabledFlag" active-value="Y" inactive-value="N" inline-prompt
                        active-text="启用" inactive-text="禁用" @change="handleEnabled(rows)" />
                </template>
                <template #roleOperator="{ rows }">
                    <el-button color="#626aef" type="warning" size="small" :icon="UserFilled"
                        @click="handleAddRole(rows)">
                        添加角色
                    </el-button>
                </template>
            </TableCustom>
        </div>
        <el-dialog :title="isEdit ? '编辑' : '新增'" v-model="visible" width="700px" destroy-on-close
            :close-on-click-modal="false" @close="closeDialog">
            <TableEdit :form-data="rowData" :options="options" :edit="isEdit" :update="updateData" />
        </el-dialog>
        <el-dialog title="查看详情" v-model="visible1" width="700px" destroy-on-close>
            <TableDetail :data="viewData"></TableDetail>
        </el-dialog>
        <el-dialog title="添加角色" v-model="visible2" width="700px" destroy-on-close>
            <div class="dialog-content">
                <el-transfer v-model="currentRoleValue" :data="roleData" :titles="['未有角色', '已有角色']" />
            </div>
            <div class="dialog-footer">
                <el-button type="primary" @click="handleEditRole">确定</el-button>
                <el-button @click="visible2 = false">取消</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script setup lang="ts" name="system-user">
import { ref, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { CirclePlusFilled, UserFilled } from '@element-plus/icons-vue';
import { User } from '@/types/user';
import { findUserPage, addUser, editUser, deleteUser, resetUserPass, findUserRole, findRolePage, editRole } from '@/api/manager';
import TableCustom from '@/components/table-custom.vue';
import TableDetail from '@/components/table-detail.vue';
import TableSearch from '@/components/table-search.vue';
import { FormOption, FormOptionList } from '@/types/form-option';
import dayjs from 'dayjs';

// 查询相关
const query = reactive({
    userName: '',
    userNo: '',
});
const searchOpt = ref<FormOptionList[]>([
    { type: 'input', label: '用户名', prop: 'userName' },
    { type: 'input', label: '账号', prop: 'userNo' }
])
const handleSearch = () => {
    changePage(1);
};

// 表格相关
let columns = ref([
    { type: 'index', label: '序号', width: 55, align: 'center' },
    { prop: 'name', label: '用户名' },
    { prop: 'userNo', label: '账号' },
    { prop: 'phone', label: '手机号' },
    { prop: 'email', label: '邮箱' },
    {
        prop: 'createdDt', label: '创建时间', width: 200, formatter: (row: any) => {
            const date = dayjs(row || row);
            return date.isValid() ? date.format('YYYY-MM-DD HH:mm:ss') : '--';
        }
    },
    { prop: 'enabledFlag', label: '启用/禁用' },
    { prop: 'roleOperator', label: '角色', width: 120 },
    { prop: 'operator', label: '操作', width: 300 },
])
const page = reactive({
    index: 1,
    size: 10,
    total: 0,
})
const tableData = ref<User[]>([]);
const getData = async () => {
    const params = {
        pageQo: {
            pageNo: page.index,
            pageSize: page.size,
        },
        userName: query.userName,
        userNo: query.userNo,
    }
    const res = await findUserPage(params)
    if (res.data.success) {
        tableData.value = res.data.payload;
        page.total = res.data.total;
    }
};
getData();

const changePage = (val: number) => {
    page.index = val;
    getData();
};

// 新增/编辑弹窗相关
let options = ref<FormOption>({
    labelWidth: '150px',
    span: 20,
    list: [
        { type: 'input', label: '用户名', prop: 'name', required: true },
        { type: 'input', label: '账号', prop: 'userNo', required: true, disabled: false },
        { type: 'input', label: '手机号', prop: 'phone', required: false },
        { type: 'input', label: '邮箱', prop: 'email', required: false },
    ]
})

const visible = ref(false);
const isEdit = ref(false);
const rowData = ref<Partial<User>>({});

// 新增用户
const handleAdd = () => {
    options.value.list[1].disabled = false; // 禁用账号输入框
    visible.value = true;
};
// 编辑用户
const handleEdit = (row: User) => {
    rowData.value = { ...row };
    options.value.list[1].disabled = true; // 禁用账号输入框
    isEdit.value = true;
    visible.value = true;
};

const updateData = (row: any) => {
    if (isEdit.value) {
        handleUpdate(row);
    } else {
        handleAddUser(row);
    }
    options.value.list[1].disabled = false; // 恢复禁用账号输入框
};

// 新建用户api
const handleAddUser = async (row: { name: any; userNo: any; phone: any; email: any; }) => {
    const queryData = {
        userName: row.name,
        userNo: row.userNo,
        phone: row.phone,
        email: row.email,
        enableFlag: 'Y', // 默认启用
    }
    const res = await addUser(queryData)
    if (res.data.success) {
        ElMessage.success('新增成功');
    } else {
        ElMessage.error(res.data.message || '新增失败');
        return;
    }
    closeDialog();
    getData();
};

const closeDialog = () => {
    visible.value = false;
    isEdit.value = false;
};

// 查看详情弹窗相关
const visible1 = ref(false);
const viewData = ref({
    row: {},
    list: []
});

// 启用禁用
const handleEnabled = (row: User) => {
    if (!row.id) {
        return;
    }
    handleUpdate(row);
};

// 删除相关
const handleDelete = async (row: User) => {
    const queryData = {
        userNo: row.userNo
    }
    const res = await deleteUser(queryData)
    if (res.data.success) {
        ElMessage.success('删除成功');
    } else {
        ElMessage.error(res.data.message || '删除失败');
        return;
    }
    getData();
}

// 重置密码
const handleEditPw = (row: User) => {
    ElMessageBox.confirm(
        `确定要重置 ${row.name} 的密码？`,
        '重置密码',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    )
        .then(async () => {
            const queryData = {
                userNo: row.userNo,
            }
            const res = await resetUserPass(queryData)
            if (res.data.success) {
                ElMessage.success('重置成功');
            } else {
                ElMessage.error(res.data.message || '重置失败');
                return;
            }
            closeDialog();
            getData();
        })
        .catch(() => {
        })
};

// 编辑用户api
const handleUpdate = async (row: any) => {
    const queryData = {
        userName: row.name,
        userNo: row.userNo,
        phone: row.phone,
        email: row.email,
        enableFlag: row.enabledFlag,
    }
    const res = await editUser(queryData)
    if (res.data.success) {
        ElMessage.success('操作成功');
    } else {
        ElMessage.error(res.data.message || '操作失败');
        return;
    }
    closeDialog();
    getData();
};

// 添加角色相关
const visible2 = ref(false);
const currentRoleValue = ref([]);
const roleData = ref([]);
// 添加角色
const handleAddRole = (row: User) => {
    rowData.value = { ...row };
    visible2.value = true;
    const queryData = {
        pageQo: {
            pageNo: 1,
            pageSize: 1000,
        },
    }
    findRolePage(queryData).then(res => {
        if (res.data.success) {
            roleData.value = res.data.payload.map((item: any) => ({
                key: item.id,
                label: item.name
            }));
        } else {
            ElMessage.error(res.data.message || '获取角色失败');
        }
    });
    findUserRole({ userNo: row.userNo }).then(res => {
        if (res.data.success) {
            currentRoleValue.value = res.data.payload.map((item: any) => item.id);
        } else {
            ElMessage.error(res.data.message || '获取角色失败');
        }
    });
};

// 编辑用户角色
const handleEditRole = () => {
    if (currentRoleValue.value.length === 0) {
        ElMessage.warning('请至少选择一个角色');
        return;
    }
    const queryData = {
        userNo: rowData.value.userNo,
        roleIds: currentRoleValue.value,
    }
    editRole(queryData).then(res => {
        if (res.data.success) {
            ElMessage.success('角色添加成功');
            visible2.value = false;
            getData();
        } else {
            ElMessage.error(res.data.message || '角色添加失败');
        }
    });
};
</script>

<style scoped>
.dialog-content {
    display: flex;
    justify-content: center;
    width: 100%;
}

.dialog-footer {
    text-align: right;
    margin-top: 20px;
}
</style>