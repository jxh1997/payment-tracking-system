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
            :placeholder="item.placeholder" clearable @change="(val) => handleSelectChange(item.prop, val)">
            <el-option v-for="opt in getOptions(item.prop)" :key="opt.value" :label="opt.label"
              :value="opt.value"></el-option>
          </el-select>

          <el-date-picker v-else-if="item.type === 'date'" type="date" v-model="form[item.prop]"
            :value-format="item.format"></el-date-picker>

          <el-switch v-else-if="item.type === 'switch'" v-model="form[item.prop]" :active-value="item.activeValue"
            :inactive-value="item.inactiveValue" :active-text="item.activeText"
            :inactive-text="item.inactiveText"></el-switch>

          <template v-else-if="item.type === 'upload'">
            <el-upload v-if="form.isPayment == 1" class="avatar-uploader" action="#" :limit="1"
              :file-list="form[item.prop] ? [{ url: form[item.prop] }] : []" :on-change="handleUploadChange"
              :auto-upload="false" :on-remove="handleRemoveProof" :before-upload="beforeUploadCheck"
              :on-exceed="handleExceed" list-type="picture">
              <el-button type="primary" size="small">上传凭证</el-button>
              <template #tip>
                <div class="el-upload__tip" v-if="!form['imagePath']">
                  请上传回款凭证截图(JPG/PNG, 小于10MB)
                </div>
              </template>
            </el-upload>
            <span v-else>无需上传</span>
          </template>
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
import { FormInstance, FormRules } from 'element-plus';
import { PropType, ref, watch, computed } from 'vue';
import { ElMessage } from 'element-plus';
import type { UploadFile } from 'element-plus'
import { uploadImage } from '@/api/pm';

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

const formRef = ref<FormInstance>();
const saveEdit = (formEl: FormInstance) => {
  if (!formEl) return;
  formEl.validate(valid => {
    if (!valid) return false;
    update(form.value);
  });
};

// 添加选择变化事件处理
const handleSelectChange = async (prop: string, value: any) => {
  // 选择项目名时自动带出项目编号
  if (prop === 'projectName') {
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

  // 回款状态修改同步改变回款凭证
  if (prop === 'isPayment') {
    if (value == 0) {
      form.value.imagePath = '';
      form.value.imageFilePath = ''
    }
  }
};

// 处理文件超出限制
const handleExceed = () => {
  ElMessage.warning('每次只能上传一个文件')
}

// 上传前校验
const beforeUploadCheck = (file: File) => {
  const isValidType = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)
  const isLt5M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error('只能上传JPG/PNG格式的图片!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过10MB!')
    return false
  }
  return true
}

// 表单验证
const validateForm = () => {
  formRef.value?.validate()
}

// 处理删除凭证
const handleRemoveProof = (row: any) => {
  form.value.imagePath = ''
  form.value.imageFilePath = ''
  validateForm()
}

// 处理上传文件变化
const handleUploadChange = async (file: UploadFile) => {
  // 先检查文件是否符合要求
  if (!beforeUploadCheck(file.raw as File)) {
    form.value.imagePath = ''
    form.value.imageFilePath = ''
    return
  }
  try {
    const formData = new FormData()
    formData.append('file', file.raw)
    // 调用上传接口
    const res = await uploadImage(formData)
    form.value.imagePath = res.data.payload
    form.value.imageFilePath = res.data.payload

    ElMessage.success('上传成功')
    validateForm()
  } catch (error) {
    ElMessage.error('上传失败')
    console.error('上传失败:', error)
  }
}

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
<style>
.avatar-uploader {
  width: 100%;
}

.avatar-uploader .el-upload-list--picture {
  width: 100%;
}

.el-upload-list--picture .el-upload-list__item-thumbnail {
  height: auto;
}
</style>