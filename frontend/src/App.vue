<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <router-link to="/" class="text-xl font-bold text-primary-600">
              债务查询系统
            </router-link>
          </div>
          <div class="flex items-center space-x-4">
            <router-link to="/query" class="text-gray-600 hover:text-primary-600">
              查询债务
            </router-link>
            <router-link to="/stats" class="text-gray-600 hover:text-primary-600">
              统计分析
            </router-link>
            <template v-if="isLoggedIn">
              <router-link to="/dashboard" class="text-gray-600 hover:text-primary-600">
                我的债务
              </router-link>
              <button @click="logout" class="text-gray-600 hover:text-red-600">
                退出登录
              </button>
            </template>
            <template v-else>
              <router-link to="/login" class="text-gray-600 hover:text-primary-600">
                登录
              </router-link>
              <router-link to="/register" class="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
                注册
              </router-link>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <router-view />
    </main>

    <footer class="bg-white border-t mt-12">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <p class="text-center text-gray-500 text-sm">
          © 2026 债务查询系统 - 保护您的债务信息安全
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const isLoggedIn = computed(() => userStore.isLoggedIn)

const logout = () => {
  userStore.logout()
  router.push('/')
}
</script>
