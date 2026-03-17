# 债务查询系统 - Linux 服务器部署教程

## 📋 适用人群

完全不懂技术的小白 - 只要会复制粘贴命令就能操作！

---

## 🎯 部署前准备

### 你需要准备的东西：

1. **一台 Linux 服务器**
   - 阿里云/腾讯云/华为云都可以
   - 系统：Ubuntu 20.04 或 CentOS 7+
   - 配置：1 核 2G 内存起步（推荐 2 核 4G）

2. **一个域名**（可选）
   - 用于 HTTPS 访问
   - 没有域名也可以用 IP 访问

3. **SSH 连接工具**
   - Windows：Xshell、PuTTY、或系统自带的 PowerShell
   - Mac：终端（Terminal）

---

## 📦 第一步：连接服务器（2 分钟）

### 方法 1：使用 Xshell（Windows 推荐）

1. 下载并安装 Xshell：https://www.netsarang.com/zh/xshell/

2. 打开 Xshell，点击 **"新建"**

3. 填写服务器信息：
   - **名称**：随便填（比如：我的服务器）
   - **主机**：你的服务器公网 IP
   - **端口**：22
   - **用户名**：root（或你的用户名）
   - **密码**：你的服务器密码

4. 点击 **"连接"**

5. 如果看到类似这样的提示，说明连接成功：
   ```
   [root@iZbp1... ~]#
   ```

### 方法 2：使用命令行（Mac/Linux）

打开终端，输入：
```bash
ssh root@你的服务器IP
```

输入密码后（密码不显示），看到命令提示符就成功了。

---

## 🔧 第二步：安装 Node.js（5 分钟）

### Ubuntu/Debian 系统

复制以下命令，一条一条执行：

```bash
# 1. 更新系统
sudo apt update

# 2. 安装 Node.js（自动安装最新版）
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 3. 验证安装
node -v
npm -v
```

如果看到版本号（比如 v20.x.x 和 10.x.x），说明安装成功！✅

### CentOS/RHEL 系统

```bash
# 1. 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo -E bash -
sudo yum install -y nodejs

# 2. 验证安装
node -v
npm -v
```

---

## 📁 第三步：上传项目代码（5 分钟）

### 方法 1：使用 Git（推荐）

如果你的代码在 GitHub/Gitee 上：

```bash
# 1. 进入服务器目录
cd /root

# 2. 克隆项目（替换成你的仓库地址）
git clone https://github.com/你的用户名/debt-query-system.git

# 3. 进入项目目录
cd debt-query-system
```

### 方法 2：使用 SCP 上传（本地上传）

在你的电脑终端执行（不是在服务器）：

```bash
# 上传整个项目文件夹
scp -r /root/.openclaw-second/workspace/debt-query-system root@你的服务器IP:/root/
```

### 方法 3：使用 FileZilla（图形界面）

1. 下载 FileZilla：https://filezilla-project.org/

2. 连接服务器：
   - **主机**：服务器 IP
   - **用户名**：root
   - **密码**：你的密码
   - **端口**：22

3. 左边是本地文件，右边是服务器文件

4. 把本地的 `debt-query-system` 文件夹拖到右边的 `/root/` 目录

---

## ⚙️ 第四步：安装依赖（5 分钟）

在服务器上执行：

```bash
# 1. 进入后端目录
cd /root/debt-query-system/backend

# 2. 安装后端依赖
npm install

# 3. 进入前端目录
cd ../frontend

# 4. 安装前端依赖
npm install
```

安装过程中会看到很多进度条，等待完成即可。

---

## 🔐 第五步：配置生产环境（3 分钟）

### 1. 修改后端配置

```bash
# 进入后端目录
cd /root/debt-query-system/backend

# 编辑配置文件
nano .env
```

修改以下内容：

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=这里换成随机字符串（可以用这个：$(openssl rand -hex 32)）
FRONTEND_URL=http://你的服务器IP:5173
```

按 `Ctrl+O` 保存，按 `Enter` 确认，按 `Ctrl+X` 退出。

### 2. 生成随机密钥（可选）

在命令行执行：
```bash
openssl rand -hex 32
```

会输出一串随机字符，复制到 `.env` 文件的 `JWT_SECRET=` 后面。

---

## 🏗️ 第六步：构建前端（5 分钟）

```bash
# 1. 进入前端目录
cd /root/debt-query-system/frontend

# 2. 构建生产版本
npm run build

# 3. 等待构建完成
# 看到 "built in xxx ms" 就成功了
```

构建完成后，会在 `frontend/dist` 目录生成静态文件。

---

## 🌐 第七步：安装 Nginx（5 分钟）

Nginx 是用来提供 Web 访问的服务器软件。

### Ubuntu/Debian

```bash
# 安装 Nginx
sudo apt install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx

# 检查状态
sudo systemctl status nginx
```

### CentOS/RHEL

```bash
# 安装 Nginx
sudo yum install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx

