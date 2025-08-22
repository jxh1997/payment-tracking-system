<template>
	<div>
		<TableSearch :query="query" :options="searchOpt" :search="handleSearch" :reset="handleReset" :hasExport="true"
			:handleExport="handleExport" :handleExportAll="handleExportAll" />
		<div class="container">
			<TableCustom :columns="columns" :tableData="tableData" :total="page.total" :delFunc="handleDelete"
				:editPaymentFunc="handleEdit" :refresh="getData" :currentPage="page.index" :changePage="changePage">
				<template #toolbarBtn>
					<el-button type="success" :icon="CirclePlusFilled" @click="handleAdd">新增</el-button>
				</template>
				<template #receivedPaymentsMoney="{ rows }">
					￥{{ Number(rows.receivedPaymentsMoney).toLocaleString() }}
				</template>
				<template #receivedPaymentsDay="{ rows }">
					<span :class="getPaymentDateClass(rows)">
						{{ formatPaymentDate(rows.receivedPaymentsDay) }}
					</span>
				</template>
				<template #imagePath="{ rows }">
					<el-image v-if="rows.isPayment" style="height: 50px; width: 100px; object-fit: cover;" :src="rows.imagePath"
						:zoom-rate="1.2" :max-scale="7" :min-scale="0.2" :preview-src-list="[rows.imagePath]" show-progress
						:initial-index="0" fit="cover" :z-index="999" preview-teleported />
					<span v-else>
						--
					</span>
				</template>
			</TableCustom>
		</div>
		<el-dialog :title="isEdit ? '编辑' : '新增'" v-model="visible" width="950px" destroy-on-close
			:close-on-click-modal="false" @close="closeDialog">
			<TableEditPayment :form-data="rowData" :edit="isEdit" :isTip="true" :projectOpts="projectOpts"
				:stateOpts="stateOpts" :invoiceOpts="invoiceOpts" :paymentsTypeOpts="paymentsTypeOpts" @update="updateData">
			</TableEditPayment>
		</el-dialog>
		<el-dialog :title="'编辑回款'" v-model="visible1" width="950px" destroy-on-close :close-on-click-modal="false"
			@close="closeDialog">
			<PaymentEdit :form-data="rowData" :options="options" :edit="true" :isTip="true" :update="hanglePayment">
			</PaymentEdit>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="project-index">
import { ref, reactive, computed } from 'vue';
import { ElMessage, } from 'element-plus';
import { CirclePlusFilled, Finished } from '@element-plus/icons-vue';
import { findPmPayments, addPmPayments, delPmPayments, editPmPayments, findPmPage, exportCurrentPayments, exportAllPayments } from '@/api/pm';
import { findUserPage, getEnumsByType } from '@/api/manager';
import TableCustom from '@/components/table-custom.vue';
import TableSearch from '@/components/table-search.vue';
import TableEditPayment from './table-edit.vue';
import PaymentEdit from './payment-edit.vue';
import { TableItem } from '@/types/table';
import { FormOptionList } from '@/types/form-option';
import { useRoute } from 'vue-router';
import dayjs from 'dayjs';
import { downloadFile } from '@/utils/fileDownload';

const route = useRoute();

// 查询相关
const query = reactive({
	projectCode: route.query.code || '',
	isPayment: 0,
	subArea: '',
	deliverymanId: '',
	receivedPaymentsDay: '',
});

// 搜索
const handleSearch = () => {
	changePage(1);
};

// 重制
const handleReset = () => {
	query.projectCode = ''
}

const page = reactive({
	index: 1,
	size: 10,
	total: 0,
})
const tableData = ref<TableItem[]>([]);

// 获取数据
const getData = async () => {
	const queryData = {
		pageQo: {
			pageNo: page.index,
			pageSize: page.size,
			sortOrders: [
				{
					direction: "DESC",
					property: "id"
				}
			]
		},
		...query,
	}
	const res = await findPmPayments(queryData)
	tableData.value = res.data.payload;
	page.total = res.data.total;
	page.index = res.data.pageNo || 1;
};

const changePage = (val: number) => {
	page.index = val;
	getData();
};

// 字典相关
const projectOpts = ref([]) // 项目列表
const stateOpts = ref([]) // 项目状态
const invoiceOpts = ref([]) // 开票状态
const paymentsTypeOpts = ref([]) // 回款类型
const userOpts = ref([]) // 用户列表
const subAreaOpts = ref([]) // 子区域列表
const paymentsOpts = ref([{
	label: '已回款',
	value: 1
}, {
	label: '未回款',
	value: 0,
}]); // 回款状态选项
const currentProject = ref({
	projectName: '',
	projectCode: '',
	currentState: '',
	contractMoney: '',
}) // 当前选中的项目信息

