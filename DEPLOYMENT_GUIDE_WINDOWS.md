# 债务查询系统 - Windows 服务器部署教程（完整版）

## 📋 适用人群

使用 Windows 服务器的小白 - 只要会复制粘贴就能操作！

**服务器系统**: Windows Server 2016/2019/2022  
**域名**: yongkawu.cn  
**适用**: 阿里云/腾讯云 Windows 服务器

---

## 🎯 部署前准备

### 你需要准备的东西：

1. **Windows 服务器**
   - 系统：Windows Server 2016/2019/2022
   - 配置：建议 2 核 4G 内存以上
   - 已有域名：yongkawu.cn

2. **远程桌面连接**
   - Windows 自带"远程桌面连接"程序

3. **浏览器**
   - Chrome、Edge 都可以

---

## 📦 第一步：连接服务器（3 分钟）

### 使用远程桌面连接

1. **打开远程桌面**
   - 按 `Win + R` 键
   - 输入：`mstsc`
   - 按回车

2. **输入服务器信息**
   - **计算机**：你的服务器公网 IP
   - **用户名**：Administrator
   - **密码**：你的服务器密码
   - 勾选"记住我的凭据"

3. **点击"连接"**
   - 看到 Windows 桌面就成功了！✅

---

## 📥 第二步：安装 Node.js（5 分钟）

### 1. 下载 Node.js

1. 打开服务器上的浏览器

2. 访问：https://nodejs.org/

3. 点击 **绿色按钮** "Download Node.js (LTS)"

4. 下载安装包（约 30MB）

### 2. 安装 Node.js

1. 双击安装包

2. 一直点击 **"Next"**

3. 点击 **"Install"**

4. 安装完成后点击 **"Finish"**

### 3. 验证安装

1. 按 `Win + R`，输入：`cmd`

2. 输入以下命令：
   ```cmd
   node -v
   npm -v
   ```

3. 看到版本号就成功了！✅

---

## 📁 第三步：上传项目代码（10 分钟）

### 方法 1：本地复制粘贴（最简单）

1. **在你的电脑上打包代码**
   - 找到项目文件夹：`debt-query-system`
   - 右键 → 发送到 → 压缩文件夹

2. **通过远程桌面复制**
   - 在你的电脑上复制压缩包
   - 在远程桌面窗口中粘贴到服务器桌面

3. **解压文件**
   - 右键压缩包 → "全部解压缩"
   - 解压到 `C:\debt-query-system`

### 方法 2：使用 Git

1. 下载 Git：https://git-scm.com/download/win

2. 在服务器桌面右键 → "Git Bash Here"

3. 输入：
   ```bash
   git clone 你的项目仓库地址
   ```

---

## ⚙️ 第四步：一键自动部署（推荐，15 分钟）

### 使用自动部署脚本

1. **打开项目文件夹**
   - 进入：`C:\debt-query-system`

2. **双击运行** `deploy-windows.bat`

3. **等待自动完成**
   - 检测 Node.js
   - 安装后端依赖
   - 初始化数据库
   - 配置环境变量
   - 安装前端依赖
   - 构建前端

4. **看到"部署完成"提示**就成功了！✅

### 手动部署（如果脚本失败）

#### 1. 安装后端依赖

```cmd
cd C:\debt-query-system\backend
npm install
```

#### 2. 初始化数据库（重要！）

```cmd
npm run init-db
```

看到"数据库初始化完成"提示就成功了！✅

#### 3. 配置环境变量

