#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_KEY = 'gk_live_e708f40087b7a4e5.1fe74c0df32822a34ba7f419e0db14f3dfc9623a2bef88ab';
const CLIENT_ID = 'cli_3802f9db08b811f197679c63c078bacc';
const BASE_URL = 'https://openapi.biji.com';

// 读取审查报告内容
const reportPath = path.join(__dirname, 'code_review_report.md');
const content = fs.readFileSync(reportPath, 'utf-8');

async function saveNote() {
  try {
    console.log('正在保存代码审查报告到 Get 笔记...');
    
    const response = await axios.post(
      `${BASE_URL}/open/api/v1/resource/note/save`,
      {
        title: '💾 债务查询系统 - 代码审查报告',
        content: content,
        tags: ['代码审查', '债务系统', '技术文档', '项目验收'],
        note_type: 'plain_text'
      },
      {
        headers: {
          'Authorization': API_KEY,
          'X-Client-ID': CLIENT_ID,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success) {
      console.log('✅ 笔记保存成功!');
      console.log('📝 标题：债务查询系统 - 代码审查报告');
      console.log('🆔 笔记 ID:', response.data.data.note_id);
      console.log('🏷️ 标签：代码审查，债务系统，技术文档，项目验收');
    } else {
      console.error('❌ 保存失败:', response.data.error);
    }
  } catch (error) {
    console.error('❌ 请求失败:', error.response?.data || error.message);
  }
}

saveNote();
