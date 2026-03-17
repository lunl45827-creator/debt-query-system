@echo off
chcp 65001 >nul
title 债务查询系统 - Windows 自动部署脚本

echo ========================================
echo   债务查询系统 - Windows 自动部署工具
echo ========================================
echo.

:: 获取当前脚本所在目录
set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%

echo 📁 项目目录：%PROJECT_DIR%
echo.

:: 检测 Node.js
echo [1/6] 检测 Node.js 环境...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未检测到 Node.js！
    echo.
    echo 请先安装 Node.js:
    echo 1. 访问 https://nodejs.org/
    echo 2. 下载 LTS 版本并安装
    echo 3. 重新运行此脚本
    pause
    exit /b 1
)
echo ✅ Node.js 已安装
node -v
echo.

:: 安装后端依赖
echo [2/6] 安装后端依赖...
cd /d "%PROJECT_DIR%backend"
if not exist "package.json" (
    echo ❌ 后端目录不存在 package.json！
    pause
    exit /b 1
)
call npm install
if %errorlevel% neq 0 (
    echo ❌ 后端依赖安装失败！
    pause
    exit /b 1
)
echo ✅ 后端依赖安装完成
echo.

:: 初始化数据库
echo [3/6] 初始化数据库...
if exist "scripts\init-db.js" (
    call npm run init-db
    if %errorlevel% neq 0 (
        echo ⚠️ 数据库初始化失败，请检查错误信息
        pause
    ) else (
        echo ✅ 数据库初始化完成
    )
) else (
    echo ⚠️ 未找到数据库初始化脚本，跳过
)
echo.

:: 配置生产环境
echo [4/6] 配置生产环境...
if not exist ".env" (
    echo 📝 创建 .env 配置文件...
    (
        echo PORT=3000
        echo NODE_ENV=production
        echo JWT_SECRET=%RANDOM%%RANDOM%%RANDOM%%RANDOM%
        echo FRONTEND_URL=http://localhost:5173
    ) > .env
    echo ✅ 已创建 .env 文件
    echo ⚠️ 请手动修改 .env 文件中的 JWT_SECRET 为更安全的随机字符串
) else (
    echo ✅ .env 文件已存在
)
echo.

:: 安装前端依赖
echo [5/6] 安装前端依赖...
cd /d "%PROJECT_DIR%frontend"
if not exist "package.json" (
    echo ❌ 前端目录不存在 package.json！
    pause
    exit /b 1
)
call npm install
if %errorlevel% neq 0 (
    echo ❌ 前端依赖安装失败！
    pause
    exit /b 1
)
echo ✅ 前端依赖安装完成
echo.

:: 构建前端
echo [6/6] 构建前端生产版本...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ 前端构建失败！
    pause
    exit /b 1
)
echo ✅ 前端构建完成
echo 📁 构建文件位置：%PROJECT_DIR%frontend\dist
echo.

:: 完成
echo ========================================
echo   ✅ 部署完成！
echo ========================================
echo.
echo 下一步操作：
echo 1. 检查 .env 配置文件
echo 2. 安装 PM2: npm install -g pm2
echo 3. 启动后端：cd backend ^&^& pm2 start app.js --name debt-backend
echo 4. 配置 Nginx 或 IIS 反向代理
echo 5. 开放防火墙端口 80
echo.
echo 详细教程请查看：DEPLOYMENT_GUIDE_WINDOWS.md
echo.
pause
