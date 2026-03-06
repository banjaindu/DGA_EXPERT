const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// 允许跨域
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// 智谱 API 配置（核心）
const ZHIPU_API_KEY = '8a078f6e6aa6431ea1e07e1cd1fc788b.zCoZGfRUXYPBDktt'; // 替换成你的 Key
const ZHIPU_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

// 封装调用 GLM-4-Flash 的函数
async function callGLM4Flash(question) {
  try {
    const response = await axios.post(
      ZHIPU_API_URL,
      {
        model: 'glm-4-flash', // 免费模型
        messages: [{ role: 'user', content: question }],
        temperature: 0.7,
        max_tokens: 1024
      },
      {
        headers: {
          'Authorization': `Bearer ${ZHIPU_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 超时时间 30 秒
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('调用失败：', error.response?.data || error.message);
    return '抱歉，暂时无法回答你的问题，请检查 API Key 是否正确。';
  }
}

// 网页调用的接口
app.post('/api/chat', async (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.json({ error: '请输入问题' });
  }
  const answer = await callGLM4Flash(question);
  res.json({ answer });
});

// 启动服务器
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`服务器启动成功：http://localhost:${PORT}`);
  console.log('可以打开 index.html 测试提问了！');
});