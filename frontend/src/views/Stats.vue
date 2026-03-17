<template>
  <div class="max-w-6xl mx-auto">
    <div class="mb-6">
      <h2 class="text-2xl font-bold">统计分析</h2>
      <p class="text-gray-600">平台债务数据概览</p>
    </div>

    <!-- 总览卡片 -->
    <el-row :gutter="16" class="mb-8">
      <el-col :span="6">
        <div class="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
          <div class="text-sm opacity-80">总登记人数</div>
          <div class="text-3xl font-bold mt-2">{{ formatNumber(stats.total_users) }}</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-md">
          <div class="text-sm opacity-80">总债务笔数</div>
          <div class="text-3xl font-bold mt-2">{{ formatNumber(stats.total_debts) }}</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
          <div class="text-sm opacity-80">总债务金额</div>
          <div class="text-3xl font-bold mt-2">¥{{ formatNumber(stats.total_amount / 10000, 1) }}万</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-md">
          <div class="text-sm opacity-80">总本金</div>
          <div class="text-3xl font-bold mt-2">¥{{ formatNumber(stats.total_principal / 10000, 1) }}万</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- 逾期分布图 -->
      <el-col :span="12">
        <div class="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 class="font-semibold mb-4">📊 逾期时间分布（近 12 个月）</h3>
          <div v-if="overdueDistribution.length > 0" class="h-64">
            <div class="space-y-3">
              <div v-for="item in overdueDistribution" :key="item.month" class="flex items-center">
                <div class="w-24 text-sm text-gray-600">{{ item.month }}</div>
                <div class="flex-1 mx-4">
                  <div class="h-6 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      class="h-full bg-primary-500 rounded-full transition-all duration-500"
                      :style="{ width: getPercentage(item.count) + '%' }"
                    />
                  </div>
                </div>
                <div class="w-20 text-right text-sm font-medium">{{ item.count }}笔</div>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无数据" />
        </div>
      </el-col>

      <!-- 银行排名 -->
      <el-col :span="12">
        <div class="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 class="font-semibold mb-4">🏦 银行债务 TOP10</h3>
          <el-table v-if="rankings.banks.length > 0" :data="rankings.banks" size="small">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="name" label="银行" />
            <el-table-column prop="count" label="笔数" align="right" />
            <el-table-column prop="total_amount" label="金额" align="right">
              <template #default="{ row }">¥{{ (row.total_amount / 10000).toFixed(1) }}万</template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无数据" />
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- 贷款公司排名 -->
      <el-col :span="12">
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-semibold mb-4">💳 贷款平台 TOP10</h3>
          <el-table v-if="rankings.loan_companies.length > 0" :data="rankings.loan_companies" size="small">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="name" label="平台" />
            <el-table-column prop="count" label="笔数" align="right" />
            <el-table-column prop="total_amount" label="金额" align="right">
              <template #default="{ row }">¥{{ (row.total_amount / 10000).toFixed(1) }}万</template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无数据" />
        </div>
      </el-col>

      <!-- 分类统计 -->
      <el-col :span="12">
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h3 class="font-semibold mb-4">📈 债务分类统计</h3>
          <div class="space-y-4">
            <div class="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <div>
                <div class="font-semibold">🏦 银行债务</div>
                <div class="text-sm text-gray-600">{{ stats.bank_debts.count }}笔</div>
              </div>
              <div class="text-xl font-bold text-blue-600">¥{{ (stats.bank_debts.amount / 10000).toFixed(1) }}万</div>
            </div>
            <div class="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
              <div>
                <div class="font-semibold">💳 贷款公司债务</div>
                <div class="text-sm text-gray-600">{{ stats.loan_debts.count }}笔</div>
              </div>
              <div class="text-xl font-bold text-orange-600">¥{{ (stats.loan_debts.amount / 10000).toFixed(1) }}万</div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/utils/api'

const stats = ref({
  total_users: 0,
  total_debts: 0,
  total_amount: 0,
  total_principal: 0,
  total_interest: 0,
  bank_debts: { count: 0, amount: 0 },
  loan_debts: { count: 0, amount: 0 }
})

const overdueDistribution = ref([])
const rankings = ref({ banks: [], loan_companies: [] })

const formatNumber = (num, decimals = 0) => {
  return Number(num).toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

const getPercentage = (count) => {
  if (overdueDistribution.value.length === 0) return 0
  const max = Math.max(...overdueDistribution.value.map(item => item.count))
  return (count / max) * 100
}

const loadStats = async () => {
  try {
    const [overviewRes, distributionRes, rankingsRes] = await Promise.all([
      api.get('/stats/overview'),
      api.get('/stats/overdue-distribution'),
      api.get('/stats/rankings')
    ])

    if (overviewRes.success) {
      stats.value = overviewRes.data
    }
    if (distributionRes.success) {
      overdueDistribution.value = distributionRes.data
    }
    if (rankingsRes.success) {
      rankings.value = rankingsRes.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>
