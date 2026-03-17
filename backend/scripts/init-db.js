const { db, initDatabase } = require('../config/database');

console.log('开始初始化数据库...');

try {
  initDatabase();
  console.log('✅ 数据库初始化完成！');
  console.log('📁 数据库文件位置：database/debt_system.db');
  
  // 插入测试数据（可选）
  const insertTest = process.argv.includes('--test');
  
  if (insertTest) {
    console.log('\n插入测试数据...');
    
    // 插入测试用户
    const bcrypt = require('bcryptjs');
    const passwordHash = bcrypt.hashSync('123456', 10);
    
    db.exec(`
      INSERT INTO users (phone_number, password_hash, real_name, id_card)
      VALUES 
        ('13800138001', '${passwordHash}', '张三', '110101199001011234'),
        ('13800138002', '${passwordHash}', '李四', '310101199502022345')
    `);
    
    // 插入测试债务数据
    db.exec(`
      INSERT INTO bank_debts (user_id, bank_name, principal_amount, interest_amount, overdue_date, application_location)
      VALUES 
        (1, '工商银行', 50000, 5000, '2026-01-15', '北京市朝阳区'),
        (1, '招商银行', 30000, 3000, '2026-02-20', '上海市浦东新区'),
        (2, '建设银行', 80000, 8000, '2026-03-10', '广东省深圳市')
    `);
    
    db.exec(`
      INSERT INTO loan_company_debts (user_id, company_name, principal_amount, interest_amount, overdue_date, application_address)
      VALUES 
        (1, '借呗', 20000, 2000, '2026-01-20', '杭州市'),
        (2, '微粒贷', 40000, 4000, '2026-02-15', '成都市')
    `);
    
    console.log('✅ 测试数据插入完成！');
    console.log('\n测试账号：');
    console.log('  账号 1: 13800138001 / 密码：123456');
    console.log('  账号 2: 13800138002 / 密码：123456');
    console.log('\n查询测试：');
    console.log('  张三：身份证前 6 位 110101，后 6 位 011234');
    console.log('  李四：身份证前 6 位 310101，后 6 位 022345');
  }
  
  process.exit(0);
} catch (error) {
  console.error('❌ 数据库初始化失败:', error);
  process.exit(1);
}
