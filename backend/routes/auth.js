const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { db } = require('../config/database');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// 手机号注册/登录
router.post('/register', [
  body('phone').isMobilePhone('zh-CN').withMessage('请输入有效的手机号'),
  body('password').isLength({ min: 6 }).withMessage('密码至少 6 位'),
  body('real_name').notEmpty().withMessage('姓名不能为空'),
  body('id_card').isLength({ min: 18, max: 18 }).withMessage('请输入正确的身份证号')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { phone, password, real_name, id_card } = req.body;

    // 检查用户是否已存在
    const existingUser = db.prepare('SELECT user_id FROM users WHERE phone_number = ?').get(phone);
    if (existingUser) {
      return res.status(409).json({ success: false, message: '该手机号已注册' });
    }

    // 密码加密
    const passwordHash = await bcrypt.hash(password, 10);

    // 插入用户
    const stmt = db.prepare(`
      INSERT INTO users (phone_number, password_hash, real_name, id_card)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(phone, passwordHash, real_name, id_card);

    // 生成 token
    const token = jwt.sign(
      { user_id: result.lastInsertRowid, phone, real_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: '注册成功',
      data: {
        user_id: result.lastInsertRowid,
        phone,
        real_name,
        token
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ success: false, message: '注册失败' });
  }
});

// 登录
router.post('/login', [
  body('phone').isMobilePhone('zh-CN').withMessage('请输入有效的手机号'),
  body('password').notEmpty().withMessage('密码不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { phone, password } = req.body;

    // 查找用户
    const user = db.prepare('SELECT * FROM users WHERE phone_number = ?').get(phone);
    if (!user) {
      return res.status(401).json({ success: false, message: '用户不存在' });
    }

    // 验证密码
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: '密码错误' });
    }

    // 生成 token
    const token = jwt.sign(
      { user_id: user.user_id, phone: user.phone_number, real_name: user.real_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user_id: user.user_id,
        phone: user.phone_number,
        real_name: user.real_name,
        is_verified: user.is_verified,
        token
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ success: false, message: '登录失败' });
  }
});

// 微信登录（预留接口）
router.post('/wechat', (req, res) => {
  const { code, encryptedData, iv } = req.body;
  // TODO: 实现微信登录逻辑
  res.json({
    success: false,
    message: '微信登录功能开发中'
  });
});

// 支付宝登录（预留接口）
router.post('/alipay', (req, res) => {
  const { auth_code } = req.body;
  // TODO: 实现支付宝登录逻辑
  res.json({
    success: false,
    message: '支付宝登录功能开发中'
  });
});

module.exports = router;