// 表格相关
let columns = ref([
	{ type: 'index', label: '序号', width: 55, align: 'center' },
	{ prop: 'projectName', label: '项目名称', width: 150 },
	{ prop: 'projectCode', label: '项目编号', width: 100 },
	{
		prop: 'currentState', label: '项目状态', width: 100
	},
	{
		prop: 'isInvoice', label: '是否开票', width: 100, formatter: (row: any) => {
			const option = invoiceOpts.value.find(opt => opt.value == row);
			return option ? option.label : row;
		},
	},
	{
		prop: 'receivedPaymentsDay',
		label: '回款日期',
		width: 200,
		formatter: (row: any) => {
			const date = dayjs(row || row);
			return date.isValid() ? date.format('YYYY-MM-DD') : '--';
		},
	},
	{
		prop: 'receivedPaymentsType', label: '回款类型', width: 100, formatter: (row: any) => {
			const option = paymentsTypeOpts.value.find(opt => opt.value == row);
			return option ? option.label : row;
		}
	},
	{
		prop: 'isPayment', label: '回款状态', width: 100, formatter: (row: any) => {
			const option = paymentsOpts.value.find(opt => opt.value == row);
			return option ? option.label : row;
		}
	},
	{ prop: 'imagePath', label: '回款凭证', width: 150 },
	{ prop: 'receivedPaymentsMoney', label: '回款金额', width: 100 },
	{ prop: 'comments', label: '备注', width: 100 },
	{ prop: 'operator', label: '操作', width: 200 },
])

const searchOpt = ref<FormOptionList[]>([
	{ type: 'select', label: '回款状态:', prop: 'isPayment', opts: paymentsOpts.value, placeholder: "请选择回款状态" },
	{ type: 'select', label: '子区域:', prop: 'subArea', opts: subAreaOpts.value, placeholder: "请选择子区域" },
	{ type: 'select', label: '归属人:', prop: 'deliverymanId', opts: userOpts.value, placeholder: "请选择归属人" },
	{ type: 'date', label: '回款日期:', prop: 'receivedPaymentsDay', placeholder: "请选择回款日期" },
	{ type: 'input', label: '项目编号:', prop: 'projectCode', placeholder: "请输入项目编号" }
])

const visible = ref(false);
const isEdit = ref(false);
const rowData = ref<any>({});
const visible1 = ref(false);

// 格式化日期显示
const formatPaymentDate = (date) => {
	const d = dayjs(date || date);
	return d.isValid() ? d.format('YYYY-MM-DD') : '--';
};

// 获取日期样式类
const getPaymentDateClass = (row: { receivedPaymentsDay: string | number | Date | dayjs.Dayjs; isPayment: string; }) => {
	if (!row.receivedPaymentsDay || row.isPayment == '1') return '';

	const today = dayjs();
	const paymentDate = dayjs(row.receivedPaymentsDay);
	const diffDays = paymentDate.diff(today, 'day');

	if (diffDays < 0) return 'overdue';
	if (diffDays <= 30) return 'near-due';
	return '';
};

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

// 获取开票状态
const getInvoiceData = () => {
	const params = {
		type: 'invoicing', // invoicing 表示开票状态，具体值见检索字典
	};
	return getEnumsByType(params).then(res => {
		invoiceOpts.value = res.data.payload.payload.map((item: any) => ({
			value: item.value,
			label: item.value
		}));
	});
}

// 获取回款类型
const getPaymentsData = () => {
	const params = {
		type: 'payment', // payment 表示回款类型，具体值见检索字典
	};
	return getEnumsByType(params).then(res => {
		paymentsTypeOpts.value = res.data.payload.payload.map((item: any) => ({
			value: item.value,
			label: item.value
		}));
	});
}

// 获取项目列表
const getProjectData = async () => {
	const queryData = {
		pageQo: {
			pageNo: 1,
			pageSize: 10000,
		}
	}
	findPmPage(queryData).then(res => {
		projectOpts.value = res.data.payload.map((item: any) => ({
			value: item.projectCode,
			label: item.projectName,
			projectCode: item.projectCode,
			contractMoney: item.contractMoney,
			currentState: item.currentState
		}));
		projectOpts.value.map((item) => {
			if (item.projectCode === query.projectCode) {
				currentProject.value = {
					projectName: item.label,
					projectCode: Array.isArray(query.projectCode) ? query.projectCode[0] : query.projectCode,
					currentState: item.currentState,
					contractMoney: item.contractMoney,
				}	
			}
		})
	});
};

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
	});
}

