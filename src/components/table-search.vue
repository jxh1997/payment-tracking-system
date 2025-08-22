<template>
	<ProjectFilter v-if="showFilter" v-model="filterValue" @change="handleFilterChange" />
	<div class="search-container">
		<el-form ref="searchRef" :model="query" :inline="true" >
			<el-form-item :label="item.label" :prop="item.prop" v-for="item in options">
				<!-- 文本框、下拉框、日期框 -->
				<el-input v-if="item.type === 'input'" v-model="query[item.prop]" :disabled="item.disabled"
					:placeholder="item.placeholder" clearable></el-input>
				<el-select v-else-if="item.type === 'select'" filterable v-model="query[item.prop]" :disabled="item.disabled"
					:placeholder="item.placeholder" clearable>
					<el-option v-for="opt in item.opts" :label="opt.label" :value="opt.value"></el-option>
				</el-select>
				<el-date-picker v-else-if="item.type === 'date'" type="date" v-model="query[item.prop]"
					:value-format="item.format"></el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" :icon="Search" @click="search">搜索</el-button>
				<el-button :icon="Refresh" @click="resetForm(searchRef)">重置</el-button>
			</el-form-item>
		</el-form>
		<ExportButton v-if="hasExport" @export="handleExport" @exportAll="handleExportAll" />
	</div>
</template>

<script lang="ts" setup>
import { FormInstance } from 'element-plus';
import { Search, Refresh } from '@element-plus/icons-vue';
import { PropType, ref } from 'vue';
import { FormOptionList } from '@/types/form-option';
import ExportButton from '@/components/export-button.vue';
import { useRoute, useRouter } from 'vue-router';
import ProjectFilter from '@/components/project-filter.vue'

const route = useRoute();
const router = useRouter();

const props = defineProps({
	query: {
		type: Object,
		required: true
	},
	options: {
		type: Array as PropType<Array<FormOptionList>>,
		required: true
	},
	search: {
		type: Function as PropType<(...args: any[]) => any>,
		default: () => { }
	},
	reset: {
		type: Function as PropType<(...args: any[]) => any>,
		default: () => { }
	},
	handleExport: {
		type: Function as PropType<(...args: any[]) => any>,
		default: () => { }
	},
	handleExportAll: {
		type: Function as PropType<(...args: any[]) => any>,
		default: () => { }
	},
	hasExport: {
		type: Boolean,
		default: false
	},
	showFilter: {
		type: Boolean,
		default: false
	}
});

const filterValue = ref('all')

const handleFilterChange = (value: string) => {
	props.search(value);
}

const searchRef = ref<FormInstance>();
const resetForm = (formEl: FormInstance | undefined) => {
	if(JSON.stringify(route.query) !== '{}') {
		router.replace({
			name: 'paymentList',
			query: {},
		})
	}
	if (!formEl) return
	formEl.resetFields()
	props.reset();
	props.search();
}
</script>

<style scoped>
.search-container {
	padding: 20px 30px 0;
	background-color: #fff;
	margin-bottom: 10px;
	border: 1px solid #ddd;
	border-radius: 5px;
	display: flex;
	justify-content: space-between;
}

</style>
<style>
.search-container .el-select {
	width: 165px;
}

.search-container .el-date-editor.el-input {
  width: 165px;
}
</style>