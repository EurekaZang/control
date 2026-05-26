# Underactuated Interactive Learning Website — Design Spec

> **Date**: 2026-05-26
> **Status**: Draft
> **Scope**: Content website + Chinese translation (no online Python environment)

## Overview

将 Underactuated Robotics 教材转换为中英双语交互式学习网站。以现有 HTML 版本为主要内容源，使用 React 前端 + Node.js 后端，部署在 VPS/云服务器上。

### Key Decisions

| 决策 | 选择 |
|------|------|
| 范围 | 内容网站 + 翻译（不含在线 Python 环境） |
| 部署 | VPS/云服务器 |
| 技术栈 | React 前端 + Node.js 后端 |
| 内容源 | HTML 版本为主，Notebook 作为可下载资源 |
| 双语方案 | 独立页面（`/en/` 和 `/ch/`） |
| 翻译策略 | LLM 批量翻译，后期人工校对 |
| 功能范围 | 纯内容展示 + 章节导航 + 全文搜索，无用户系统 |
| 搜索 | FlexSearch 客户端搜索 |
| 页面布局 | 经典三栏（左侧目录 + 中间内容 + 右侧搜索/参考文献） |

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Build Pipeline                           │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌───────────────┐          │
│  │ book/    │───▶│ HTML Parser  │───▶│ JSON Content  │          │
│  │ *.html   │    │ (Node.js)    │    │ (structured)  │          │
│  └──────────┘    └──────────────┘    └───────┬───────┘          │
│                                              │                  │
│  ┌──────────┐    ┌──────────────┐    ┌───────▼───────┐          │
│  │ figures/ │───▶│ LLM          │───▶│ JSON Content  │          │
│  │ *.svg    │    │ Translator   │    │ (zh-CN)       │          │
│  └──────────┘    └──────────────┘    └───────┬───────┘          │
│                                              │                  │
│                      ┌──────────────┐    ┌───▼───────────┐      │
│                      │ FlexSearch   │◀───│ Search Index  │      │
│                      │ Index Builder│    │ Builder       │      │
│                      └──────┬───────┘    └───────────────┘      │
│                             │                                   │
└─────────────────────────────┼───────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      data/ (Build Output)                       │
│                                                                 │
│  /en/  ── English content JSON + pages                         │
│  /ch/  ── Chinese content JSON + pages                         │
│  /search-index-*.json  ── FlexSearch index                     │
│  /assets/ ── figures, images, static files                     │
│  /notebooks/ ── downloadable .ipynb files                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Node.js Server                             │
│                                                                 │
│  ┌─────────────────────┐  ┌─────────────────┐                   │
│  │ Static File Serving │  │ React SPA       │                   │
│  │ (Express)           │  │ Fallback        │                   │
│  └─────────────────────┘  └─────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      React Frontend                             │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐         │
│  │ Chapter     │  │ Search      │  │ MathJax         │         │
│  │ Navigation  │  │ (FlexSearch)│  │ Renderer        │         │
│  ├─────────────┤  ├─────────────┤  ├─────────────────┤         │
│  │ YouTube     │  │ Image       │  │ Language        │         │
│  │ Embed       │  │ Gallery     │  │ Switcher        │         │
│  └─────────────┘  └─────────────┘  └─────────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

- **构建时 (Build)**: HTML 源文件 → 解析为结构化 JSON → LLM 翻译 → 生成搜索索引 → 输出到 dist/
- **运行时 (Runtime)**: React 加载 JSON → 渲染章节内容 → FlexSearch 提供搜索 → MathJax 渲染公式

## Content Pipeline

### 阶段 1：HTML 解析

用 Node.js 脚本（cheerio）解析 `book/*.html` 文件，提取结构化内容。

**输入**: `book/*.html`（如 `book/pend.html`, `book/acrobot.html`）

**输出**: 每个章节一个 JSON 文件

**提取内容类型**:
- 章节标题、子章节层级结构（`<section>`, `<subsection>`）
- 正文段落（保留 MathJax 公式 `$...$`）
- 图片引用（`<img src="figures/...">`）
- YouTube 视频（`<iframe src="youtube.com/embed/...">`）
- 参考文献（`<elib>` 标签）
- Drake 引用（`<drake>` 标签）

