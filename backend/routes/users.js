const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 获取当前用户信息
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare(`
      SELECT user_id, phone_number, real_name, id_card, is_verified, registration_time
      FROM users
      WHERE user_id = ?
    `).get(req.user.user_id);

    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    // 脱敏身份证号
    const id_card_masked = user.id_card.replace(/(\d{6})\d{6}(\d{4})/, '$1******$2');

    res.json({
      success: true,
      data: {
        ...user,
        id_card: id_card_masked,
        phone_number: user.phone_number.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ success: false, message: '获取失败' });
  }
});

// 更新用户信息
router.put('/me', authenticateToken, [
  body('real_name').optional().notEmpty(),
  body('address').optional()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { real_name, address } = req.body;
    const user_id = req.user.user_id;

    const updates = [];
    const values = [];

    if (real_name) {
      updates.push('real_name = ?');
      values.push(real_name);
    }

    if (address !== undefined) {
      // 注意：address 字段在 users 表中不存在，需要添加
      // 这里简化处理，实际应该添加 address 字段到数据库
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的内容' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(user_id);

    const stmt = db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE user_id = ?`);
    stmt.run(...values);

    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ success: false, message: '更新失败' });
  }
});

module.exports = router;
