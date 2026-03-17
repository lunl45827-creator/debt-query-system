const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 常见银行列表
const BANKS = [
  '工商银行', '农业银行', '中国银行', '建设银行', '交通银行',
  '招商银行', '中信银行', '光大银行', '华夏银行', '民生银行',
  '广发银行', '平安银行', '浦发银行', '兴业银行', '邮储银行',
  '北京银行', '上海银行', '宁波银行', '南京银行', '江苏银行',
  '其他'
];

// 常见贷款公司列表
const LOAN_COMPANIES = [
  '借呗', '微粒贷', '京东金条', '360 借条', '度小满',
  '美团借钱', '滴滴金融', '苏宁金融', '马上消费金融', '招联金融',
  '中银消费金融', '兴业消费金融', '拍拍贷', '陆金所', '宜人贷',
  '其他'
];

// 添加银行债务
router.post('/bank', authenticateToken, [
  body('bank_name').notEmpty().withMessage('银行名称不能为空'),
  body('principal_amount').isFloat({ min: 0 }).withMessage('本金金额必须大于 0'),
  body('overdue_date').isDate().withMessage('逾期日期格式不正确'),
  body('interest_amount').optional().isFloat({ min: 0 }),
  body('application_location').optional()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { bank_name, principal_amount, interest_amount, overdue_date, application_location } = req.body;
    const user_id = req.user.user_id;

    const stmt = db.prepare(`
      INSERT INTO bank_debts (user_id, bank_name, principal_amount, interest_amount, overdue_date, application_location)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(user_id, bank_name, principal_amount, interest_amount || 0, overdue_date, application_location || '');

    res.json({
      success: true,
      message: '银行债务登记成功',
      data: { debt_id: result.lastInsertRowid }
    });
  } catch (error) {
    console.error('添加银行债务错误:', error);
    res.status(500).json({ success: false, message: '登记失败' });
  }
});

// 添加贷款公司债务
router.post('/loan', authenticateToken, [
  body('company_name').notEmpty().withMessage('公司名称不能为空'),
  body('principal_amount').isFloat({ min: 0 }).withMessage('本金金额必须大于 0'),
  body('overdue_date').isDate().withMessage('逾期日期格式不正确'),
  body('interest_amount').optional().isFloat({ min: 0 }),
  body('application_address').optional()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { company_name, principal_amount, interest_amount, overdue_date, application_address } = req.body;
    const user_id = req.user.user_id;

    const stmt = db.prepare(`
      INSERT INTO loan_company_debts (user_id, company_name, principal_amount, interest_amount, overdue_date, application_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(user_id, company_name, principal_amount, interest_amount || 0, overdue_date, application_address || '');

    res.json({
      success: true,
      message: '贷款公司债务登记成功',
      data: { debt_id: result.lastInsertRowid }
    });
  } catch (error) {
    console.error('添加贷款债务错误:', error);
    res.status(500).json({ success: false, message: '登记失败' });
  }
});

// 获取我的债务列表
router.get('/my', authenticateToken, (req, res) => {
  try {
    const user_id = req.user.user_id;

    const bankDebts = db.prepare(`
      SELECT debt_id, bank_name, principal_amount, interest_amount, overdue_date, 
             application_location, created_time
      FROM bank_debts WHERE user_id = ? ORDER BY created_time DESC
    `).all(user_id);

    const loanDebts = db.prepare(`
      SELECT debt_id, company_name, principal_amount, interest_amount, overdue_date,
             application_address, created_time
      FROM loan_company_debts WHERE user_id = ? ORDER BY created_time DESC
    `).all(user_id);

    res.json({
      success: true,
      data: {
        bank_debts: bankDebts,
        loan_debts: loanDebts,
        banks: BANKS,
        loan_companies: LOAN_COMPANIES
      }
    });
  } catch (error) {
    console.error('获取债务列表错误:', error);
    res.status(500).json({ success: false, message: '获取失败' });
  }
});

// 删除债务
router.delete('/:type/:id', authenticateToken, (req, res) => {
  try {
    const { type, id } = req.params;
    const user_id = req.user.user_id;

    if (type === 'bank') {
      const stmt = db.prepare('DELETE FROM bank_debts WHERE debt_id = ? AND user_id = ?');
      const result = stmt.run(id, user_id);
      if (result.changes === 0) {
        return res.status(404).json({ success: false, message: '债务不存在' });
      }
    } else if (type === 'loan') {
      const stmt = db.prepare('DELETE FROM loan_company_debts WHERE debt_id = ? AND user_id = ?');
      const result = stmt.run(id, user_id);
      if (result.changes === 0) {
        return res.status(404).json({ success: false, message: '债务不存在' });
      }
    } else {
      return res.status(400).json({ success: false, message: '无效的债务类型' });
    }

    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除债务错误:', error);
    res.status(500).json({ success: false, message: '删除失败' });
  }
});

module.exports = router;