# 检查状态
sudo systemctl status nginx
```

如果看到 `active (running)`，说明 Nginx 启动成功！✅

---

## 🔗 第八步：配置 Nginx（5 分钟）

### 1. 创建 Nginx 配置文件

```bash
# 编辑配置文件
sudo nano /etc/nginx/sites-available/debt-query
```

### 2. 复制以下内容

```nginx
server {
    listen 80;
    server_name 你的服务器 IP 或域名;

    # 前端静态文件
    location / {
        root /root/debt-query-system/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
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

### 3. 保存并退出

按 `Ctrl+O` 保存，按 `Enter` 确认，按 `Ctrl+X` 退出。

### 4. 启用配置

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/debt-query /etc/nginx/sites-enabled/

# 删除默认配置
sudo rm -f /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

如果看到 `syntax is ok` 和 `test is successful`，说明配置正确！✅

---

## 🚀 第九步：启动后端服务（3 分钟）

### 安装 PM2（进程管理工具）

```bash
# 全局安装 PM2
sudo npm install -g pm2

# 设置开机自启
pm2 startup
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u root --hp /root
```

### 启动后端服务

```bash
# 进入后端目录
cd /root/debt-query-system/backend

# 启动服务
pm2 start app.js --name debt-backend

# 保存 PM2 配置
pm2 save

# 查看状态
pm2 status
```

如果看到 `online` 状态，说明启动成功！✅

---

## 🔒 第十步：配置防火墙（2 分钟）

### Ubuntu/Debian（UFW）

```bash
# 允许 HTTP
sudo ufw allow 80

# 允许 HTTPS（如果配置了 SSL）
sudo ufw allow 443

# 允许 SSH
sudo ufw allow 22

# 启用防火墙
sudo ufw enable

# 查看状态
sudo ufw status
```

### CentOS/RHEL（Firewalld）

```bash
# 允许 HTTP
sudo firewall-cmd --permanent --add-service=http

# 允许 HTTPS
sudo firewall-cmd --permanent --add-service=https

# 允许 SSH
sudo firewall-cmd --permanent --add-service=ssh

# 重新加载
sudo firewall-cmd --reload

# 查看状态
sudo firewall-cmd --list-all
```

---

## 🎉 第十一步：测试访问（1 分钟）

### 1. 打开浏览器

在你的电脑浏览器输入：
```
http://你的服务器IP
```

### 2. 应该能看到系统首页

如果能看到债务查询系统的首页，说明部署成功！🎉

### 3. 测试功能

- 查询债务（不需要登录）
- 登录账号
- 添加债务记录
- 查看统计

---

## 🔐 第十二步：配置 HTTPS（可选，推荐）

HTTPS 可以让访问更安全。

### 使用 Let's Encrypt 免费证书

```bash
# 1. 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx  # Ubuntu
sudo yum install -y certbot python3-certbot-nginx  # CentOS

# 2. 获取证书（替换成你的域名）
sudo certbot --nginx -d 你的域名

# 3. 自动续期测试
sudo certbot renew --dry-run
```

按照提示输入邮箱、同意协议，证书就配置好了！

---

## 📊 常用命令速查

### 查看服务状态

```bash
# 查看后端服务
pm2 status

# 查看后端日志
pm2 logs debt-backend

# 查看 Nginx 状态
sudo systemctl status nginx
```

### 重启服务

```bash
# 重启后端
pm2 restart debt-backend

# 重启 Nginx
sudo systemctl restart nginx
```

### 查看日志

```bash
# 后端日志
pm2 logs debt-backend

# Nginx 访问日志
sudo tail -f /var/log/nginx/access.log

# Nginx 错误日志
sudo tail -f /var/log/nginx/error.log
```

### 停止服务

```bash
# 停止后端
pm2 stop debt-backend

# 停止 Nginx
sudo systemctl stop nginx
```

---

## ⚠️ 常见问题

### 问题 1：访问显示"无法访问此网站"

**原因**：防火墙或 Nginx 没启动

**解决**：
```bash
# 检查 Nginx 状态
sudo systemctl status nginx

# 检查防火墙
sudo ufw status  # Ubuntu
sudo firewall-cmd --list-all  # CentOS
```

### 问题 2：显示 502 Bad Gateway

**原因**：后端服务没启动

**解决**：
```bash
# 查看后端状态
pm2 status

# 重启后端
pm2 restart debt-backend
```

### 问题 3：页面显示空白

**原因**：前端文件路径不对

**解决**：
1. 检查 `frontend/dist` 目录是否存在
2. 检查 Nginx 配置中的 `root` 路径是否正确

### 问题 4：API 请求失败

**原因**：Nginx 代理配置问题

**解决**：
1. 检查 Nginx 配置中的 `proxy_pass` 是否正确
2. 查看 Nginx 错误日志：`sudo tail -f /var/log/nginx/error.log`

---

## 📋 部署检查清单

- [ ] 服务器已购买
- [ ] 已 SSH 连接到服务器
- [ ] Node.js 已安装（node -v 有输出版本号）
- [ ] 项目代码已上传到服务器
- [ ] 后端依赖已安装（npm install）
- [ ] 前端依赖已安装（npm install）
- [ ] 后端配置文件已修改（.env）
- [ ] 前端已构建（npm run build）
- [ ] Nginx 已安装并启动
- [ ] Nginx 配置已完成
- [ ] 后端服务已启动（pm2）
- [ ] 防火墙已配置
- [ ] 浏览器能访问系统
- [ ] 所有功能测试正常

---

## 🎯 总结

### 部署流程：
1. 连接服务器 ✅
2. 安装 Node.js ✅
3. 上传代码 ✅
4. 安装依赖 ✅
5. 配置环境 ✅
6. 构建前端 ✅
7. 安装 Nginx ✅
8. 配置 Nginx ✅
9. 启动后端 ✅
10. 配置防火墙 ✅
11. 测试访问 ✅
12. 配置 HTTPS（可选）✅

### 预计时间：
- **新手**：30-60 分钟
- **熟练**：15-30 分钟

### 费用估算：
- **服务器**：约 100-300 元/年（入门配置）
- **域名**：约 50-100 元/年（可选）
- **SSL 证书**：免费（Let's Encrypt）

---

## 📞 需要帮助？

如果遇到任何问题：

1. 查看 Get 笔记中的详细文档
2. 截图错误信息
3. 联系技术人员

---

*编写时间：2026-03-16*  
*适用系统：Ubuntu 20.04+ / CentOS 7+*