**结构化 JSON 格式**:

```json
{
  "id": "pend",
  "title": {
    "en": "The Simple Pendulum",
    "zh": "简单摆"
  },
  "sections": [
    {
      "id": "pend_introduction",
      "title": {
        "en": "Introduction",
        "zh": "介绍"
      },
      "content": [
        {
          "type": "paragraph",
          "en": "<p>The simple pendulum is...</p>",
          "zh": "<p>简单摆是...</p>"
        },
        {
          "type": "math",
          "latex": "$$ml^2\\ddot{\\theta} + mgl\\sin(\\theta) = \\tau$$"
        },
        {
          "type": "image",
          "src": "figures/pendulum.svg",
          "caption": {
            "en": "The simple pendulum",
            "zh": "简单摆"
          }
        },
        {
          "type": "youtube",
          "id": "vA0xLVCb-OA",
          "caption": {
            "en": "Honda's ASIMO robot",
            "zh": "本田 ASIMO 机器人"
          }
        },
        {
          "type": "code",
          "language": "python",
          "source": "import pydrake..."
        },
        {
          "type": "reference",
          "key": "Tedrake2010",
          "title": {
            "en": "Underactuated Robotics",
            "zh": "欠驱动机器人学"
          }
        }
      ]
    }
  ]
}
```

### 阶段 2：搜索索引构建

用 FlexSearch 对英文和中文内容分别建索引。

- 对每个段落/标题提取文本
- 英文索引：标准分词
- 中文索引：按字符/词组分词（FlexSearch 支持 CJK）
- 输出 `search-index-en.json` 和 `search-index-zh.json`

### 阶段 3：静态输出

最终输出到 `dist/` 目录：

```
dist/
├── en/
│   ├── index.html
│   ├── pend.html
│   ├── chapters.json
│   └── ...
├── ch/
│   ├── index.html
│   ├── pend.html
│   ├── chapters.json
│   └── ...
├── assets/
│   ├── figures/
│   └── images/
├── search-index-en.json
└── search-index-zh.json
```

## Translation Pipeline

### 翻译范围

| 内容类型 | 处理方式 |
|---------|---------|
| 正文段落 | LLM 翻译为中文 |
| 章节标题 | 中英双语（如 "The Pendulum / 摆"） |
| 数学公式 | 不翻译，保持原样 |
| 代码块 | 不翻译 |
| 图片 caption | 翻译 |
| YouTube caption | 翻译 |
| 参考文献标题 | 翻译，作者名保持英文 |
| 专业术语 | 首次出现时中英双语标注 |

### 术语表机制

维护 `glossary.json` 确保术语翻译一致性：

```json
{
  "pendulum": "摆",
  "Lyapunov stability": "李雅普诺夫稳定性",
  "underactuated": "欠驱动",
  "MultibodyPlant": "多体动力学系统",
  "MathematicalProgram": "数学规划",
  "DiagramBuilder": "系统构建器",
  "phase portrait": "相图",
  "limit cycle": "极限环",
  "basin of attraction": "吸引域",
  "feedback linearization": "反馈线性化"
}
```

翻译时将术语表作为 prompt 的一部分传给 LLM，确保一致性。

### 增量翻译

用内容哈希检测变更，只翻译新增/修改的内容：

1. 对每个段落计算 SHA256 哈希
2. 与上次构建的哈希记录对比
3. 只将变更的段落发送给 LLM 翻译
4. 更新哈希记录

### 翻译 Prompt 模板

```
你是一名机器人学和控制理论领域的专业翻译。请将以下英文内容翻译为中文。

要求：
1. 专业术语首次出现时用"中文（English）"格式标注，后续直接使用中文
2. 保持数学公式原样不翻译
3. 保持代码原样不翻译
4. 术语表：{glossary}
5. 上下文：{chapter_title} - {section_title}

原文：{text}
```

## Frontend Design

### 页面布局：经典三栏

