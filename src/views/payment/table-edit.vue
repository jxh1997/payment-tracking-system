<template>
  <div v-if="edit && isTip" class="tip-content">
    <span class="tip1">(*)</span> 修改此标识内容时会通知管理员
  </div>
  <el-form ref="formRef" :model="form" :rules="rules" label-width="150px">
    <el-row>
      <el-col :span="20" v-for="item in formOptions" :key="item.prop">
        <el-form-item :label="item.label" :prop="item.prop">
          <!-- 文本框 -->
          <el-input v-if="item.type === 'input'" v-model="form[item.prop]" :disabled="item.disabled"
            :placeholder="item.placeholder" clearable></el-input>

          <!-- 下拉框 -->
          <el-select v-else-if="item.type === 'select'" v-model="form[item.prop]" :disabled="item.disabled" filterable
            :placeholder="item.placeholder" clearable @change="handleSelectChange(item.prop, $event)">
            <el-option v-for="opt in item.opts" :key="opt.value" :label="opt.label" :value="opt.value"></el-option>
          </el-select>

          <!-- 日期选择 -->
          <el-date-picker v-else-if="item.type === 'date'" type="date" v-model="form[item.prop]"
            :placeholder="item.placeholder" value-format="YYYY-MM-DD"></el-date-picker>
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 回款清单 -->
    <el-divider content-position="left">回款清单</el-divider>
    <div class="payment-list">
      <el-button type="primary" size="small" @click="addPaymentItem">添加回款批次</el-button>

      <!-- 卡片式布局替代表格 -->
      <div class="payment-cards">
        <el-card v-for="(item, index) in form.paymentList" :key="index" class="payment-card" shadow="hover">
          <div class="card-header">
            <span>回款批次 #{{ index + 1 }}</span>
            <el-button type="danger" size="small" @click="removePaymentItem(index)" icon="Delete" circle plain />
          </div>

          <div class="card-content">
            <div class="form-row">
              <div class="form-item">
                <label>回款日期<span class="required">*</span></label>
                <el-date-picker v-model="item.date" type="date" placeholder="选择日期" @change="validateForm"
                  style="width: 100%" />
              </div>

              <div class="form-item">
                <label>回款类型<span class="required">*</span></label>
                <el-select v-model="item.type" placeholder="选择回款类型" @change="validateForm" style="width: 100%">
                  <el-option v-for="opt in paymentsTypeOpts" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label>回款金额<span class="required">*</span></label>
                <el-input-number v-model="item.amount" :precision="2" :controls="false" placeholder="请输入金额"
                  @change="validateForm" style="width: 100%" />
              </div>

              <div class="form-item">
                <label>是否开票<span class="required">*</span></label>
                <el-select v-model="item.isInvoice" placeholder="请选择是否开票" style="width: 100%">
                  <el-option v-for="opt in props.invoiceOpts" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label>回款状态<span class="required">*</span></label>
                <el-select v-model="item.status" placeholder="请选择状态" @change="handleStatusChange(item)"
                  style="width: 100%">
                  <el-option label="未回款" :value="false" />
                  <el-option label="已回款" :value="true" />
                </el-select>
              </div>

              <div class="form-item">
                <label>备注</label>
                <el-input v-model="item.comments" placeholder="请输入回款备注" clearable style="width: 100%" />
              </div>
            </div>

            <div class="form-row" v-if="item.status">
              <div class="form-item full-width">
                <label>回款凭证</label>
                <el-upload action="#" :limit="1" :file-list="item.proof ? [item.proof] : []"
                  :on-change="(file: UploadFile, fileList: UploadFiles) => handleUploadChange(item, file, fileList)"
                  :auto-upload="false" :on-remove="() => handleRemoveProof(item)"
                  :before-upload="(file: any) => beforeUploadCheck(file)" :on-exceed="handleExceed" list-type="picture"
                  style="width: 100%">
                  <el-button type="primary" size="small">上传凭证</el-button>
                  <template #tip v-if="!item.proof">
                    <div class="el-upload__tip">
                      请上传回款凭证截图(JPG/PNG, 小于10MB)
                    </div>
                  </template>
                </el-upload>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="total-amount">
        总回款金额: {{ totalPaymentAmount.toFixed(2) }} / 合同金额: {{ (form.contractMoney || 0).toFixed(2) }}
        <span v-if="amountMismatch" class="amount-error">(金额不匹配)</span>
      </div>
    </div>

    <el-form-item>
      <el-button type="primary" @click="handleSave">保 存</el-button>
      <el-button @click="resetForm">重 置</el-button>
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { UploadFile, UploadFiles } from 'element-plus'
import { uploadImage } from '@/api/pm';

const props = defineProps({
  formData: {
    type: Object,
    required: true,
    default: () => ({
      paymentList: []
    })
  },
  edit: {
    type: Boolean,
    default: false
  },
  isTip: {
    type: Boolean,
    default: false
  },
  projectOpts: {
    type: Object,
    required: true
  },
  stateOpts: {
    type: Object,
    required: true
  },
  invoiceOpts: {
    type: Object,
    required: true
  },
  // 回款类型选项
  paymentsTypeOpts: {
    type: Object,
    required: true
  },
})

