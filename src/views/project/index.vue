<template>
	<div>
		<TableSearch :showFilter="true" :query="query" :options="searchOpt" :search="handleSearch" :hasExport="true"
			:handleExport="handleExport" :handleExportAll="handleExportAll" />
		<div class="container">
			<TableCustom :columns="columns" :tableData="tableData" :total="page.total" :delFunc="handleDelete"
				:editFunc="handleEdit" :shareFunc="handleShare" :refresh="getData" :currentPage="page.index"
				:changePage="changePage">
				<template #toolbarBtn>
					<el-button type="success" :icon="CirclePlusFilled" @click="visible = true">新增</el-button>
				</template>
				<template #projectName="{ rows }">
					<span @click="handleToPayment(rows)" class="text">{{ rows.projectName }}</span>
				</template>
				<template #contractMoney="{ rows }">
					￥{{ Number(rows.contractMoney).toLocaleString() }}
				</template>
			</TableCustom>
		</div>
		<el-dialog :title="isEdit ? '编辑' : '新增'" v-model="visible" width="700px" destroy-on-close
			:close-on-click-modal="false" @close="closeDialog">
			<TableEdit :form-data="rowData" :options="options" :edit="isEdit" :isTip="true" :update="updateData"></TableEdit>
		</el-dialog>
		<el-dialog title="分享" v-model="visible1" width="700px" destroy-on-close>
			<TableDetail :data="viewData"></TableDetail>
			<!-- 选择分享的用户 -->
			<div class="share-content">
				<h3>分享给</h3>
				<el-select v-model="shareUser" placeholder="请选择用户" style="width: 240px">
					<el-option v-for="item in userOpts" :key="item.value" :label="item.label" :value="item.value" />
				</el-select>
			</div>
			<div class="btn-content">
				<el-button type="primary" :icon="Promotion" @click="handleShareOk">分 享</el-button>
			</div>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="project-index">
import { ref, reactive, computed } from 'vue';
import { ElMessage, } from 'element-plus';
import { CirclePlusFilled, Promotion } from '@element-plus/icons-vue';
import { findPmPage, addPm, delPm, editPm, sharePm, exportCurrentProject, exportAllProject, getAreaenums } from '@/api/pm';
import { findUserPage, getEnumsByType } from '@/api/manager';
import TableCustom from '@/components/table-custom.vue';
import TableDetail from '@/components/table-detail.vue';
import TableSearch from '@/components/table-search.vue';
import { TableItem } from '@/types/table';
import { FormOptionList } from '@/types/form-option';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { downloadFile } from '@/utils/fileDownload';

const router = useRouter();

const userOpts = ref([]) // 用户列表
const areaOpts = ref([]) // 父区域列表
const subAreaOpts = ref([]) // 子区域列表
const stateOpts = ref([]) // 项目状态

// 查询相关
const query = reactive({
	currentState: '',
	customerName: '',
	projectCode: '',
	isOwn: false, // 是否只看自己的项目
	isShared: false, // 是否只看分享给自己的项目
	yearType: '', // 年份类型：current - 当前年度，previous - 往年
});

const searchOpt = ref<FormOptionList[]>([
	{ type: 'input', label: '项目名称:', prop: 'projectName', placeholder: "请输入项目名称" },
	{ type: 'input', label: '项目编号:', prop: 'projectCode', placeholder: "请输入项目编号" },
	{ type: 'input', label: '客户名称:', prop: 'customerName', placeholder: "请输入客户名称" },
	{ type: 'select', label: '项目状态:', prop: 'currentState', placeholder: "请选择项目状态", opts: stateOpts.value },
	{ type: 'select', label: '子区域:', prop: 'subArea', placeholder: "请选择子区域", opts: subAreaOpts.value },
])

