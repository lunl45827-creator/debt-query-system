<template>
  <div class="text-center py-12">
    <h1 class="text-4xl font-bold text-gray-900 mb-4">
      债务查询系统
    </h1>
    <p class="text-xl text-gray-600 mb-8">
      安全、便捷的个人债务登记与查询平台
    </p>

    <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
      <div class="bg-white p-6 rounded-lg shadow-md">
        <div class="text-4xl mb-4">🔍</div>
        <h3 class="text-xl font-semibold mb-2">债务查询</h3>
        <p class="text-gray-600 mb-4">
          通过身份证信息快速查询个人债务情况
        </p>
        <router-link to="/query" class="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 inline-block">
          立即查询
        </router-link>
      </div>

      <div class="bg-white p-6 rounded-lg shadow-md">
        <div class="text-4xl mb-4">📝</div>
        <h3 class="text-xl font-semibold mb-2">债务登记</h3>
        <p class="text-gray-600 mb-4">
          登录后可登记和管理个人债务信息
        </p>
        <router-link to="/register" class="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 inline-block">
          免费注册
        </router-link>
      </div>
    </div>

    <div class="mt-16 bg-white p-8 rounded-lg shadow-md max-w-4xl mx-auto">
      <h2 class="text-2xl font-bold mb-6">系统特点</h2>
      <div class="grid md:grid-cols-3 gap-6">
        <div class="text-center">
          <div class="text-3xl mb-2">🔒</div>
          <h4 class="font-semibold mb-1">安全隐私</h4>
          <p class="text-gray-600 text-sm">数据加密存储，严格保护个人隐私</p>
        </div>
        <div class="text-center">
          <div class="text-3xl mb-2">⚡</div>
          <h4 class="font-semibold mb-1">快速查询</h4>
          <p class="text-gray-600 text-sm">身份证验证，秒级查询结果</p>
        </div>
        <div class="text-center">
          <div class="text-3xl mb-2">📊</div>
          <h4 class="font-semibold mb-1">统计分析</h4>
          <p class="text-gray-600 text-sm">多维度数据分析，清晰直观</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>
