<div align="center">

# 📝 个人博客系统

### 基于 Node.js 的轻量级博客

[![Node.js](https://img.shields.io/badge/Node.js-v16+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-v4.18-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[**在线演示**](http://localhost:3000) · [**提交 Bug**](https://github.com/Collapsar0125/blog/issues) · [**功能建议**](https://github.com/Collapsar0125/blog/issues)

</div>

---

## ✨ 功能特性

<table>
<tr>
<td width="50%">

**📝 内容管理**
- Markdown 编辑器
- 文章置顶与精选
- 标签与分类系统
- 封面图片支持

</td>
<td width="50%">

**💬 互动功能**
- 访客评论系统
- 友情链接页面
- 文章浏览统计
- RSS 与站点地图

</td>
</tr>
<tr>
<td>

**🔐 后台管理**
- 安全登录验证
- 文章增删改查
- 评论审核管理
- 站点信息配置

</td>
<td>

**💾 数据存储**
- 无需数据库
- JSON 文件存储
- 自动数据备份
- 迁移简单方便

</td>
</tr>
</table>

## 🚀 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) 16 或更高版本
- npm 或 yarn

### 安装运行

```bash
# 克隆仓库
git clone https://github.com/Collapsar0125/blog.git

# 进入项目目录
cd blog

# 安装依赖
npm install

# 启动服务
npm start
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000) 🎉

## 🔑 默认账号

| 字段 | 值 |
|------|-----|
| 用户名 | `zy` |
| 密码 | `123` |

> ⚠️ **重要提示**：部署到生产环境前，请修改 `server.js` 中的默认账号密码！

## 📂 项目结构

```
blog/
├── 📄 server.js            # Express 服务与 API 路由
├── 📦 package.json         # 项目依赖配置
│
├── 📁 public/              # 前端静态资源
│   ├── 🏠 index.html       # 首页
│   ├── 📄 post.html        # 文章详情页
│   ├── 🔐 login.html       # 登录页面
│   ├── ⚙️ admin.html       # 后台管理面板
│   ├── 👥 friends.html     # 友情链接页
│   ├── 🎨 css/             # 样式文件
│   ├── 📜 js/              # 脚本文件
│   └── 📸 uploads/         # 上传的图片
│
└── 📁 data/                # 应用数据（自动创建）
    ├── 📝 posts/           # 博客文章（JSON）
    ├── 💬 comments/        # 评论数据（JSON）
    ├── 👥 friends.json     # 友情链接
    └── ⚙️ config.json      # 站点配置
```

## 📡 API 接口文档

<details>
<summary><strong>📝 文章接口</strong></summary>

| 方法 | 接口 | 说明 | 需登录 |
|------|------|------|--------|
| `GET` | `/api/posts` | 获取文章列表 | ❌ |
| `GET` | `/api/posts/:id` | 获取文章详情 | ❌ |
| `POST` | `/api/posts` | 创建文章 | ✅ |
| `PUT` | `/api/posts/:id` | 更新文章 | ✅ |
| `DELETE` | `/api/posts/:id` | 删除文章 | ✅ |

**查询参数 (GET /api/posts)：**
- `page` - 页码（默认：1）
- `limit` - 每页数量（默认：10）
- `tag` - 按标签筛选
- `category` - 按分类筛选
- `search` - 搜索标题和内容

</details>

<details>
<summary><strong>💬 评论接口</strong></summary>

| 方法 | 接口 | 说明 | 需登录 |
|------|------|------|--------|
| `GET` | `/api/comments/:postId` | 获取评论列表 | ❌ |
| `POST` | `/api/comments/:postId` | 发表评论 | ❌ |
| `DELETE` | `/api/comments/:postId/:id` | 删除评论 | ✅ |

</details>

<details>
<summary><strong>👥 友链接口</strong></summary>

| 方法 | 接口 | 说明 | 需登录 |
|------|------|------|--------|
| `GET` | `/api/friends` | 获取友链列表 | ❌ |
| `POST` | `/api/friends` | 添加友链 | ✅ |
| `PUT` | `/api/friends/:id` | 更新友链 | ✅ |
| `DELETE` | `/api/friends/:id` | 删除友链 | ✅ |

</details>

<details>
<summary><strong>⚙️ 其他接口</strong></summary>

| 方法 | 接口 | 说明 | 需登录 |
|------|------|------|--------|
| `POST` | `/api/login` | 用户登录 | ❌ |
| `POST` | `/api/logout` | 用户登出 | ❌ |
| `GET` | `/api/config` | 获取站点配置 | ❌ |
| `PUT` | `/api/config` | 更新站点配置 | ✅ |
| `GET` | `/api/tags` | 获取标签列表 | ❌ |
| `GET` | `/api/categories` | 获取分类列表 | ❌ |
| `GET` | `/sitemap.xml` | SEO 站点地图 | ❌ |
| `GET` | `/feed.xml` | RSS 订阅源 | ❌ |

</details>

## 🛠️ 技术栈

- **后端框架**：[Express.js](https://expressjs.com/) - 快速、灵活的 Web 框架
- **Markdown 解析**：[Marked](https://github.com/markedjs/marked) - 高性能 Markdown 解析器
- **文件上传**：[Multer](https://github.com/expressjs/multer) - 处理 multipart 表单数据
- **唯一标识**：[uuid](https://github.com/uuidjs/uuid) - 生成唯一 ID

## 📄 开源协议

本项目基于 MIT 协议开源，详情请查看 [LICENSE](LICENSE) 文件。

---

<div align="center">

**由 [Collapsar0125](https://github.com/Collapsar0125) 精心打造**

如果这个项目对你有帮助，请考虑给个 ⭐ 支持一下

</div>