const handleSearch = (val) => {
	switch (val) {
		// 全部
		case 'all':
			query.isOwn = false;
			query.isShared = false;
			query.yearType = '';
			break;
		// 我创建的
		case 'createdByMe':
			query.isOwn = true;
			query.isShared = false;
			query.yearType = '';
			break;
		// 分享给我的
		case 'sharedWithMe':
			query.isOwn = false;
			query.isShared = true;
			query.yearType = '';
			break;
		// 今年新签约项目
		case 'thisYear':
			query.isOwn = false;
			query.isShared = false;
			query.yearType = 'current';
			break;
		// 往年在建项目
		case 'previousYears':
			query.isOwn = false;
			query.isShared = false;
			query.yearType = 'previous';
			break;
		default:
			query.isOwn = false;
			query.isShared = false;
			query.yearType = '';
			break;
	}
	changePage(1);
};

// 表格相关
let columns = ref([
	{ type: 'index', label: '序号', width: 55, align: 'center' },
	{ prop: 'projectName', label: '项目名称', width: 150 },
	{ prop: 'projectCode', label: '项目编号', width: 150 },
	{ prop: 'customerName', label: '客户名称', width: 150 },
	{ prop: 'contractCode', label: '合同编号', width: 200 },
	{ prop: 'contractMoney', label: '合同金额', width: 100 },
	{ prop: 'currentState', label: '项目状态', width: 100 },
	{
		prop: 'acceptanceTime', label: '中标时间', width: 200, formatter: (row: any) => {
			const date = dayjs(row || row);  // 兼容两种数据结构
			return date.isValid() ? date.format('YYYY-MM-DD') : '--';  // 无效日期显示为 --
		}
	},
	{ prop: 'area', label: '区域', width: 100 },
	{ prop: 'subArea', label: '子区域', width: 100 },
	{ prop: 'deliverymanId', label: '交付人员', width: 100, formatter: (row: any) => userMap.value[row] || row },
	{ prop: 'salesmanId', label: '销售人员', width: 100, formatter: (row: any) => userMap.value[row] || row },
	{ prop: 'createdBy', label: '创建人', width: 100, formatter: (row: any) => userMap.value[row] || row },
	{ prop: 'operator', label: '操作', width: 300 },
])

// 新增/编辑弹窗相关
const options = computed(() => ({
	labelWidth: '150px',
	span: 20,
	list: [
		{ type: 'input', label: '项目名称', prop: 'projectName', placeholder: '请输入项目名', required: true },
		{ type: 'input', label: '项目编号', prop: 'projectCode', placeholder: '请输入项目编号', required: true },
		{ type: 'input', label: '客户名称', prop: 'customerName', placeholder: '请输入客户名称', required: true },
		{ type: 'input', label: '合同编号', prop: 'contractCode', placeholder: '请输入合同编号', required: true },
		{ type: 'input', label: '合同金额', prop: 'contractMoney', placeholder: '请输入合同金额', required: true, isNotice: true },
		{ type: 'select', label: '项目状态', prop: 'currentState', placeholder: '请选择项目状态', opts: stateOpts.value, required: true },
		{ type: 'date', label: '中标时间', prop: 'acceptanceTime', placeholder: '请选择中标时间', required: true },
		{ type: 'select', label: '区域', prop: 'area', placeholder: '请选择区域', opts: areaOpts.value, required: true },
		{ type: 'select', label: '子区域', prop: 'subArea', placeholder: '请选择子区域', opts: [], required: true },
		{ type: 'select', label: '交付人员', prop: 'deliverymanId', placeholder: '请选择交付人员', opts: userOpts.value, required: true, isNotice: true },
		{ type: 'select', label: '销售人员', prop: 'salesmanId', placeholder: '请选择销售人员', opts: userOpts.value, required: true, isNotice: true },
	]
}))

const page = reactive({
	index: 1,
	size: 10,
	total: 0,
})
const tableData = ref<TableItem[]>([]);

const initData = async () => {
	await getUserData();  // 先获取用户数据
	await getAreaData();  // 父区域
	await getSubAreaData(); // 子区域
	await getStatsData() // 项目状态
	searchOpt.value = [
		{ type: 'input', label: '项目名称:', prop: 'projectName', placeholder: "请输入项目名称" },
		{ type: 'input', label: '项目编号:', prop: 'projectCode', placeholder: "请输入项目编号" },
		{ type: 'input', label: '客户名称:', prop: 'customerName', placeholder: "请输入客户名称" },
		{ type: 'select', label: '项目状态:', prop: 'currentState', placeholder: "请选择项目状态", opts: stateOpts.value },
		{ type: 'select', label: '子区域:', prop: 'subArea', placeholder: "请选择子区域", opts: subAreaOpts.value },
	]

	getData();

};

