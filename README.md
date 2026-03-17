# 债务查询系统

一个安全、便捷的个人债务登记与查询平台。

## 系统概述

- **系统类型**：个人债务登记查询网页
- **用户分类**：登录用户（可登记/修改）、游客（仅查询）
- **数据容量**：支持数十万条数据存储与查询

## 功能特点

### 🔐 用户权限体系
- **登录用户**：可登记、修改债务信息
  - 手机号注册/登录
  - 微信/支付宝登录（预留接口）
  - 实名认证（预留接口）
- **游客用户**：仅查询功能
  - 身份证前六位 + 后六位 + 姓名验证

### 📝 核心功能模块

1. **登录认证模块**
   - 手机号注册/登录
   - 第三方登录预留接口

2. **债务登记模块**
   - 银行债务登记（20 家常见银行）
   - 贷款公司债务登记（15 家常见平台）
   - 个人信息管理

3. **查询模块**
   - 身份证验证查询
   - 债务详情展示
   - 历史记录查看

4. **统计分析模块**
   - 总登记人数/债务金额统计
   - 逾期时间分布图表
   - 银行/平台排名

## 技术架构

### 后端
- **框架**：Node.js + Express
- **数据库**：SQLite（开发）/ MySQL（生产）
- **认证**：JWT + bcrypt
- **安全**：Helmet、速率限制、SQL 注入防护

### 前端
- **框架**：Vue 3 + Vite
- **UI 组件**：Element Plus
- **状态管理**：Pinia
- **路由**：Vue Router
- **样式**：Tailwind CSS

## 快速开始

### 环境要求
- Node.js >= 18
- npm >= 9

### 安装后端

```bash
cd backend

# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 启动服务
npm start
# 或开发模式
npm run dev
```

后端服务将运行在 `http://localhost:3000`

### 安装前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务将运行在 `http://localhost:5173`

## 数据库设计

### 用户表 (users)
- user_id (主键)
- phone_number (手机号)
- wechat_openid (微信 ID)
- alipay_user_id (支付宝 ID)
- real_name (真实姓名)
- id_card (身份证号)
- password_hash (密码哈希)
- registration_time (注册时间)
- is_verified (是否实名认证)

### 银行债务表 (bank_debts)
- debt_id (主键)
- user_id (外键)
- bank_name (银行名称)
- principal_amount (本金金额)
- interest_amount (利息金额)
- overdue_date (逾期日期)
- application_location (申请地点)
- created_time / updated_time

### 贷款公司债务表 (loan_company_debts)
- debt_id (主键)
- user_id (外键)
- company_name (公司名称)
- principal_amount (本金金额)
- interest_amount (利息金额)
- overdue_date (逾期日期)
- application_address (申请地址)
- created_time / updated_time

### 统计数据表 (statistics)
- stat_id (主键)
- total_users / total_debt_amount / total_principal_amount
- stat_date / created_at

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/wechat` - 微信登录（预留）
- `POST /api/auth/alipay` - 支付宝登录（预留）

### 债务接口
- `POST /api/debts/bank` - 添加银行债务
- `POST /api/debts/loan` - 添加贷款债务
- `GET /api/debts/my` - 获取我的债务列表
- `DELETE /api/debts/:type/:id` - 删除债务

### 查询接口
- `POST /api/query/debt` - 查询债务信息
- `POST /api/query/validate-id` - 验证身份证号

### 统计接口
- `GET /api/stats/overview` - 获取统计数据
- `GET /api/stats/overdue-distribution` - 逾期分布
- `GET /api/stats/rankings` - 银行/平台排名

### 用户接口
- `GET /api/users/me` - 获取当前用户信息
- `PUT /api/users/me` - 更新用户信息

## 安全特性

- 🔒 密码 bcrypt 加密存储
- 🔐 JWT Token 认证
- 🛡️ Helmet 安全头
- ⚡ 速率限制防刷
- 🚫 SQL 注入防护
- 🔍 身份证信息脱敏展示

## 项目结构

```
debt-query-system/
├── backend/
│   ├── app.js              # 主入口
│   ├── package.json
│   ├── config/
│   │   └── database.js     # 数据库配置
│   ├── middleware/
│   │   └── auth.js         # 认证中间件
│   ├── routes/
│   │   ├── auth.js         # 认证路由
│   │   ├── debts.js        # 债务路由
│   │   ├── query.js        # 查询路由
│   │   ├── stats.js        # 统计路由
│   │   └── users.js        # 用户路由
│   └── database/
│       └── debt_system.db  # SQLite 数据库
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.js
        ├── App.vue
        ├── style.css
        ├── router/
        ├── store/
        ├── utils/
        └── views/
```

## 开发说明

### 环境变量

创建 `backend/.env` 文件：

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
FRONTEND_URL=http://localhost:5173
```

### 数据库初始化

```bash
cd backend
node scripts/init-db.js
```

或直接运行：
```bash
npm run init-db
```

## 部署建议

### 生产环境
1. 使用 MySQL 替代 SQLite
2. 配置 HTTPS
3. 设置强密码 JWT_SECRET
4. 启用 CORS 白名单
5. 配置 Nginx 反向代理
6. 使用 PM2 管理 Node 进程

### Docker 部署（待实现）
```bash
docker build -t debt-query-system .
docker run -p 3000:3000 -p 5173:5173 debt-query-system
```

## 注意事项

⚠️ **重要提醒**：
- 本系统涉及敏感个人信息，请确保数据安全
- 生产环境必须使用 HTTPS
- 定期备份数据库
- 遵守相关法律法规，保护用户隐私

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎联系。
