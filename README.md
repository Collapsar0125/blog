<div align="center">

# 📝 Personal Blog

### A Lightweight Blog System Built with Node.js

[![Node.js](https://img.shields.io/badge/Node.js-v16+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-v4.18-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[**Live Demo**](http://localhost:3000) · [**Report Bug**](https://github.com/Collapsar0125/blog/issues) · [**Request Feature**](https://github.com/Collapsar0125/blog/issues)

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%">

**📝 Content Management**
- Markdown editor with live preview
- Pin & feature important posts
- Tag & category system
- Cover image support

</td>
<td width="50%">

**💬 Social Features**
- Visitor comments
- Friend links page
- View counter
- RSS & Sitemap

</td>
</tr>
<tr>
<td>

**🔐 Admin Panel**
- Secure login system
- Post CRUD operations
- Comment moderation
- Site configuration

</td>
<td>

**💾 Storage**
- No database required
- JSON file storage
- Auto data backup
- Easy migration

</td>
</tr>
</table>

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 16 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Collapsar0125/blog.git

# Navigate to project directory
cd blog

# Install dependencies
npm install

# Start the server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser 🎉

## 🔑 Default Credentials

| Field | Value |
|-------|-------|
| Username | `zy` |
| Password | `123` |

> ⚠️ **Important**: Change the default credentials in `server.js` before deploying to production!

## 📂 Project Structure

```
blog/
├── 📄 server.js            # Express server & API routes
├── 📦 package.json         # Dependencies
│
├── 📁 public/              # Frontend assets
│   ├── 🏠 index.html       # Homepage
│   ├── 📄 post.html        # Single post view
│   ├── 🔐 login.html       # Login page
│   ├── ⚙️ admin.html       # Admin dashboard
│   ├── 👥 friends.html     # Friend links
│   ├── 🎨 css/             # Stylesheets
│   ├── 📜 js/              # JavaScript files
│   └── 📸 uploads/         # Uploaded images
│
└── 📁 data/                # Application data (auto-created)
    ├── 📝 posts/           # Blog posts (JSON)
    ├── 💬 comments/        # Comments (JSON)
    ├── 👥 friends.json     # Friend links
    └── ⚙️ config.json      # Site configuration
```

## 📡 API Reference

<details>
<summary><strong>📝 Posts</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/posts` | List all posts | ❌ |
| `GET` | `/api/posts/:id` | Get single post | ❌ |
| `POST` | `/api/posts` | Create post | ✅ |
| `PUT` | `/api/posts/:id` | Update post | ✅ |
| `DELETE` | `/api/posts/:id` | Delete post | ✅ |

**Query Parameters for GET /api/posts:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `tag` - Filter by tag
- `category` - Filter by category
- `search` - Search in title & content

</details>

<details>
<summary><strong>💬 Comments</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/comments/:postId` | Get comments | ❌ |
| `POST` | `/api/comments/:postId` | Add comment | ❌ |
| `DELETE` | `/api/comments/:postId/:id` | Delete comment | ✅ |

</details>

<details>
<summary><strong>👥 Friends</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/friends` | List friends | ❌ |
| `POST` | `/api/friends` | Add friend | ✅ |
| `PUT` | `/api/friends/:id` | Update friend | ✅ |
| `DELETE` | `/api/friends/:id` | Remove friend | ✅ |

</details>

<details>
<summary><strong>⚙️ Other</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/login` | Login | ❌ |
| `POST` | `/api/logout` | Logout | ❌ |
| `GET` | `/api/config` | Get site config | ❌ |
| `PUT` | `/api/config` | Update config | ✅ |
| `GET` | `/api/tags` | List all tags | ❌ |
| `GET` | `/api/categories` | List all categories | ❌ |
| `GET` | `/sitemap.xml` | SEO sitemap | ❌ |
| `GET` | `/feed.xml` | RSS feed | ❌ |

</details>

## 🛠️ Built With

- **Backend**: [Express.js](https://expressjs.com/) - Fast, unopinionated web framework
- **Markdown**: [Marked](https://github.com/markedjs/marked) - Markdown parser
- **File Upload**: [Multer](https://github.com/expressjs/multer) - Multipart form handling
- **UUID**: [uuid](https://github.com/uuidjs/uuid) - Unique ID generation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Made with ❤️ by [Collapsar0125](https://github.com/Collapsar0125)**

If this project helps you, please consider giving it a ⭐

</div>
