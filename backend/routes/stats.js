const express = require('express');
const { db } = require('../config/database');

const router = express.Router();

// 获取统计数据
router.get('/overview', (req, res) => {
  try {
    // 总用户数
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

    // 银行债务统计
    const bankStats = db.prepare(`
      SELECT 
        COUNT(*) as count,
        SUM(principal_amount) as total_principal,
        SUM(interest_amount) as total_interest
      FROM bank_debts
    `).get();

    // 贷款公司债务统计
    const loanStats = db.prepare(`
      SELECT 
        COUNT(*) as count,
        SUM(principal_amount) as total_principal,
        SUM(interest_amount) as total_interest
      FROM loan_company_debts
    `).get();

    const totalDebt = (bankStats.total_principal || 0) + (bankStats.total_interest || 0) + 
                      (loanStats.total_principal || 0) + (loanStats.total_interest || 0);
    const totalPrincipal = (bankStats.total_principal || 0) + (loanStats.total_principal || 0);
    const totalInterest = (bankStats.total_interest || 0) + (loanStats.total_interest || 0);

    res.json({
      success: true,
      data: {
        total_users: totalUsers,
        total_debts: (bankStats.count || 0) + (loanStats.count || 0),
        total_amount: totalDebt,
        total_principal: totalPrincipal,
        total_interest: totalInterest,
        bank_debts: {
          count: bankStats.count || 0,
          amount: (bankStats.total_principal || 0) + (bankStats.total_interest || 0)
        },
        loan_debts: {
          count: loanStats.count || 0,
          amount: (loanStats.total_principal || 0) + (loanStats.total_interest || 0)
        }
      }
    });
  } catch (error) {
    console.error('获取统计数据错误:', error);
    res.status(500).json({ success: false, message: '获取统计失败' });
  }
});

// 逾期时间分布（用于柱状图）
router.get('/overdue-distribution', (req, res) => {
  try {
    // 按月份统计逾期分布
    const distribution = db.prepare(`
      SELECT 
        strftime('%Y-%m', overdue_date) as month,
        COUNT(*) as count,
        SUM(principal_amount + interest_amount) as amount
      FROM (
        SELECT overdue_date, principal_amount, interest_amount FROM bank_debts
        UNION ALL
        SELECT overdue_date, principal_amount, interest_amount FROM loan_company_debts
      )
      GROUP BY month
      ORDER BY month DESC
      LIMIT 12
    `).all();

    res.json({
      success: true,
      data: distribution
    });
  } catch (error) {
    console.error('获取逾期分布错误:', error);
    res.status(500).json({ success: false, message: '获取分布失败' });
  }
});

// 银行/平台排名
router.get('/rankings', (req, res) => {
  try {
    // 银行排名
    const bankRanking = db.prepare(`
      SELECT 
        bank_name as name,
        COUNT(*) as count,
        SUM(principal_amount + interest_amount) as total_amount
      FROM bank_debts
      GROUP BY bank_name
      ORDER BY count DESC
      LIMIT 10
    `).all();

    // 贷款公司排名
    const loanRanking = db.prepare(`
      SELECT 
        company_name as name,
        COUNT(*) as count,
        SUM(principal_amount + interest_amount) as total_amount
      FROM loan_company_debts
      GROUP BY company_name
      ORDER BY count DESC
      LIMIT 10
    `).all();

    res.json({
      success: true,
      data: {
        banks: bankRanking,
        loan_companies: loanRanking
      }
    });
  } catch (error) {
    console.error('获取排名错误:', error);
    res.status(500).json({ success: false, message: '获取排名失败' });
  }
});

module.exports = router;
