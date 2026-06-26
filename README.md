# 个人博客系统

一个基于 Node.js + Express 的轻量级个人博客，使用本地 JSON 文件存储数据，无需数据库。

## 功能特性

- 文章管理：支持 Markdown 编辑、置顶、精选
- 标签与分类：灵活的文章归类
- 评论系统：访客可评论，管理员可审核删除
- 友情链接：管理博主的友链
- 图片上传：文章封面和正文配图
- 站点配置：自定义网站名称、描述、头像等
- SEO 支持：自动生成 Sitemap 和 RSS 订阅源
- 后台管理：登录后可管理所有内容

## 技术栈

- 后端：Node.js + Express
- 存储：本地 JSON 文件
- 前端：原生 HTML/CSS/JS

## 快速开始

```bash
# 安装依赖
npm install

# 启动服务
npm start
```

访问 http://localhost:3000

## 默认账号

- 用户名：zy
- 密码：123

> 首次使用请修改 `server.js` 中的 `AUTH_USER` 和 `AUTH_PASS`

## 项目结构

```
blog/
├── server.js          # 后端入口
├── public/            # 前端静态文件
│   ├── index.html     # 首页
│   ├── post.html      # 文章详情
│   ├── admin.html     # 后台管理
│   ├── login.html     # 登录页
│   └── friends.html   # 友链页
├── data/              # 数据存储目录
└── package.json
```

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/posts` | GET | 获取文章列表 |
| `/api/posts/:id` | GET | 获取文章详情 |
| `/api/posts` | POST | 创建文章 |
| `/api/posts/:id` | PUT | 更新文章 |
| `/api/posts/:id` | DELETE | 删除文章 |
| `/api/comments/:postId` | GET/POST | 获取/发表评论 |
| `/api/tags` | GET | 获取标签列表 |
| `/api/categories` | GET | 获取分类列表 |
| `/api/friends` | GET/POST | 获取/添加友链 |
| `/api/login` | POST | 登录 |
| `/sitemap.xml` | GET | 站点地图 |
| `/feed.xml` | GET | RSS 订阅 |

## 许可

MIT
