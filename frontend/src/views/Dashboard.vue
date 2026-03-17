<template>
  <div class="max-w-6xl mx-auto">
    <div class="mb-6">
      <h2 class="text-2xl font-bold">我的债务</h2>
      <p class="text-gray-600">管理和查看您的债务信息</p>
    </div>

    <el-row :gutter="16">
      <!-- 左侧：用户信息 -->
      <el-col :span="8">
        <div class="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 class="font-semibold mb-4">个人信息</h3>
          <div v-if="userInfo" class="space-y-3">
            <div>
              <span class="text-gray-500 text-sm">姓名</span>
              <p>{{ userInfo.real_name }}</p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">手机号</span>
              <p>{{ userInfo.phone_number }}</p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">身份证号</span>
              <p>{{ userInfo.id_card }}</p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">认证状态</span>
              <p>
                <el-tag :type="userInfo.is_verified ? 'success' : 'warning'">
                  {{ userInfo.is_verified ? '已认证' : '未认证' }}
                </el-tag>
              </p>
            </div>
          </div>
        </div>

        <!-- 统计卡片 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-semibold mb-4">债务统计</h3>
          <div class="space-y-4">
            <div>
              <div class="text-sm text-gray-500">总债务笔数</div>
              <div class="text-2xl font-bold">{{ totalDebts }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">总本金</div>
              <div class="text-2xl font-bold text-primary-600">¥{{ formatNumber(totalPrincipal) }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">总利息</div>
              <div class="text-2xl font-bold text-orange-600">¥{{ formatNumber(totalInterest) }}</div>
            </div>
          </div>
        </div>
      </el-col>

      <!-- 右侧：债务列表 -->
      <el-col :span="16">
        <!-- 银行债务 -->
        <div class="bg-white p-6 rounded-lg shadow-md mb-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold">🏦 银行债务</h3>
            <el-button type="primary" size="small" @click="showBankDialog = true">
              + 新增
            </el-button>
          </div>

          <el-table v-if="debts.bank_debts.length > 0" :data="debts.bank_debts">
            <el-table-column prop="bank_name" label="银行名称" />
            <el-table-column prop="principal_amount" label="本金" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.principal_amount) }}</template>
            </el-table-column>
            <el-table-column prop="interest_amount" label="利息" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.interest_amount) }}</template>
            </el-table-column>
            <el-table-column prop="overdue_date" label="逾期日期" />
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="danger" size="small" @click="deleteDebt('bank', row.debt_id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-else description="暂无银行债务记录" />
        </div>

        <!-- 贷款公司债务 -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-semibold">💳 贷款公司债务</h3>
            <el-button type="primary" size="small" @click="showLoanDialog = true">
              + 新增
            </el-button>
          </div>

          <el-table v-if="debts.loan_debts.length > 0" :data="debts.loan_debts">
            <el-table-column prop="company_name" label="公司名称" />
            <el-table-column prop="principal_amount" label="本金" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.principal_amount) }}</template>
            </el-table-column>
            <el-table-column prop="interest_amount" label="利息" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.interest_amount) }}</template>
            </el-table-column>
            <el-table-column prop="overdue_date" label="逾期日期" />
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="danger" size="small" @click="deleteDebt('loan', row.debt_id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-else description="暂无贷款公司债务记录" />
        </div>
      </el-col>
    </el-row>

    <!-- 新增银行债务对话框 -->
    <el-dialog v-model="showBankDialog" title="新增银行债务" width="500px">
      <el-form :model="bankForm" label-width="100px">
        <el-form-item label="银行名称">
          <el-select v-model="bankForm.bank_name" placeholder="请选择银行" class="w-full">
            <el-option v-for="bank in debts.banks" :key="bank" :label="bank" :value="bank" />
          </el-select>
        </el-form-item>
        <el-form-item label="本金金额">
          <el-input-number v-model="bankForm.principal_amount" :min="0" :precision="2" class="w-full" />
        </el-form-item>
        <el-form-item label="利息金额">
          <el-input-number v-model="bankForm.interest_amount" :min="0" :precision="2" class="w-full" />
        </el-form-item>
        <el-form-item label="逾期日期">
          <el-date-picker v-model="bankForm.overdue_date" type="date" placeholder="选择日期" class="w-full" />
        </el-form-item>
        <el-form-item label="申请地点">
          <el-input v-model="bankForm.application_location" placeholder="省市区" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showBankDialog = false">取消</el-button>
        <el-button type="primary" @click="addBankDebt">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新增贷款公司债务对话框 -->
    <el-dialog v-model="showLoanDialog" title="新增贷款公司债务" width="500px">
      <el-form :model="loanForm" label-width="100px">
        <el-form-item label="公司名称">
          <el-select v-model="loanForm.company_name" placeholder="请选择公司" class="w-full">
            <el-option v-for="company in debts.loan_companies" :key="company" :label="company" :value="company" />
          </el-select>
        </el-form-item>
        <el-form-item label="本金金额">
          <el-input-number v-model="loanForm.principal_amount" :min="0" :precision="2" class="w-full" />
        </el-form-item>
        <el-form-item label="利息金额">
          <el-input-number v-model="loanForm.interest_amount" :min="0" :precision="2" class="w-full" />
        </el-form-item>
        <el-form-item label="逾期日期">
          <el-date-picker v-model="loanForm.overdue_date" type="date" placeholder="选择日期" class="w-full" />
        </el-form-item>
        <el-form-item label="申请地址">
          <el-input v-model="loanForm.application_address" placeholder="详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showLoanDialog = false">取消</el-button>
        <el-button type="primary" @click="addLoanDebt">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/utils/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const userInfo = ref(null)