```
┌──────────────┬────────────────────────────┬──────────────┐
│              │                            │              │
│   左侧栏     │       中间内容区            │   右侧栏     │
│              │                            │              │
│  章节目录     │  章节标题                   │  搜索框       │
│  - 简单摆     │  正文段落                   │  搜索结果     │
│    - 介绍     │  数学公式                   │              │
│    - 动力学   │  图片                      │  参考文献列表  │
│    - 控制     │  YouTube 视频              │              │
│  - Acrobot   │  代码块                    │  语言切换     │
│  - ...       │                            │              │
│              │                            │              │
└──────────────┴────────────────────────────┴──────────────┘
```

### React 组件结构

```
App.tsx
├── Header.tsx                  # 顶部标题栏
├── Sidebar.tsx                 # 左侧章节目录
│   ├── ChapterList.tsx         # 章节列表
│   └── SectionList.tsx         # 子章节列表
├── ContentArea.tsx             # 中间内容区
│   ├── ChapterTitle.tsx        # 章节标题
│   ├── ParagraphBlock.tsx      # 正文段落
│   ├── MathBlock.tsx           # MathJax 公式
│   ├── ImageBlock.tsx          # 图片展示
│   ├── YouTubeEmbed.tsx        # YouTube 嵌入
│   └── CodeBlock.tsx           # 代码块
├── RightPanel.tsx              # 右侧面板
│   ├── SearchBox.tsx           # 搜索框
│   ├── SearchResults.tsx       # 搜索结果
│   ├── References.tsx          # 参考文献
│   └── LanguageSwitch.tsx      # 语言切换
└── Footer.tsx                  # 页脚
```

### 关键交互

- **语言切换**: 切换时更新 URL（`/en/pend` ↔ `/ch/pend`），重新加载对应语言的 JSON
- **搜索**: FlexSearch 客户端搜索，结果实时过滤显示在右侧面板
- **章节导航**: 点击左侧目录跳转，URL 更新为对应章节
- **MathJax**: 页面加载后自动渲染 `$...$` 和 `$$...$$` 公式
- **YouTube**: 懒加载 iframe，只在滚动到可见区域时加载

### 响应式设计

- **桌面 (>1200px)**: 三栏完整展示
- **平板 (768-1200px)**: 左侧栏可折叠，右侧栏隐藏（搜索通过顶部按钮触发）
- **手机 (<768px)**: 单栏布局，导航通过汉堡菜单展开

## Server and Deployment

### Node.js 服务器

服务器职责（纯静态文件服务，无需 API 路由）：

1. **Serve 静态文件** — React 构建产物 + 内容 JSON + 搜索索引 + 图片资源 + Notebook 文件
2. **语言路由** — 根据 URL 前缀 `/en/` 或 `/ch/` 返回对应内容
3. **SPA fallback** — 所有非文件请求返回 `index.html`，由 React Router 处理

```typescript
import express from 'express';
import path from 'path';

const app = express();

// 静态文件
app.use('/en', express.static('data/en'));
app.use('/ch', express.static('data/ch'));
app.use('/assets', express.static('data/assets'));
app.use('/notebooks', express.static('data/notebooks'));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(3000);
```

### 部署架构

```
VPS (Ubuntu 22.04+)
├── Node.js 20 LTS
├── Nginx (反向代理 + HTTPS)
│   ├── SSL: Let's Encrypt (Certbot)
│   ├── Gzip 压缩
│   ├── 静态资源缓存头
│   └── proxy_pass → localhost:3000
├── PM2 (Node.js 进程管理)
│   └── underactuated-web (auto-restart)
└── Git webhook (可选)
    └── push to main → 自动构建 + 重启
```

### Nginx 配置

```nginx
server {
    listen 443 ssl;
    server_name underactuated.example.com;

    ssl_certificate     /etc/letsencrypt/live/.../fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/.../privkey.pem;

    gzip on;
    gzip_types text/html application/json text/css application/javascript;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
}
```

### 构建 + 部署流程

```bash
# 本地开发
npm run dev          # 启动前端 + 后端 dev server

# 生产构建
npm run build        # 构建 React + 生成内容 JSON + 搜索索引

# 部署到服务器
npm run deploy       # rsync dist/ 到服务器 + PM2 restart
```

