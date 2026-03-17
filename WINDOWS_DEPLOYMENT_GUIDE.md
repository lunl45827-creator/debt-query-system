# 债务查询系统 - Windows 服务器部署教程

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
   - 或下载"微软远程桌面"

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
   - 如果提示证书警告，点"是"
   - 等待连接，看到 Windows 桌面就成功了！✅

---

## 📥 第二步：安装 Node.js（5 分钟）

### 1. 下载 Node.js

1. 打开服务器上的浏览器（Edge/Chrome）

2. 访问：https://nodejs.org/

3. 点击 **绿色按钮** "Download Node.js (LTS)"
   - 推荐版本：v20.x.x LTS

4. 下载安装包（约 30MB）

### 2. 安装 Node.js

1. 双击下载的安装包

2. 一直点击 **"Next"**

3. 勾选 **"Automatically install the necessary tools"**（如果需要）

4. 点击 **"Install"**

5. 安装完成后点击 **"Finish"**

### 3. 验证安装

1. 按 `Win + R`

2. 输入：`cmd`

3. 按回车，打开命令提示符

4. 输入以下命令：
   ```cmd
   node -v
   npm -v
   ```

5. 如果看到版本号（比如 v20.x.x 和 10.x.x），说明安装成功！✅

---

## 📁 第三步：上传项目代码（10 分钟）

### 方法 1：使用 Git（推荐）

1. **下载 Git**
   - 访问：https://git-scm.com/download/win
   - 下载并安装 Git

2. **克隆项目**
   - 在服务器桌面右键 → "Git Bash Here"
   - 输入：
     ```bash
     git clone 你的项目仓库地址
     ```

### 方法 2：本地上传（简单）

1. **在你的电脑上打包代码**
   - 找到项目文件夹：`debt-query-system`
   - 右键 → 发送到 → 压缩文件夹
   - 得到 `debt-query-system.zip`

