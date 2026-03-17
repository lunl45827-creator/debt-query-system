<template>
  <div class="max-w-2xl mx-auto">
    <div class="bg-white p-8 rounded-lg shadow-md">
      <h2 class="text-2xl font-bold mb-6">债务查询</h2>
      
      <el-alert
        title="查询说明"
        type="info"
        :closable="false"
        class="mb-6"
      >
        <p class="text-sm">
          请输入身份证前六位和后六位以及姓名进行查询。<br>
          系统会严格保护您的隐私信息，查询结果仅显示债务概要。
        </p>
      </el-alert>

      <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="handleQuery">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="身份证前六位" prop="id_front">
              <el-input
                v-model="form.id_front"
                placeholder="例如：110101"
                maxlength="6"
                size="large"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证后六位" prop="id_back">
              <el-input
                v-model="form.id_back"
                placeholder="例如：123456"
                maxlength="6"
                size="large"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="姓名" prop="real_name">
          <el-input
            v-model="form.real_name"
            placeholder="请输入姓名"
            size="large"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            native-type="submit"
            size="large"
            :loading="loading"
            class="w-full"
          >
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 查询结果 -->
      <div v-if="queryResult" class="mt-8">
        <el-divider>查询结果</el-divider>
        
        <template v-if="queryResult.found">
          <div class="bg-blue-50 p-4 rounded-lg mb-4">
            <h3 class="font-semibold text-lg mb-2">📋 基本信息</h3>
            <p class="text-sm">姓名：{{ queryResult.user_info.real_name }}</p>
            <p class="text-sm">身份证号：{{ queryResult.user_info.id_card }}</p>
          </div>

          <div class="grid md:grid-cols-3 gap-4 mb-6">
            <div class="bg-red-50 p-4 rounded-lg text-center">
              <div class="text-2xl font-bold text-red-600">¥{{ formatNumber(queryResult.summary.total_amount) }}</div>
              <div class="text-sm text-gray-600 mt-1">总债务金额</div>
            </div>
            <div class="bg-orange-50 p-4 rounded-lg text-center">
              <div class="text-2xl font-bold text-orange-600">¥{{ formatNumber(queryResult.summary.total_principal) }}</div>
              <div class="text-sm text-gray-600 mt-1">总本金</div>
            </div>
            <div class="bg-yellow-50 p-4 rounded-lg text-center">
              <div class="text-2xl font-bold text-yellow-600">¥{{ formatNumber(queryResult.summary.total_interest) }}</div>
              <div class="text-sm text-gray-600 mt-1">总利息</div>
            </div>
          </div>

          <!-- 银行债务 -->
          <div v-if="queryResult.bank_debts.length > 0" class="mb-6">
            <h3 class="font-semibold mb-3">🏦 银行债务（{{ queryResult.bank_debts.length }}笔）</h3>
            <el-table :data="queryResult.bank_debts" size="small">
              <el-table-column prop="bank_name" label="银行" />
              <el-table-column prop="principal_amount" label="本金" align="right">
                <template #default="{ row }">¥{{ formatNumber(row.principal_amount) }}</template>
              </el-table-column>
              <el-table-column prop="interest_amount" label="利息" align="right">
                <template #default="{ row }">¥{{ formatNumber(row.interest_amount) }}</template>
              </el-table-column>
              <el-table-column prop="overdue_date" label="逾期日期" />
            </el-table>
          </div>

          <!-- 贷款公司债务 -->
          <div v-if="queryResult.loan_debts.length > 0">
            <h3 class="font-semibold mb-3">💳 贷款公司债务（{{ queryResult.loan_debts.length }}笔）</h3>
            <el-table :data="queryResult.loan_debts" size="small">
              <el-table-column prop="company_name" label="平台" />
              <el-table-column prop="principal_amount" label="本金" align="right">
                <template #default="{ row }">¥{{ formatNumber(row.principal_amount) }}</template>
              </el-table-column>
              <el-table-column prop="interest_amount" label="利息" align="right">
                <template #default="{ row }">¥{{ formatNumber(row.interest_amount) }}</template>
              </el-table-column>
              <el-table-column prop="overdue_date" label="逾期日期" />
            </el-table>
          </div>
        </template>

        <template v-else>
          <el-result icon="info" title="未查询到债务信息" sub-title="系统中暂无该用户的债务登记记录">
            <template #extra>
              <el-button type="primary" @click="form.id_front = ''; form.id_back = ''; form.real_name = ''">
                重新查询
              </el-button>
            </template>
          </el-result>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/utils/api'

const formRef = ref(null)
const loading = ref(false)
const queryResult = ref(null)

const form = reactive({
  id_front: '',
  id_back: '',
  real_name: ''
})

const rules = {
  id_front: [
    { required: true, message: '请输入身份证前六位', trigger: 'blur' },
    { len: 6, message: '请输入 6 位数字', trigger: 'blur' }
  ],
  id_back: [
    { required: true, message: '请输入身份证后六位', trigger: 'blur' },
    { len: 6, message: '请输入 6 位数字或字母', trigger: 'blur' }
  ],
  real_name: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
}

const formatNumber = (num) => {
  return Number(num).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const handleQuery = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      const res = await api.post('/query/debt', form)
      
      if (res.success) {
        queryResult.value = res.data
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || '查询失败')
    } finally {
      loading.value = false
    }
  })
}
</script>