const debts = ref({ bank_debts: [], loan_debts: [], banks: [], loan_companies: [] })
const showBankDialog = ref(false)
const showLoanDialog = ref(false)

const bankForm = reactive({
  bank_name: '',
  principal_amount: 0,
  interest_amount: 0,
  overdue_date: '',
  application_location: ''
})

const loanForm = reactive({
  company_name: '',
  principal_amount: 0,
  interest_amount: 0,
  overdue_date: '',
  application_address: ''
})

const totalDebts = computed(() => debts.value.bank_debts.length + debts.value.loan_debts.length)
const totalPrincipal = computed(() => {
  const bank = debts.value.bank_debts.reduce((sum, d) => sum + Number(d.principal_amount), 0)
  const loan = debts.value.loan_debts.reduce((sum, d) => sum + Number(d.principal_amount), 0)
  return bank + loan
})
const totalInterest = computed(() => {
  const bank = debts.value.bank_debts.reduce((sum, d) => sum + Number(d.interest_amount), 0)
  const loan = debts.value.loan_debts.reduce((sum, d) => sum + Number(d.interest_amount), 0)
  return bank + loan
})

const formatNumber = (num) => Number(num).toLocaleString('zh-CN', { minimumFractionDigits: 2 })

const loadUserData = async () => {
  try {
    const [userRes, debtsRes] = await Promise.all([
      api.get('/users/me'),
      api.get('/debts/my')
    ])
    
    if (userRes.success) {
      userInfo.value = userRes.data
    }
    if (debtsRes.success) {
      debts.value = debtsRes.data
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  }
}

const addBankDebt = async () => {
  try {
    const res = await api.post('/debts/bank', {
      ...bankForm,
      overdue_date: new Date(bankForm.overdue_date).toISOString().split('T')[0]
    })
    
    if (res.success) {
      ElMessage.success('添加成功')
      showBankDialog.value = false
      loadUserData()
      // 重置表单
      Object.assign(bankForm, {
        bank_name: '',
        principal_amount: 0,
        interest_amount: 0,
        overdue_date: '',
        application_location: ''
      })
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '添加失败')
  }
}

const addLoanDebt = async () => {
  try {
    const res = await api.post('/debts/loan', {
      ...loanForm,
      overdue_date: new Date(loanForm.overdue_date).toISOString().split('T')[0]
    })
    
    if (res.success) {
      ElMessage.success('添加成功')
      showLoanDialog.value = false
      loadUserData()
      Object.assign(loanForm, {
        company_name: '',
        principal_amount: 0,
        interest_amount: 0,
        overdue_date: '',
        application_address: ''
      })
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '添加失败')
  }
}

const deleteDebt = async (type, id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条债务记录吗？', '提示', {
      type: 'warning'
    })
    
    const res = await api.delete(`/debts/${type}/${id}`)
    
    if (res.success) {
      ElMessage.success('删除成功')
      loadUserData()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadUserData()
})
</script>