2. **通过远程桌面复制粘贴**
   - 在你的电脑上复制 `debt-query-system.zip`
   - 在远程桌面窗口中粘贴
   - 粘贴到服务器的 `C:\Users\Administrator\Desktop\` 桌面

3. **解压文件**
   - 在服务器上右键压缩包
   - 选择"全部解压缩"
   - 解压到桌面

### 方法 3：使用网盘

1. 在你的电脑上把项目上传到百度网盘/蓝奏云

2. 在服务器上打开浏览器，下载项目

3. 解压到桌面

---

## ⚙️ 第四步：安装依赖（10 分钟）

### 1. 安装后端依赖

1. 打开 **命令提示符**（cmd）
   - 按 `Win + R`
   - 输入：`cmd`
   - 按回车

2. 进入后端目录：
   ```cmd
   cd C:\Users\Administrator\Desktop\debt-query-system\backend
   ```

3. 安装依赖：
   ```cmd
   npm install
   ```

4. 等待安装完成（约 3-5 分钟）
   - 会看到很多进度条
   - 最后显示 "found X packages" 就成功了

### 2. 安装前端依赖

1. 进入前端目录：
   ```cmd
   cd ..\frontend
   ```

2. 安装依赖：
   ```cmd
   npm install
   ```

3. 等待安装完成

---

## 🔐 第五步：配置生产环境（5 分钟）

### 1. 修改后端配置文件

1. 打开记事本

2. 点击"文件" → "打开"

3. 找到这个文件：
   ```
   C:\Users\Administrator\Desktop\debt-query-system\backend\.env
   ```
   注意：`.env` 文件可能隐藏了，选择"所有文件 (*.*)"

4. 修改以下内容：
   ```env
   PORT=3000
   NODE_ENV=production
   JWT_SECRET=yongkawu-debt-system-secret-2026-change-this
   FRONTEND_URL=http://你的服务器IP:5173
   ```

5. 按 `Ctrl + S` 保存

6. 按 `Ctrl + W` 关闭

### 2. 生成随机密钥（可选）

1. 打开 https://www.random.org/passwords/

2. 生成一个随机字符串

3. 复制到 `JWT_SECRET=` 后面

---

## 🏗️ 第六步：构建前端（10 分钟）

### 1. 构建生产版本

1. 在命令提示符中：
   ```cmd
   cd C:\Users\Administrator\Desktop\debt-query-system\frontend
   npm run build
   ```

2. 等待构建完成（约 3-5 分钟）
   - 会看到进度条
   - 最后显示 "built in xxx ms" 就成功了

3. 构建完成后，会在 `dist` 文件夹生成静态文件

### 2. 验证构建

1. 打开文件夹：
   ```
   C:\Users\Administrator\Desktop\debt-query-system\frontend\dist
   ```

2. 应该能看到：
   - `index.html`
   - `assets` 文件夹
   - 其他文件

---

## 🌐 第七步：安装 Nginx for Windows（10 分钟）

### 1. 下载 Nginx

1. 打开浏览器访问：http://nginx.org/en/download.html

2. 找到 **"Windows build"** 部分

3. 下载稳定版（比如 1.24.0）

4. 下载完成后，解压到：
   ```
   C:\nginx
   ```

### 2. 配置 Nginx

1. 打开配置文件：
   ```
   C:\nginx\conf\nginx.conf
   ```
   用记事本打开

2. 找到 `http {` 部分，在 `server {` 里面修改

3. 替换整个 `server` 块为：
   ```nginx
   server {
       listen       80;
       server_name  localhost;

       location / {
           root   C:/Users/Administrator/Desktop/debt-query-system/frontend/dist;
           index  index.html index.htm;
           try_files $uri $uri/ /index.html;
       }

       location /api {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. 按 `Ctrl + S` 保存

### 3. 启动 Nginx

1. 打开命令提示符

2. 输入：
   ```cmd
   cd C:\nginx
   start nginx
   ```

3. 验证启动：
   - 打开浏览器
   - 访问：http://localhost
   - 如果看到 Nginx 欢迎页面，说明启动成功！✅

---

## 🚀 第八步：启动后端服务（5 分钟）

### 安装 PM2 for Windows

1. 在命令提示符中：
   ```cmd
   npm install -g pm2
   ```

2. 设置开机自启：
   ```cmd
   pm2 startup
   pm2 save
   ```

### 启动后端服务

1. 进入后端目录：
   ```cmd
   cd C:\Users\Administrator\Desktop\debt-query-system\backend
   ```

2. 启动服务：
   ```cmd
   pm2 start app.js --name debt-backend
   ```

3. 查看状态：
   ```cmd
   pm2 status
   ```

4. 如果看到 `online` 状态，说明启动成功！✅

---

## 🔒 第九步：配置防火墙（5 分钟）

### 开放端口

1. 按 `Win + R`

2. 输入：`wf.msc`

3. 按回车，打开"高级安全 Windows Defender 防火墙"

4. 点击左侧 **"入站规则"**

5. 点击右侧 **"新建规则..."**

6. 选择 **"端口"** → 下一步

7. 选择 **"TCP"**，特定本地端口输入：`80`
   → 下一步

8. 选择 **"允许连接"** → 下一步

9. 全选（域、专用、公用）→ 下一步

10. 名称输入：`HTTP 80` → 完成

11. 重复以上步骤，开放端口 `3000` 和 `5173`

### 云服务器安全组（重要！）

**如果是阿里云/腾讯云，还需要在控制台开放端口：**

1. 登录阿里云/腾讯云控制台

2. 找到 **"安全组"** 或 **"防火墙"**

3. 添加规则：
   - **端口 80** - HTTP 访问
   - **端口 3000** - 后端 API
   - **端口 443** - HTTPS（如果配置 SSL）

4. 保存规则

---

## 🎉 第十步：测试访问（2 分钟）

### 1. 本地测试

在服务器上打开浏览器：

1. 访问：http://localhost
   - 应该能看到系统首页

2. 访问：http://localhost:3000/api/health
   - 应该看到：`{"status":"ok",...}`

### 2. 远程测试

在你的电脑浏览器输入：

```
http://你的服务器公网IP
```

如果能看到系统首页，说明部署成功！🎉

### 3. 绑定域名（可选）

如果你想用 `yongkawu.cn` 访问：

1. **在域名服务商添加解析**
   - 登录域名管理后台
   - 添加 A 记录
   - 主机记录：`@`
   - 记录值：你的服务器 IP
   - TTL：默认

2. **等待生效**（5-30 分钟）

3. **访问域名**
   ```
   http://yongkawu.cn
   ```

---

## 📊 常用操作速查

### 查看服务状态

```cmd
# 查看后端服务
pm2 status

# 查看后端日志
pm2 logs debt-backend

# 查看 PM2 帮助
pm2 --help
```

### 重启服务

```cmd
# 重启后端
pm2 restart debt-backend

# 重启 Nginx
cd C:\nginx
nginx -s reload
```

### 停止服务

```cmd
# 停止后端
pm2 stop debt-backend

# 停止 Nginx
cd C:\nginx
nginx -s stop
```

### 开机自启

```cmd
# PM2 已配置自启
# Nginx 需要手动配置
```

**配置 Nginx 开机自启：**

1. 按 `Win + R`

2. 输入：`shell:startup`

3. 按回车

4. 右键 → 新建 → 快捷方式

5. 输入：`C:\nginx\nginx.exe`

6. 名称：`Nginx`

7. 完成

---

## ⚠️ 常见问题

### 问题 1：访问显示"无法访问此网站"

**原因**：防火墙或 Nginx 没启动

**解决**：
```cmd
# 检查 Nginx 是否运行
tasklist | findstr nginx

# 重启 Nginx
cd C:\nginx
nginx -s reload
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
1. 检查 Nginx 配置的 `proxy_pass`
2. 查看后端是否启动：`pm2 status`

### 问题 5：端口被占用

**原因**：80 端口被其他程序占用

**解决**：
```cmd
# 查看占用 80 端口的程序
netstat -ano | findstr :80

# 停止占用程序，或改用其他端口
```

---

## 📋 部署检查清单

- [ ] 已远程连接到 Windows 服务器
- [ ] Node.js 已安装（node -v 有输出版本号）
- [ ] 项目代码已上传到服务器
- [ ] 后端依赖已安装（npm install）
- [ ] 前端依赖已安装（npm install）
- [ ] 后端配置文件已修改（.env）
- [ ] 前端已构建（npm run build）
- [ ] Nginx for Windows 已下载并配置
- [ ] Nginx 已启动
- [ ] 后端服务已启动（pm2）
- [ ] 防火墙已开放 80 端口
- [ ] 云服务器安全组已开放端口
- [ ] 浏览器能访问系统
- [ ] 所有功能测试正常
- [ ] 域名解析已配置（如果使用域名）

---

## 🎯 部署流程总结

### 步骤回顾：
1. ✅ 远程连接服务器
2. ✅ 安装 Node.js
3. ✅ 上传项目代码
4. ✅ 安装依赖（后端 + 前端）
5. ✅ 配置环境变量
6. ✅ 构建前端
7. ✅ 安装配置 Nginx
8. ✅ 用 PM2 启动后端
9. ✅ 配置防火墙
10. ✅ 测试访问

### 预计时间：
- **新手**：60-90 分钟
- **熟练**：30-60 分钟

### 费用估算：
- **Windows 服务器**：约 200-500 元/年
- **域名**：yongkawu.cn（已有）
- **SSL 证书**：免费（可选）

---

## 🔐 安全建议

### 必须做的：

1. **修改服务器密码**
   - 使用强密码
   - 定期更换

2. **开启 Windows 更新**
   - 保持系统最新

3. **安装杀毒软件**
   - Windows Defender 或第三方

4. **定期备份**
   - 备份数据库文件
   - 备份代码

### 建议做的：

1. **配置 HTTPS**
   - 使用 Let's Encrypt 免费证书
   - 或购买商业 SSL 证书

2. **限制远程桌面 IP**
   - 在安全组只允许特定 IP 连接

3. **关闭不必要的服务**
   - 减少攻击面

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