const emit = defineEmits(['update'])

// 表单配置
const formOptions = [
  { type: 'select', label: '项目名称', prop: 'projectName', placeholder: '请输入项目名', opts: props.projectOpts, required: true },
  { type: 'input', label: '项目编号', prop: 'projectCode', placeholder: '请输入项目编号', required: false, disabled: true },
  { type: 'select', label: '项目状态', prop: 'currentState', placeholder: '请选择当前进展', opts: props.stateOpts, required: false, disabled: true },
]

// 表单数据
interface PaymentItem {
  date: string
  type: string
  amount: number
  status: boolean
  proof: any
  isInvoice: any
  comments: string
}

interface FormDataType {
  contractMoney: number
  paymentList: PaymentItem[]
  projectName?: string
  projectCode?: string
  currentState?: string
  [key: string]: any
}

const form = ref<FormDataType>({
  contractMoney: props.formData.contractMoney || 0,
  ...props.formData,
  paymentList: props.formData.paymentList ? props.formData.paymentList.map((item: { status: any; proof: any; }) => ({
    ...item,
    status: item.status || false,
    proof: item.proof || null
  })) : []
})

// 计算总回款金额
const totalPaymentAmount = computed(() => {
  return form.value.paymentList.reduce((sum: number, item: { amount: any; }) => {
    return sum + (Number(item.amount) || 0)
  }, 0)
})

// 检查金额是否匹配
const amountMismatch = computed(() => {
  const totalAmount = Number(form.value.contractMoney) || 0
  return Math.abs(totalPaymentAmount.value - totalAmount) > 0.01
})

const formRef = ref<FormInstance>()

// 验证规则
const rules = computed<FormRules>(() => {
  const result: FormRules = {
    // 原有的其他字段校验规则...
    paymentList: [
      {
        validator: (rule, value, callback) => {
          if (!value || value.length === 0) {
            callback(new Error('至少需要一条回款记录'))
            return
          }

          for (let i = 0; i < value.length; i++) {
            const item = value[i]
            if (!item.date) {
              callback(new Error(`第 ${i + 1} 条回款记录的日期不能为空`))
              return
            }
            if (!item.type) {
              callback(new Error(`第 ${i + 1} 条回款记录的类型不能为空`))
              return
            }
            if (item.amount === null || item.amount === undefined || item.amount <= 0) {
              callback(new Error(`第 ${i + 1} 条回款记录的金额必须大于0`))
              return
            }
            if (item.isInvoice === null || item.isInvoice === undefined) {
              callback(new Error(`第 ${i + 1} 条回款记录的"是否开票"不能为空`))
              return
            }
          }
          callback()
        },
        trigger: 'blur'
      }
    ]
  }

  formOptions.forEach(item => {
    if (item.required) {
      result[item.prop] = [{ required: true, message: `${item.label}不能为空`, trigger: 'blur' }]
    }
  })

  // 添加金额校验规则
  result.contractMoney = [
    { required: true, message: '回款金额不能为空', trigger: 'blur' },
    { validator: validateTotalAmount, trigger: 'blur' }
  ]

  return result
})

// 金额校验
const validateTotalAmount = (rule: any, value: any, callback: any) => {
  if (amountMismatch.value) {
    callback(new Error('分批回款金额总和必须等于总回款金额'))
  } else {
    callback()
  }
}

// 验证回款凭证
const validatePaymentProof = () => {
  for (const item of form.value.paymentList) {
    if (item.status && !item.proof) {
      ElMessage.error(`请上传第${form.value.paymentList.indexOf(item) + 1}条回款记录的凭证截图`)
      return false
    }
  }
  return true
}

// 表单验证
const validateForm = () => {
  formRef.value?.validate()
}

// 添加回款批次
const addPaymentItem = () => {
  form.value.paymentList.push({
    date: '',
    type: '',
    amount: 0,
    status: false,
    proof: null,
    isInvoice: null,
    comments: '',
  })
  validateForm()
}

// 删除回款批次
const removePaymentItem = (index: number) => {
  form.value.paymentList.splice(index, 1)
  validateForm()
}

// 处理回款状态变化
const handleStatusChange = (row: any) => {
  if (!row.status) {
    row.proof = null
  }
  validateForm()
}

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

// 处理上传文件变化
const handleUploadChange = async (row: any, file: UploadFile, fileList: UploadFiles) => {
  // 先检查文件是否符合要求
  if (!beforeUploadCheck(file.raw as File)) {
    row.proof = null
    return
  }
  try {
    const formData = new FormData()
    formData.append('file', file.raw)

    // 显示上传中状态
    row.uploading = true

    // 调用上传接口
    const res = await uploadImage(formData)

    // 上传成功后保存返回的文件信息
    row.proof = {
      name: file.name,
      url: res.data.payload, // 假设接口返回文件URL
      uid: file.uid
    }

    ElMessage.success('上传成功')
    validateForm()
  } catch (error) {
    ElMessage.error('上传失败')
    console.error('上传失败:', error)
  }
}

