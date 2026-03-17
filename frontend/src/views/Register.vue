<template>
  <div class="max-w-md mx-auto">
    <div class="bg-white p-8 rounded-lg shadow-md">
      <h2 class="text-2xl font-bold text-center mb-6">用户注册</h2>

      <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="handleRegister">
        <el-form-item prop="real_name">
          <el-input
            v-model="form.real_name"
            placeholder="真实姓名"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>

        <el-form-item prop="id_card">
          <el-input
            v-model="form.id_card"
            placeholder="身份证号"
            prefix-icon="Document"
            size="large"
          />
        </el-form-item>

        <el-form-item prop="phone">
          <el-input
            v-model="form.phone"
            placeholder="手机号"
            prefix-icon="Phone"
            size="large"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="登录密码（至少 6 位）"
            prefix-icon="Lock"
            size="large"
            show-password
          />
        </el-form-item>

        <el-form-item prop="confirm_password">
          <el-input
            v-model="form.confirm_password"
            type="password"
            placeholder="确认密码"
            prefix-icon="Lock"
            size="large"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-checkbox v-model="form.agree">
            我已阅读并同意 <a href="#" class="text-primary-600">《用户协议》</a> 和 <a href="#" class="text-primary-600">《隐私政策》</a>
          </el-checkbox>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            native-type="submit"
            size="large"
            :loading="loading"
            class="w-full"
          >
            注册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="mt-6 text-center text-sm">
        <span class="text-gray-600">已有账号？</span>
        <router-link to="/login" class="text-primary-600 hover:text-primary-700">
          立即登录
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import api from '@/utils/api'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  real_name: '',
  id_card: '',
  phone: '',
  password: '',
  confirm_password: '',
  agree: false
})

const validateIdCard = (rule, value, callback) => {
  const pattern = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/
  if (value && !pattern.test(value)) {
    callback(new Error('身份证号格式不正确'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  real_name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  id_card: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { validator: validateIdCard, trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' }
  ],
  confirm_password: [{ validator: validateConfirmPassword, trigger: 'blur' }]
}

const handleRegister = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    if (!form.agree) {
      ElMessage.warning('请先同意用户协议和隐私政策')
      return
    }

    loading.value = true
    try {
      const res = await api.post('/auth/register', {
        phone: form.phone,
        password: form.password,
        real_name: form.real_name,
        id_card: form.id_card
      })
      
      if (res.success) {
        userStore.setToken(res.data.token, {
          user_id: res.data.user_id,
          phone: res.data.phone,
          real_name: res.data.real_name
        })
        
        ElMessage.success('注册成功')
        router.push('/dashboard')
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || '注册失败')
    } finally {
      loading.value = false
    }
  })
}
</script>