## Project Structure

```
underactuated-web/
├── package.json                    # monorepo root (workspaces)
├── turbo.json                      # Turborepo 构建编排
│
├── packages/
│   ├── build/                      # 构建管线
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── parse-html.ts       # HTML 解析器（cheerio）
│   │   │   ├── translate.ts        # LLM 翻译管线
│   │   │   ├── build-search.ts     # FlexSearch 索引构建
│   │   │   └── generate-pages.ts   # 静态页面生成
│   │   └── tsconfig.json
│   │
│   ├── server/                     # Node.js 后端
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── index.ts            # Express 入口（静态文件 + SPA fallback）
│   │   │   └── tsconfig.json
│   │
│   └── frontend/                   # React 前端
│       ├── package.json
│       ├── src/
│       │   ├── App.tsx
│       │   ├── pages/
│       │   │   ├── ChapterPage.tsx  # 章节阅读页
│       │   │   ├── HomePage.tsx     # 首页
│       │   │   └── SearchPage.tsx   # 搜索结果页
│       │   ├── components/
│       │   │   ├── Sidebar.tsx      # 左侧章节目录
│       │   │   ├── ContentArea.tsx  # 中间内容区
│       │   │   ├── RightPanel.tsx   # 右侧搜索/参考
│       │   │   ├── MathBlock.tsx    # MathJax 公式
│       │   │   ├── YouTubeEmbed.tsx # YouTube 嵌入
│       │   │   ├── LanguageSwitch.tsx # 语言切换
│       │   │   └── SearchBox.tsx    # 搜索框
│       │   ├── hooks/
│       │   │   ├── useContent.ts    # 内容加载 hook
│       │   │   ├── useSearch.ts     # 搜索 hook
│       │   │   └── useLanguage.ts   # 语言切换 hook
│       │   └── styles/
│       ├── index.html
│       └── tsconfig.json
│
├── data/                           # 构建输出（gitignore）
│   ├── en/
│   ├── ch/
│   ├── notebooks/                  # 可下载的 .ipynb 文件
│   └── search-index-*.json
│
├── scripts/
│   ├── build.sh                    # 一键构建
│   ├── translate.sh                # 翻译任务
│   └── deploy.sh                   # 部署脚本
│
└── .env                            # LLM API key 等配置
```

## Tech Stack

| 层 | 技术 |
|----|------|
| 前端框架 | React 18 + TypeScript |
| 路由 | React Router v6 |
| 构建工具 | Vite |
| 数学渲染 | MathJax 3 |
| 搜索 | FlexSearch |
| Monorepo | Turborepo + npm workspaces |
| 后端 | Express + TypeScript |
| HTML 解析 | cheerio |
| 翻译 | OpenAI API / Claude API |
| 进程管理 | PM2 |
| 反向代理 | Nginx |
| SSL | Let's Encrypt |
| 类型检查 | TypeScript 5.x |
| 代码风格 | ESLint + Prettier |

## Content Source

现有 HTML 文件位于 `book/*.html`，包含：

- 26 个章节（按 `book/chapters.json` 排序）
- 每个章节包含 `<section>`, `<subsection>` 层级
- 静态图片在 `book/figures/`（SVG, PNG, JPG）
- YouTube 视频通过 `<iframe>` 嵌入
- 数学公式使用 MathJax（`$...$` 和 `$$...$$`）
- 参考文献使用 `<elib>` 自定义标签
- Notebook 文件（`book/*/*.ipynb`）在构建时复制到 `data/notebooks/`，每个章节页面提供"下载 Notebook"按钮

## Scope Boundaries

**In scope**:
- 内容网站（26 章节完整展示）
- 中英双语独立页面
- LLM 批量翻译 + 增量更新
- 章节导航（左侧栏）
- 全文搜索（FlexSearch 客户端）
- MathJax 公式渲染
- YouTube 视频嵌入
- 响应式设计
- VPS 部署

**Out of scope**:
- 在线 Python 交互环境（未来阶段）
- 用户系统（注册/登录/进度追踪）
- 社区功能（评论/讨论）
- 内容管理后台（CMS）
- 移动端原生应用
