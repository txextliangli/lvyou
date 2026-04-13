# 徒步中国 AI 智能助手

> 为徒步爱好者打造的 AI 智能行程规划助手

## 🎯 项目简介

这是一个为徒步爱好者（徒步中国/徒步帮社区）设计的 AI 智能行程规划助手，提供：

- 🗺️ **个性化徒步路线规划** - 根据体能和时间推荐最佳路线
- 🎒 **户外装备智能推荐** - 专业装备建议，让行程更轻松
- 🛡️ **安全风险评估与应急预案** - 风险预警，保障用户安全
- 📅 **行程记录与用户管理** - 记录每一次徒步体验

## ✨ 核心功能

### 1. 多智能体 AI 对话系统
- **🏔️ 徒步行程规划师** - 定制个性化的徒步路线规划
- **💬 24小时智能客服** - 服务咨询支持
- **🎒 装备推荐顾问** - 根据需求推荐装备
- **⚠️ 徒步安全专家** - 安全指导与应急预案

### 2. 用户系统
- 用户注册与登录（JWT Token 认证）
- 个人资料管理
- 会员等级体系

### 3. 数据管理
- 🗺️ 徒步路线记录（含 GPX 数据）
- 🎒 装备库管理
- ⛰️ 山峰挑战跟踪
- 📊 身体指标记录
- 💬 对话历史存储

### 4. 地图服务
- 交互式徒步路线地图
- 用户位置查询
- 地理信息服务（省市区）

### 5. AI 配置面板
- 支持多个大模型供应商
- 自定义 API Key 配置
- 自定义 API 端点设置

## 🛠️ 技术栈

### 前端
- **框架**: React 18 + Next.js 14
- **语言**: TypeScript
- **地图**: Leaflet + React Leaflet
- **样式**: CSS3 + 响应式设计

### 后端
- **框架**: Next.js API Routes
- **数据库**: SQLite + Prisma ORM
- **认证**: JWT Token + bcryptjs
- **密码加密**: bcryptjs

### 集成服务
- **Vercel AI SDK** - AI 模型集成
- **OpenAI API** - GPT 模型
- 国内主流大模型支持：
  - 阿里云通义千问 (Qwen)
  - 智谱AI (ChatGLM)
  - 百川智能 (Baichuan)
  - 讯飞星火 (XF)
  - 深度求索 (DeepSeek)

## 📦 项目结构

```
lvyou/
├── app/
│   ├── api/                    # Next.js API 路由
│   │   ├── auth/              # 用户认证
│   │   ├── chat/              # AI 聊天接口
│   │   ├── conversations/     # 对话历史
│   │   ├── equipments/        # 装备管理
│   │   ├── trails/            # 路线管理
│   │   ├── challenges/        # 挑战管理
│   │   ├── metrics/           # 指标管理
│   │   └── user/              # 用户信息
│   ├── components/            # React 组件
│   │   ├── TrailMap.tsx       # 地图组件
│   │   └── AIConfigPanel.tsx  # AI 配置面板
│   ├── lib/                   # 工具库
│   │   ├── ai-config.ts       # AI 配置
│   │   ├── auth.ts            # 认证工具
│   │   ├── db.ts              # 数据库连接
│   │   └── trail-data.ts      # 路线数据
│   ├── login/                 # 登录页面
│   ├── system/                # 主系统页面
│   ├── setup/                 # 初始化页面
│   ├── layout.tsx             # 页面布局
│   └── page.tsx               # 首页
├── prisma/
│   └── schema.prisma          # 数据库 Schema
├── public/                    # 静态资源
├── scripts/                   # 构建脚本
├── package.json               # 项目依赖
├── tsconfig.json              # TypeScript 配置
├── next.config.js             # Next.js 配置
└── index.html                 # 主 HTML 文件
```

## 🚀 快速开始

### 前置条件
- Node.js 18+
- 数据库 (SQLite)
- Git

### 安装依赖
```bash
npm install
```

### 配置环境变量
创建 `.env.local` 文件并配置：
```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="your-secret-key"

# AI 模型配置（至少配置一个）
OPENAI_API_KEY="your-openai-key"
QWEN_API_KEY="your-qwen-key"
ZHIPU_API_KEY="your-zhipu-key"
BASICHUAN_API_KEY="your-baichuan-key"
XF_API_KEY="your-xf-key"
DEEPSEEK_API_KEY="your-deepseek-key"
CODINGPLAN_API_KEY="your-codingplan-key"
```

### 初始化数据库
```bash
npx prisma migrate deploy
```

### 开发模式运行
```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 生产构建
```bash
npm run build
npm start
```

## 📖 使用指南

### 用户流程
1. **首页** - 查看项目介绍
2. **登录/注册** - 创建账户
3. **系统主页** - 选择 AI 助手进行对话
4. **功能模块** - 管理路线、装备、挑战等

### AI 对话
- 选择合适的 AI 助手
- 输入问题或需求
- 获取专业建议
- 保存对话记录

### 数据管理
- 记录每次徒步路线
- 管理装备库存
- 追踪山峰挑战
- 记录身体指标

## 🔐 安全特性

- JWT Token 认证
- 密码加密存储 (bcryptjs)
- API 请求授权验证
- 环境变量敏感信息保护

## 📊 数据模型

### User (用户)
- 基本信息：邮箱、密码、昵称、头像
- 资料：等级、简介、电话
- 关联：对话、装备、路线、挑战、指标

### Conversation (对话)
- 对话ID、用户ID、AI 助手类型
- 多条消息记录

### TrailRecord (徒步记录)
- 路线名称、位置、距离、耗时、高度
- 难度等级、日期、笔记、GPX 数据、照片

### UserEquipment (装备)
- 装备名称、分类、品牌、价格
- 购买日期、状态、笔记

### Challenge (挑战)
- 山峰名称、位置、海拔、难度
- 状态、开始/结束日期、笔记

### BodyMetric (身体指标)
- 各类身体数据指标

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT

## 👨‍💻 作者

徒步中国 AI 智能助手项目团队

## 📧 联系方式

- GitHub: [GitHub Repo](https://github.com/txextliangli/lvyou)
- 徒步中国社区官网

---

**让我们一起探索中国的美丽山山水水！** 🏔️🌲