编辑 `backend\.env` 文件：

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=这里换成随机字符串（至少 32 位）
FRONTEND_URL=http://你的服务器IP
```

**生成随机 JWT_SECRET**:
- 访问：https://www.random.org/passwords/
- 生成一个长字符串
- 或者用这个：`yongkawu-debt-system-secret-2026-` + 随机数字

#### 4. 安装前端依赖

```cmd
cd C:\debt-query-system\frontend
npm install
```

#### 5. 构建前端

```cmd
npm run build
```

看到"built in xxx ms"就成功了！✅

---

## 🌐 第五步：配置 Web 服务器（15 分钟）

### 方案 A：使用 Nginx（推荐）

#### 1. 下载 Nginx

1. 访问：http://nginx.org/en/download.html

2. 下载 **Windows** 版本（如 1.24.0）

3. 解压到：`C:\nginx`

#### 2. 配置 Nginx

编辑 `C:\nginx\conf\nginx.conf`：

找到 `http { server {` 部分，替换为：

```nginx
server {
    listen 80;
    server_name localhost yongkawu.cn www.yongkawu.cn;

    # 前端静态文件
    location / {
        root   C:/debt-query-system/frontend/dist;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### 3. 启动 Nginx

```cmd
cd C:\nginx
start nginx
```

验证：浏览器访问 http://localhost，看到 Nginx 欢迎页面就成功了！✅

### 方案 B：使用 IIS（备选）

#### 1. 安装 IIS

1. 控制面板 → 程序 → 启用或关闭 Windows 功能

2. 勾选 **Internet Information Services**

3. 点击确定，等待安装

#### 2. 安装 URL Rewrite 模块

1. 访问：https://www.iis.net/downloads/microsoft/url-rewrite

2. 下载并安装

#### 3. 配置网站

1. 打开 IIS 管理器

2. 右键"网站" → "添加网站"

3. 填写：
   - **网站名称**：债务查询系统
   - **物理路径**：`C:\debt-query-system\frontend\dist`
   - **端口**：80
   - **主机名**：yongkawu.cn（可选）

4. 点击确定

---

## 🚀 第六步：启动后端服务（5 分钟）

### 1. 安装 PM2

```cmd
npm install -g pm2
```

### 2. 启动后端

```cmd
cd C:\debt-query-system\backend
pm2 start app.js --name debt-backend
pm2 save
```

### 3. 设置开机自启

```cmd
pm2 startup
```

会显示一行命令，复制粘贴执行

### 4. 验证启动

```cmd
pm2 status
```

看到 `online` 状态就成功了！✅

---

## 🔒 第七步：配置防火墙（5 分钟）

### 1. 开放端口

1. 按 `Win + R`，输入：`wf.msc`

2. 点击左侧 **"入站规则"**

3. 点击右侧 **"新建规则..."**

4. 选择 **"端口"** → 下一步

5. 选择 **"TCP"**，特定本地端口输入：`80`

6. 选择 **"允许连接"** → 下一步

7. 全选 → 下一步

8. 名称输入：`HTTP 80` → 完成

9. 重复以上步骤，开放端口 `3000`

### 2. 云服务器安全组（重要！）

**阿里云/腾讯云必须在控制台开放端口：**

1. 登录云服务器控制台

2. 找到 **"安全组"** 或 **"防火墙"**

3. 添加入站规则：
   - **端口 80** - HTTP 访问
   - **端口 443** - HTTPS（如果配置 SSL）
   - **端口 3389** - 远程桌面（已开放）

4. 保存规则

---

## 🌐 第八步：绑定域名 yongkawu.cn（10 分钟）

### 1. 配置域名解析

#### 阿里云域名：

1. 登录阿里云控制台：https://dc.console.aliyun.com/

2. 点击左侧 **"域名"**

3. 找到 `yongkawu.cn`，点击 **"解析"**

4. 点击 **"添加记录"**

5. 填写：
   - **记录类型**：A
   - **主机记录**：@
   - **记录值**：你的服务器公网 IP
   - **TTL**：默认（10 分钟）

6. 点击确认

#### 腾讯云域名：

1. 登录腾讯云控制台：https://console.cloud.tencent.com/dns

2. 找到 `yongkawu.cn`，点击 **"解析"**

3. 点击 **"添加记录"**

4. 填写：
   - **类型**：A
   - **主机记录**：@
   - **记录值**：你的服务器公网 IP
   - **TTL**：默认

5. 点击确认

### 2. 等待生效

- **通常 5-30 分钟生效**
- 最长可能需要 24 小时

### 3. 验证解析

在你的电脑打开命令提示符：

```cmd
ping yongkawu.cn
```

如果显示你的服务器 IP，说明解析成功！✅

### 4. 修改 Nginx 配置（如果使用 Nginx）

编辑 `C:\nginx\conf\nginx.conf`：

```nginx
server_name localhost yongkawu.cn www.yongkawu.cn;
```

重启 Nginx：

```cmd
cd C:\nginx
nginx -s reload
```

---

## 🔐 第九步：配置 HTTPS（可选但推荐，20 分钟）

### 使用 Let's Encrypt 免费证书

#### 1. 下载 Certbot

1. 访问：https://github.com/certbot/certbot/releases

2. 下载最新版本的 `certbot.exe`

3. 放到 `C:\certbot\certbot.exe`

#### 2. 获取证书

```cmd
C:\certbot\certbot.exe certonly --standalone -d yongkawu.cn -d www.yongkawu.cn --email 你的邮箱
```

按提示操作：
- 同意服务条款
- 输入邮箱
- 确认证书

证书会保存到：`C:\ProgramData\certbot\archive\`

#### 3. 配置 Nginx HTTPS

编辑 `C:\nginx\conf\nginx.conf`：

```nginx
server {
    listen 443 ssl;
    server_name yongkawu.cn www.yongkawu.cn;

    ssl_certificate C:/ProgramData/certbot/archive/yongkawu.cn/fullchain.pem;
    ssl_certificate_key C:/ProgramData/certbot/archive/yongkawu.cn/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        root   C:/debt-query-system/frontend/dist;
        index  index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
}

# HTTP 自动跳转 HTTPS
server {
    listen 80;
    server_name yongkawu.cn www.yongkawu.cn;
    return 301 https://$server_name$request_uri;
}
```

#### 4. 重启 Nginx

```cmd
cd C:\nginx
nginx -s reload
```

#### 5. 验证 HTTPS

浏览器访问：https://yongkawu.cn

看到小锁图标就成功了！✅

#### 6. 设置证书自动续期

Let's Encrypt 证书有效期 90 天，需要自动续期：

1. 按 `Win + R`，输入：`taskschd.msc`

2. 点击右侧 **"创建基本任务"**

3. 名称：`Let's Encrypt 续期`

4. 触发器：选择 **"每周"**

5. 操作：选择 **"启动程序"**

6. 程序：`C:\certbot\certbot.exe`

7. 参数：`renew --quiet`

8. 完成

---

## 🎉 第十步：测试访问（2 分钟）

### 1. 本地测试

在服务器上打开浏览器：

1. 访问：http://localhost
   - 应该能看到系统首页

2. 访问：http://localhost:3000/api/health
   - 应该看到：`{"status":"ok",...}`

### 2. 远程测试

在你的电脑浏览器：

1. 访问：http://你的服务器IP
   - 应该能看到系统

2. 访问：http://yongkawu.cn（域名解析生效后）
   - 应该能看到系统

### 3. 测试功能

- ✅ 查询债务（不需要登录）
  - 身份证：110101 + 011234，姓名：张三

- ✅ 登录账号
  - 账号：13800138001，密码：123456

- ✅ 添加债务记录

- ✅ 查看统计

---

## 📊 常用命令速查

### 查看服务状态

```cmd
:: 查看后端服务
pm2 status

:: 查看后端日志
pm2 logs debt-backend

:: 查看 Nginx 状态
tasklist | findstr nginx
```

### 重启服务

```cmd
:: 重启后端
pm2 restart debt-backend

:: 重启 Nginx
cd C:\nginx
nginx -s reload
```

### 停止服务

```cmd
:: 停止后端
pm2 stop debt-backend

:: 停止 Nginx
cd C:\nginx
nginx -s stop
```

### 查看端口占用

```cmd
netstat -ano | findstr :80
netstat -ano | findstr :3000
```

---

## ⚠️ 常见问题

### 问题 1：访问显示"无法访问此网站"

**原因**：防火墙或 Nginx 没启动

**解决**：
```cmd
:: 检查 Nginx
tasklist | findstr nginx

:: 重启 Nginx
cd C:\nginx
nginx -s reload

:: 检查防火墙
wf.msc
```

### 问题 2：显示 502 Bad Gateway

**原因**：后端服务没启动

**解决**：
```cmd
pm2 status
pm2 restart debt-backend
```

### 问题 3：页面显示空白

**原因**：前端文件路径不对

**解决**：
1. 检查 `frontend/dist` 目录是否存在
2. 检查 Nginx 配置中的 `root` 路径

### 问题 4：API 请求失败

**原因**：Nginx 代理配置问题

**解决**：
1. 检查 `proxy_pass http://localhost:3000`
2. 查看后端是否启动：`pm2 status`

### 问题 5：域名无法访问

**原因**：DNS 解析未生效

**解决**：
```cmd
ping yongkawu.cn
```
如果不通，等待 DNS 生效（5-30 分钟）

### 问题 6：数据库初始化失败

**原因**：缺少依赖或权限问题

**解决**：
```cmd
cd C:\debt-query-system\backend
npm install
npm run init-db
```

---

## 📋 部署检查清单

- [ ] 已远程连接到 Windows 服务器
- [ ] Node.js 已安装（`node -v` 有输出版本号）
- [ ] 项目代码已上传到服务器
- [ ] 后端依赖已安装（`npm install`）
- [ ] 前端依赖已安装（`npm install`）
- [ ] **数据库已初始化**（`npm run init-db`）
- [ ] `.env` 配置文件已修改（JWT_SECRET 已更换）
- [ ] 前端已构建（`npm run build`）
- [ ] Nginx 已下载并配置
- [ ] Nginx 已启动
- [ ] 后端服务已启动（`pm2 start`）
- [ ] 防火墙已开放 80 端口
- [ ] **云服务器安全组已开放 80 端口**
- [ ] **域名解析已配置**（yongkawu.cn → 服务器 IP）
- [ ] 浏览器能访问系统
- [ ] 所有功能测试正常
- [ ] HTTPS 已配置（可选）

---

## 🎯 部署流程总结

### 快速版（使用自动脚本）：
1. ✅ 远程连接服务器
2. ✅ 安装 Node.js
3. ✅ 上传代码
4. ✅ 运行 `deploy-windows.bat`
5. ✅ 配置 Nginx
6. ✅ 启动 PM2
7. ✅ 配置防火墙和安全组
8. ✅ 绑定域名
9. ✅ 测试访问

### 预计时间：
- **新手**：60-90 分钟
- **熟练**：30-60 分钟

### 费用估算：
- **Windows 服务器**：约 200-500 元/年
- **域名**：yongkawu.cn（已有）
- **SSL 证书**：免费（Let's Encrypt）

---

## 🔐 安全建议

### 必须做的：

1. **更换 JWT_SECRET**
   - 使用至少 32 位随机字符串
   - 访问 https://www.random.org/passwords/ 生成

2. **开启 Windows 更新**
   - 保持系统最新

3. **安装杀毒软件**
   - Windows Defender 或第三方

4. **定期备份**
   - 备份数据库文件：`backend/database/debt_system.db`
   - 每周备份一次

### 建议做的：

1. **配置 HTTPS**
   - 使用 Let's Encrypt 免费证书
   - 自动续期

2. **限制远程桌面 IP**
   - 在安全组只允许特定 IP 连接 3389

3. **修改服务器密码**
   - 使用强密码
   - 定期更换

---

## 📞 需要帮助？

如果遇到任何问题：

1. 查看 Get 笔记中的完整教程
2. 截图错误信息
3. 联系技术人员

---

## 🎉 恭喜完成！

系统已经部署成功！现在可以：

- ✅ 通过 IP 访问：http://你的服务器IP
- ✅ 通过域名访问：http://yongkawu.cn（解析生效后）
- ✅ 注册账号、添加债务
- ✅ 查询统计信息

---

*编写时间：2026-03-16*  
*适用系统：Windows Server 2016/2019/2022*  
*部署服务器：yongkawu.cn*  
*版本：v2.0（已修复所有问题）*