// 处理删除凭证
const handleRemoveProof = (row: any) => {
  row.proof = null
  validateForm()
}

// 处理paymentList数据
const transformPaymentData = (data: any) => {
  return data.paymentList.map((payment, index) => ({
    comments: payment.comments || "", // 备注
    currentState: data.currentState, // 项目状态
    id: data.id || 0, // 如果没有id则默认为0
    imageFilePath: payment.proof?.url || "", // 回款凭证url，如果有 proof.url 则使用，否则空字符串
    isInvoice: payment.isInvoice, // 是否开票
    isPayment: payment.status ? 1 : 0, // 回款状态 status=true → 1，false → 0
    projectCode: data.projectCode, // 项目编号
    receivedPaymentsDay: new Date(payment.date).toISOString(), // 回款日期 转换为 ISO 格式
    receivedPaymentsMoney: payment.amount, // 回款金额 直接使用 amount
    receivedPaymentsType: payment.type // 回款类型 直接使用 type
  }));
}

// 处理下拉框变化
const handleSelectChange = (prop: string, value: any) => {
  // 选择项目名时自动带出项目编号
  if (prop === 'projectName') {
    // 找到当前select配置项
    const projectField = formOptions.find(item => item.prop === 'projectName');
    if (!projectField) return;
    // 找到选中的项目
    const selectedProject = projectField.opts?.find((opt: { value: any; }) => opt.value === value);
    if (selectedProject) {
      // 自动填充关联字段
      if ('projectCode' in selectedProject) {
        form.value.projectCode = selectedProject.projectCode;
      }
      if ('contractMoney' in selectedProject) {
        form.value.contractMoney = selectedProject.contractMoney;
      }
      if ('currentState' in selectedProject) {
        form.value.currentState = selectedProject.currentState;
      }

    } else {
      // 如果没有选中项目，清空项目编号
      form.value.projectCode = '';
      form.value.contractMoney = 0;
      form.value.currentState = '';
    }
  }
}

// 保存表单时增加校验
const handleSave = () => {
  if (!formRef.value) return

  formRef.value.validate((valid) => {
    if (!valid) {
      ElMessage.error('请填写完整表单')
      return
    }

    // 检查 paymentList 是否为空
    if (!form.value.paymentList || form.value.paymentList.length === 0) {
      ElMessage.error('至少需要一条回款记录')
      return
    }

    // 检查每条回款记录的必填字段
    for (let i = 0; i < form.value.paymentList.length; i++) {
      const item = form.value.paymentList[i]
      if (!item.date) {
        ElMessage.error(`请填写第 ${i + 1} 条回款记录的日期`)
        return
      }
      if (!item.type) {
        ElMessage.error(`请选择第 ${i + 1} 条回款记录的类型`)
        return
      }
      if (item.amount === null || item.amount === undefined || item.amount <= 0) {
        ElMessage.error(`第 ${i + 1} 条回款记录的金额必须大于0`)
        return
      }
      if (item.isInvoice === null || item.isInvoice === undefined) {
        ElMessage.error(`请选择第 ${i + 1} 条回款记录的是否开票`)
        return
      }
    }

    if (amountMismatch.value) {
      ElMessage.error('分批回款金额总和必须等于总回款金额')
      return
    }

    if (!validatePaymentProof()) {
      return
    }

    const transformedData = transformPaymentData(form.value)

    emit('update', transformedData)
  })
}

const resetForm = () => {
  form.value = {
    contractMoney: props.formData.contractMoney || 0,
    ...props.formData,
    paymentList: props.formData.paymentList ? props.formData.paymentList.map((item: { status: any; proof: any; }) => ({
      ...item,
      status: item.status || false,
      proof: item.proof || null
    })) : []
  }
}

watch(() => props.formData, (newVal) => {
  form.value = {
    contractMoney: newVal.contractMoney || 0,
    ...newVal,
    paymentList: newVal.paymentList ? newVal.paymentList.map((item: { status: any; proof: any; }) => ({
      ...item,
      status: item.status || false,
      proof: item.proof || null
    })) : []
  }
}, { deep: true });

</script>
<style scoped>
.required {
  color: #f56c6c;
  margin-left: 4px;
}

.tip-content {
  margin-bottom: 20px;
  color: #999;
}

.tip1 {
  color: blue;
}

.payment-list {
  margin: 20px 0;
}

.payment-cards {
  margin-top: 15px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 16px;
}

.payment-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-weight: bold;
}

.card-content {
  padding: 0 8px;
}

.form-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.form-item {
  flex: 1;
}

.form-item.full-width {
  flex: 0 0 100%;
}

.form-item label {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: #606266;
}

.total-amount {
  margin-top: 16px;
  font-weight: bold;
  text-align: right;
  padding-right: 20px;
}

.amount-error {
  color: #f56c6c;
  margin-left: 10px;
}

@media (max-width: 768px) {
  .payment-cards {
    grid-template-columns: 1fr;
  }

  .form-row {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