// 父区域列表
const getAreaData = () => {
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

const initData = async () => {
	await getStatsData();  // 获取项目状态
	await getInvoiceData();  // 先获取用户数据
	await getPaymentsData();  // 先获取用户数据
	await getUserData();  // 获取用户数据
	await getAreaData();  // 获取子区域数据
	searchOpt.value = [
		{ type: 'select', label: '回款状态:', prop: 'isPayment', opts: paymentsOpts.value, placeholder: "请选择回款状态" },
		{ type: 'select', label: '子区域:', prop: 'subArea', opts: subAreaOpts.value, placeholder: "请选择子区域" },
		{ type: 'select', label: '归属人:', prop: 'deliverymanId', opts: userOpts.value, placeholder: "请选择归属人" },
		{ type: 'date', label: '回款日期:', prop: 'receivedPaymentsDay', placeholder: "请选择回款日期" },
		{ type: 'input', label: '项目编号:', prop: 'projectCode', placeholder: "请输入项目编号" }
	];

	getProjectData(); // 获取项目名
	getData();
};
initData()

// 编辑
const handleEdit = (row: TableItem) => {
	rowData.value = { ...row };
	isEdit.value = true;
	visible1.value = true;
};

// 新增
const handleAdd = () => {
	// 如果通过项目列表跳转过来的，新增时默认带着当前项目
	if (route.query.code) {
		rowData.value = { ...currentProject.value };
	} else {
		rowData.value = {};
	}
	visible.value = true;
	isEdit.value = false;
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
	const res = await addPmPayments(row)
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
	const queryData = {
		...row
	}
	const res = await editPmPayments(queryData)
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
	visible1.value = false;
	isEdit.value = false;
};

// 删除相关
const handleDelete = async (row: any) => {
	const queryData = {
		projectId: row.id
	}
	const res = await delPmPayments(queryData)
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
		...query,
	}
	exportCurrentPayments(queryData).then(res => {
		downloadFile(res.data, "回款清单-当前数据.xlsx")
	})
}

// 导出全部数据
const handleExportAll = () => {
	exportAllPayments().then(res => {
		downloadFile(res.data, "回款清单-全部数据.xlsx")
	})
}

// 回款弹窗
const options = computed(() => ({
	labelWidth: '150px',
	span: 20,
	list: [
		{ type: 'input', label: '项目名称', prop: 'projectName', placeholder: '请输入项目名称', required: true, disabled: true },
		{ type: 'input', label: '项目编号', prop: 'projectCode', placeholder: '请输入项目编号', required: true, disabled: true },
		{ type: 'date', label: '回款日期', prop: 'receivedPaymentsDay', placeholder: '请选择回款日期', required: true, isNotice: true },
		{ type: 'select', label: '回款类型', prop: 'receivedPaymentsType', opts: paymentsTypeOpts.value, placeholder: '请选择回款类型', required: true, isNotice: true },
		{ type: 'input', label: '回款金额', prop: 'receivedPaymentsMoney', placeholder: '请输入回款金额', required: true, disabled: true, isNotice: true },
		{ type: 'select', label: '是否开票', prop: 'isInvoice', opts: invoiceOpts.value, placeholder: '请选择是否开票', required: true, isNotice: true },
		{ type: 'select', label: '回款状态', prop: 'isPayment', opts: paymentsOpts.value, placeholder: '请选择回款状态', required: true, isNotice: true },
		{ type: 'upload', label: '回款凭证', prop: 'imagePath', placeholder: '请上传回款凭证', required: false },
		{ type: 'input', label: '回款备注', prop: 'comments', placeholder: '请输入回款备注', required: false },
	]
}))

const hanglePayment = (row: TableItem) => {
	if (row.isPayment && !row.imagePath) {
		ElMessage.error('请先上传回款凭证');
		return;
	}
	const queryData = {
		...row,
	};
	editPmPayments(queryData).then(res => {
		if (res.data.success) {
			ElMessage.success('编辑成功');
			getData();
		} else {
			ElMessage.error(res.data.message || '编辑失败');
		}
		closeDialog();
	});
};

</script>

<style scoped>
.table-td-thumb {
	display: block;
	margin: auto;
	width: 100%;
	max-height: 80px;
	object-fit: cover;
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

:deep(.overdue) {
	color: #f56c6c;
	font-weight: bold;
}

/* 临近到期行样式 */
:deep(.near-due) {
	color: #e6a23c;
	font-weight: bold;
}
</style>
<style>
.table-wrapper .el-upload-list--picture .el-upload-list__item-thumbnail {
	height: 50px;
	width: 50px;
}
</style>
