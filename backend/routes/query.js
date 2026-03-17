const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../config/database');

const router = express.Router();

// 查询债务信息（游客功能）
// 验证规则：身份证前六位 + 后六位 + 姓名匹配
router.post('/debt', [
  body('id_front').isLength({ min: 6, max: 6 }).withMessage('请输入身份证前六位'),
  body('id_back').isLength({ min: 6, max: 6 }).withMessage('请输入身份证后六位'),
  body('real_name').notEmpty().withMessage('姓名不能为空')
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { id_front, id_back, real_name } = req.body;

    // 身份证号匹配查询（前 6 位 + 任意 6 位 + 后 6 位）
    // 注意：这里简化处理，实际需要更严谨的身份证验证
    const user = db.prepare(`
      SELECT user_id, real_name, id_card, is_verified
      FROM users
      WHERE substr(id_card, 1, 6) = ?
        AND substr(id_card, 13, 6) = ?
        AND real_name = ?
    `).get(id_front, id_back, real_name);

    if (!user) {
      return res.json({
        success: true,
        message: '未查询到匹配的债务信息',
        data: {
          found: false,
          bank_debts: [],
          loan_debts: [],
          total_amount: 0
        }
      });
    }

    // 查询银行债务
    const bankDebts = db.prepare(`
      SELECT debt_id, bank_name, principal_amount, interest_amount, overdue_date, application_location
      FROM bank_debts
      WHERE user_id = ?
      ORDER BY overdue_date ASC
    `).all(user.user_id);

    // 查询贷款公司债务
    const loanDebts = db.prepare(`
      SELECT debt_id, company_name, principal_amount, interest_amount, overdue_date, application_address
      FROM loan_company_debts
      WHERE user_id = ?
      ORDER BY overdue_date ASC
    `).all(user.user_id);

    // 计算总金额
    const totalBank = bankDebts.reduce((sum, d) => sum + Number(d.principal_amount) + Number(d.interest_amount), 0);
    const totalLoan = loanDebts.reduce((sum, d) => sum + Number(d.principal_amount) + Number(d.interest_amount), 0);
    const totalAmount = totalBank + totalLoan;

    // 脱敏处理身份证号
    const id_card_masked = user.id_card.replace(/(\d{6})\d{6}(\d{4})/, '$1******$2');

    res.json({
      success: true,
      data: {
        found: true,
        user_info: {
          real_name: user.real_name,
          id_card: id_card_masked,
          is_verified: user.is_verified
        },
        bank_debts: bankDebts,
        loan_debts: loanDebts,
        summary: {
          bank_count: bankDebts.length,
          loan_count: loanDebts.length,
          total_principal: totalBank + totalLoan - bankDebts.reduce((sum, d) => sum + Number(d.interest_amount), 0) - loanDebts.reduce((sum, d) => sum + Number(d.interest_amount), 0),
          total_interest: bankDebts.reduce((sum, d) => sum + Number(d.interest_amount), 0) + loanDebts.reduce((sum, d) => sum + Number(d.interest_amount), 0),
          total_amount: totalAmount
        }
      }
    });
  } catch (error) {
    console.error('查询债务错误:', error);
    res.status(500).json({ success: false, message: '查询失败' });
  }
});

// 验证身份证号格式
router.post('/validate-id', [
  body('id_card').isLength({ min: 18, max: 18 }).withMessage('请输入正确的身份证号')
], (req, res) => {
  const { id_card } = req.body;
  
  // 简单验证身份证号格式
  const idRegex = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/;
  
  if (!idRegex.test(id_card)) {
    return res.json({
      success: false,
      message: '身份证号格式不正确'
    });
  }

  res.json({
    success: true,
    data: {
      valid: true,
      id_front: id_card.substring(0, 6),
      id_back: id_card.substring(12, 18)
    }
  });
});

module.exports = router;
