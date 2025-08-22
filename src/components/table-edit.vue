<template>
	<div v-if="edit && isTip" class="tip-content"><span class="tip1">(*)</span> 修改此标识内容时会通知管理员</div>
	<el-form ref="formRef" :model="form" :rules="rules" :label-width="options.labelWidth">
		<el-row>
			<el-col :span="options.span" v-for="item in visibleOptions" :key="item.prop">
				<el-form-item :label="item.label" :prop="item.prop">
					<!-- 文本框、数字框、下拉框、日期框、开关、上传 -->
					<el-input v-if="item.type === 'input'" v-model="form[item.prop]" :disabled="item.disabled"
						:placeholder="item.placeholder" clearable></el-input>
					<el-input-number v-else-if="item.type === 'number'" v-model="form[item.prop]" :disabled="item.disabled"
						controls-position="right"></el-input-number>
					<el-select v-else-if="item.type === 'select'" v-model="form[item.prop]" :disabled="item.disabled" filterable
						:placeholder="item.placeholder" clearable :loading="item.prop === 'parentValue' ? loading : false"
						@change="(val) => handleSelectChange(item.prop, val)">
						<el-option v-for="opt in getOptions(item.prop)" :key="opt.value" :label="opt.label" :value="opt.value"></el-option>
					</el-select>
					<el-date-picker v-else-if="item.type === 'date'" type="date" v-model="form[item.prop]"
						:value-format="item.format"></el-date-picker>
					<el-switch v-else-if="item.type === 'switch'" v-model="form[item.prop]" :active-value="item.activeValue"
						:inactive-value="item.inactiveValue" :active-text="item.activeText"
						:inactive-text="item.inactiveText"></el-switch>
					<el-upload v-else-if="item.type === 'upload'" class="avatar-uploader" action="#" :show-file-list="false"
						:on-success="handleAvatarSuccess">
						<img v-if="form[item.prop]" :src="form[item.prop]" class="avatar" />
						<el-icon v-else class="avatar-uploader-icon">
							<Plus />
						</el-icon>
					</el-upload>
					<slot :name="item.prop" v-else></slot>
					<span v-if="edit && item.isNotice" class="tip">(*)</span>
				</el-form-item>
			</el-col>
		</el-row>
		<el-form-item>
			<el-button type="primary" @click="saveEdit(formRef)">保 存</el-button>
		</el-form-item>
	</el-form>
</template>

<script lang="ts" setup>
import { FormOption } from '@/types/form-option';
import { FormInstance, FormRules, UploadProps } from 'element-plus';
import { PropType, ref, watch, computed } from 'vue';
import { getEnumsByType, getEnumsByParent } from '@/api/manager';
import { ElMessage } from 'element-plus';

const { options, formData, edit, update } = defineProps({
	options: {
		type: Object as PropType<FormOption>,
		required: true
	},
	formData: {
		type: Object,
		required: true
	},
	edit: {
		type: Boolean,
		required: false
	},
	update: {
		type: Function,
		required: true
	},
	isTip: {
		type: Boolean,
		required: false
	},
});

const form = ref({ ...(edit ? formData : {}) });
const parentDictOptions = ref<any[]>([]); // 存储父级下的字典值列表
const subAreaOptions = ref<any[]>([]); // 存储当前选中的区域下的子区域
const loading = ref(false); // 加载状态

// 计算属性，根据是否选择了父级来过滤显示的选项
const visibleOptions = computed(() => {
	return options.list.filter(item => {
		// 如果是父级字典值字段，则根据是否选择了父级来决定是否显示
		if (item.prop === 'parentValue') {
			return !!form.value.parent;
		}
		return true;
	});
});

// 动态获取选项数据
const getOptions = (prop: string) => {
	if (prop === 'subArea') {
		return subAreaOptions.value;
	}
	if (prop === 'parentValue') {
		return parentDictOptions.value;
	}
	
	const field = options.list.find(item => item.prop === prop);
	return field?.opts || [];
};

// 监听区域变化，加载对应的子区域
watch(() => form.value.area, async (newAreaId) => {
	if (newAreaId) {
		try {
			const res = await getEnumsByParent({ parentValue: newAreaId });
			subAreaOptions.value = res.data.payload.payload.map((item: any) => ({
				label: item.value,
				value: item.value
			}));
			// 清空之前选择的子区域
			form.value.subArea = '';
		} catch (error) {
			console.error('获取子区域失败:', error);
		} finally {
		}
	} else {
		// 清空区域时也清空子区域选项
		subAreaOptions.value = [];
		form.value.subArea = '';
	}
});

// 确保初始化时设置默认值
watch(() => formData, (newVal) => {
	form.value = { ...(edit ? newVal : {}) };
	// 初始化时不选择任何父级
	form.value.parent = '';
	form.value.parentValue = '';
}, { immediate: true });

// 动态生成验证规则
const rules = computed(() => {
	const baseRules: FormRules = {};

	options.list.forEach(item => {
		if (item.required) {
			baseRules[item.prop] = [{ required: true, message: `${item.label}不能为空`, trigger: 'blur' }];
		}
	});

	return baseRules;
});

// 获取父级下的字典值列表
const fetchParentDictValues = async (parentId: string) => {
	try {
		loading.value = true;
		const params = {
			type: parentId,
		};
		getEnumsByType(params).then((res) => {
			if (res.data.success) {
				parentDictOptions.value = res.data.payload.payload.map(item => ({
					value: item.id,
					label: item.value
				}));
			} else {
				ElMessage.error(res.data.message || '获取字典项失败');
			}
		})
	} catch (error) {
		ElMessage.error('获取父级字典值失败');
	} finally {
		loading.value = false;
	}
};

const formRef = ref<FormInstance>();
const saveEdit = (formEl: FormInstance) => {
	if (!formEl) return;
	formEl.validate(valid => {
		if (!valid) return false;
		update(form.value);
	});
};

const handleAvatarSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
	// 添加防御性检查
  if (!uploadFile || !uploadFile.raw) {
    console.error('Invalid upload file:', uploadFile);
    return;
  }
  
	form.value.thumb = URL.createObjectURL(uploadFile.raw!);
};

// 添加选择变化事件处理
const handleSelectChange = async (prop: string, value: any) => {
	// 选择父级时处理
	if (prop === 'parent') {
		// 清空之前的选择
		form.value.parentValue = '';

		if (value) {
			// 请求获取该父级下的字典值列表
			await fetchParentDictValues(value);
		} else {
			// 清空选择时，也清空字典值列表
			parentDictOptions.value = [];
		}
	}

	// 选择项目名时自动带出项目编号
	else if (prop === 'projectName') {
		// 找到当前select配置项
		const projectField = options.list.find(item => item.prop === 'projectName');
		if (!projectField) return;
		// 找到选中的项目
		const selectedProject = projectField.opts?.find(opt => opt.value === value);
		if (selectedProject) {
			// 自动填充关联字段
			if ('projectCode' in selectedProject) {
				form.value.projectCode = selectedProject.projectCode;
			}
		}
	}
};
</script>

<style scoped>
.tip {
	position: absolute;
	top: 0;
	right: -30px;
	color: blue;
}

.tip-content {
	margin-bottom: 20px;
	color: #999;
}

.tip1 {
	color: blue;
}
</style>