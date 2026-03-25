# AI Agent Resume

基于 AI 的智能简历构建器，通过对话式交互帮助用户创建专业、精美的简历。



[在线网址](http://aicoolgo.top/)



![演示图](Demonstration.gif)

## 功能特点

- **AI 对话式构建**: 与 AI 助手对话，自然地完善简历内容
- **智能简历解析**: 上传现有简历，AI 自动提取关键信息
- **实时预览**: 编辑内容时即时查看 PDF 效果
- **多模板支持**: 提供多种专业简历模板
- **主题定制**: 自定义简历配色和字体
- **一键导出**: 生成 PDF 文件

## 技术栈

**前端**
- Next.js 13 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- Redux Toolkit
- @react-pdf/renderer (PDF 生成)

**后端**
- FastAPI
- LangChain (MiniMax 模型)
- SMTP 邮件服务

## 项目结构

```
├── api/                      # FastAPI 后端
│   ├── main.py              # API 入口
│   ├── knowledge/           # AI 提示词知识库
│   ├── utils/               # 工具函数 (邮件等)
│   └── .env                # 环境配置
├── src/app/                 # Next.js 前端
│   ├── components/         # React 组件
│   │   ├── ChatForm/       # AI 对话组件
│   │   ├── Resume/         # 简历预览组件
│   │   └── ResumeForm/     # 简历表单组件
│   ├── lib/                # 工具函数和 Redux
│   ├── resume-builder/     # 简历构建页面
│   └── home/               # 首页
├── public/                  # 静态资源
│   ├── assets/             # 图片资源
│   ├── fonts/              # 字体文件
│   └── resume-example/     # 示例简历
└── package.json
```

## 快速开始

### 环境要求

- Node.js 16+
- Python 3.8+
- MiniMax API Key

### 安装

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd api
pip install -r requirements.txt
```

### 配置

在 `api/.env` 文件中配置：

```env
MINIMAX_API_KEY=your_api_key_here
MINIMAX_API_URL=https://api.xxx.com/v1
EMAIL_SENDER=your_email@example.com
EMAIL_AUTH_CODE=your_auth_code
```

### 运行

**方式一：使用脚本**

```bash
# Windows
run.bat

# Linux/Mac
chmod +x run.sh
./run.sh
```

**方式二：手动启动**

```bash
# 启动后端 API (端口 8000)
cd api
python main.py

# 启动前端 (端口 3000)
npm run dev
```

访问 http://localhost:3000 查看应用。

## 使用说明

1. **创建简历**: 填写基本信息或让 AI 帮你完善
2. **对话优化**: 通过与 AI 助手交流丰富简历内容
3. **选择模板**: 根据需要选择不同的简历模板
4. **实时预览**: 边编辑边预览 PDF 效果
5. **导出分享**: 完成编辑后导出为 PDF 文件

## License

MIT