// 获取数据
const getData = async () => {
	const queryData = {
		pageQo: {
			pageNo: page.index,
			pageSize: page.size,
		},
		...query,  // 使用 query 对象中的所有属性
	}
	const res = await findPmPage(queryData)
	tableData.value = res.data.payload;
	page.total = res.data.total;
	page.index = res.data.pageNo || 1;
};

const userMap = ref<Record<string, string>>({});
// const areaMap = ref<Record<string, string>>({});

// 获取用户列表
const getUserData = () => {
	const params = {
		pageQo: {
			pageNo: 1,
			pageSize: 1000,
		},
	}

	return findUserPage(params).then(res => {
		userOpts.value = res.data.payload.map((item: any) => ({
			value: item.userNo,
			label: item.name
		}));

		// 构建 userNo 到 name 的映射
		userMap.value = res.data.payload.reduce((acc, user) => {
			acc[user.userNo] = user.name;
			return acc;
		}, {})
	});
}

// 父区域列表
const getAreaData = () => {
	const params = {
		type: 'area', // area 表示父区域
	};
	return getEnumsByType(params).then(res => {
		areaOpts.value = res.data.payload.payload.map((item: any) => ({
			value: item.id,
			label: item.value
		}));
	});
}

// 子区域列表
const getSubAreaData = () => {
	const params = {
		type: 'subArea', // subArea 表示子区域
	};
	return getEnumsByType(params).then(res => {
		subAreaOpts.value = res.data.payload.payload.map((item: any) => ({
			value: item.value,
			label: item.value
		}));
	});
}

// 获取项目状态
const getStatsData = () => {
	const params = {
		type: 'state', // state 表示项目状态，具体值见检索字典
	};
	return getEnumsByType(params).then(res => {
		stateOpts.value = res.data.payload.payload.map((item: any) => ({
			value: item.value,
			label: item.value
		}));
	});
}

initData()

const changePage = (val: number) => {
	page.index = val;
	getData();
};

const visible = ref(false);
const isEdit = ref(false);
// ProjectItem type definition (define locally since @/types/project does not exist)
type ProjectItem = {
	id?: string | number;
	projectName?: string;
	projectCode?: string;
	contractCode?: string;
	customerName?: string;
	contractMoney?: number | string;
	acceptanceTime?: string | Date;
	currentState?: string;
	area?: string;
	subArea?: string;
	deliverymanId?: string;
	salesmanId?: string;
	[key: string]: any;
};

const rowData = ref<Partial<ProjectItem>>({});

// 编辑
const handleEdit = (row: TableItem) => {
	rowData.value = { ...row };
	isEdit.value = true;
	visible.value = true;
};
const updateData = (row: any) => {
	if (isEdit.value) {
		handleUpdatePm(row);
	} else {
		handleAddPm(row);
	}
};

// 新建项目
const handleAddPm = async (row: any) => {
	const areaLabel = areaOpts.value.find(item => item.value === row.area)?.label || '';
	const queryData = {
		acceptanceTime: new Date(row.acceptanceTime),  // 
		projectName: row.projectName || '',
		projectCode: row.projectCode || '',
		contractCode: row.contractCode || '',
		customerName: row.customerName || '',
		currentState: row.currentState || '',
		contractMoney: row.contractMoney || 0,
		area: areaLabel || '',
		subArea: row.subArea || '',
		deliverymanId: row.deliverymanId || '',
		salesmanId: row.salesmanId || '',
	}
	const res = await addPm(queryData)
	if (res.data.success) {
		ElMessage.success('操作成功');
	} else {
		ElMessage.error(res.data.message || '操作失败');
		return;
	}
	closeDialog();
	getData();
};

// 编辑项目
const handleUpdatePm = async (row: any) => {
	const areaLabel = areaOpts.value.find(item => item.value === row.area)?.label || '';

	const queryData = {
		// ...row,
		acceptanceTime: new Date(row.acceptanceTime),  // 
		projectName: row.projectName || '',
		projectCode: row.projectCode || '',
		contractCode: row.contractCode || '',
		customerName: row.customerName || '',
		currentState: row.currentState || '',
		contractMoney: row.contractMoney || 0,
		area: areaLabel || '',
		subArea: row.subArea || '',
		deliverymanId: row.deliverymanId || '',
		salesmanId: row.salesmanId || '',
	}
	const res = await editPm(queryData)
	if (res.data.success) {
		ElMessage.success('操作成功');
	} else {
		ElMessage.error(res.data.message || '操作失败');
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
const handleView = (row: TableItem) => {
	viewData.value.row = {
		...row,
		deliverymanId: userMap.value[row.deliverymanId] || row.deliverymanId,
		salesmanId: userMap.value[row.salesmanId] || row.salesmanId,
		acceptanceTime: dayjs(row.acceptanceTime).isValid() ? dayjs(row.acceptanceTime).format('YYYY-MM-DD') : '--'
	}
	viewData.value.list = [
		{
			prop: 'projectName',
			label: '项目名',
		},
		{
			prop: 'projectCode',
			label: '项目编号',
		},
		{
			prop: 'customerName',
			label: '客户名称',
		},
		{
			prop: 'contractCode',
			label: '合同编号',
		},
		{
			prop: 'contractMoney',
			label: '合同金额',
		},
		{
			prop: 'currentState',
			label: '项目状态',
		},
		{
			prop: 'acceptanceTime',
			label: '中标时间',
		},
		{
			prop: 'area',
			label: '区域',
		},
		{
			prop: 'subArea',
			label: '子区域',
		},
		{
			prop: 'deliverymanId',
			label: '交付人员',
		},
		{
			prop: 'salesmanId',
			label: '销售人员',
		},

	]
	visible1.value = true;
};

// 删除相关
const handleDelete = async (row: any) => {
	const queryData = {
		projectId: row.id
	}
	const res = await delPm(queryData)
	if (res.data.success) {
		ElMessage.success('删除成功');
	} else {
		ElMessage.error(res.data.message || '删除失败');
		return;
	}
	getData();
};

// 导出当前数据
const handleExport = () => {
	const queryData = {
		pageQo: {
			pageNo: page.index,
			pageSize: page.size,
		},
		...query,  // 使用 query 对象中的所有属性
	}
	exportCurrentProject(queryData).then(res => {
		downloadFile(res.data, "项目清单-当前数据.xlsx")
	})
}

// 导出全部数据
const handleExportAll = () => {
	exportAllProject().then(res => {
		downloadFile(res.data, "项目清单-全部数据.xlsx")
	})
}

// 点击项目名称跳转
const handleToPayment = (row) => {
	router.push({
		name: 'paymentList',
		query: { code: row.projectCode },
		force: true
	})
}

const shareUser = ref('')
// 分享
const handleShare = (row: TableItem) => {
	shareUser.value = ''
	handleView(row)
	rowData.value = { ...row };
	visible1.value = true;
};

// 确认分享
const handleShareOk = () => {
	if (shareUser.value === '') {
		ElMessage.warning('请选择指定用户分享');
		return;
	}
	const params = {
		projectCode: rowData.value.projectCode,
		shareTo: shareUser.value,
	}
	sharePm(params).then((res) => {
		console.log(res);
		if (res.data.success) {
			ElMessage.success('分享成功');
		} else {
			ElMessage.error(res.data.message || '分享失败');
		}
		visible1.value = false
	})
};

</script>

<style scoped>
.table-td-thumb {
	display: block;
	margin: auto;
	width: 40px;
	height: 40px;
}

.text {
	color: #0037af;
	cursor: pointer;
}

.share-content {
	display: flex;
	margin-top: 20px;
	align-items: center;
	height: 80px;
}

.share-content h3 {
	margin-right: 10px;
}

.btn-content {
	text-align: center;
}
</style>
