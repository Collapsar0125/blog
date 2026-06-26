const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { marked } = require('marked');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, 'data');
const POSTS_DIR = path.join(DATA_DIR, 'posts');
const COMMENTS_DIR = path.join(DATA_DIR, 'comments');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

const AUTH_USER = 'zy';
const AUTH_PASS = '123';
const sessions = new Set();

[DATA_DIR, POSTS_DIR, COMMENTS_DIR, UPLOADS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

function authCheck(req, res, next) {
    const token = req.headers['x-auth-token'];
    if (token && sessions.has(token)) return next();
    res.status(401).json({ error: '未登录' });
}

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === AUTH_USER && password === AUTH_PASS) {
        const token = crypto.randomBytes(32).toString('hex');
        sessions.add(token);
        res.json({ success: true, token });
    } else {
        res.status(401).json({ error: '账号或密码错误' });
    }
});

app.post('/api/logout', (req, res) => {
    const token = req.headers['x-auth-token'];
    if (token) sessions.delete(token);
    res.json({ success: true });
});

app.get('/api/auth/check', (req, res) => {
    const token = req.headers['x-auth-token'];
    if (token && sessions.has(token)) {
        res.json({ authenticated: true });
    } else {
        res.json({ authenticated: false });
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`);
    }
});
const upload = multer({ storage });

function getAllPosts() {
    const files = fs.readdirSync(POSTS_DIR).filter(f => f.endsWith('.json'));
    const posts = files.map(f => {
        const data = JSON.parse(fs.readFileSync(path.join(POSTS_DIR, f), 'utf-8'));
        return data;
    });
    return posts.sort((a, b) => {
        if (a.sticky && !b.sticky) return -1;
        if (!a.sticky && b.sticky) return 1;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
}

function getPost(id) {
    const filePath = path.join(POSTS_DIR, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function savePost(post) {
    const filePath = path.join(POSTS_DIR, `${post.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(post, null, 2), 'utf-8');
}

function deletePostFile(id) {
    const filePath = path.join(POSTS_DIR, `${id}.json`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    const commentsFile = path.join(COMMENTS_DIR, `${id}.json`);
    if (fs.existsSync(commentsFile)) fs.unlinkSync(commentsFile);
}

function getComments(postId) {
    const filePath = path.join(COMMENTS_DIR, `${postId}.json`);
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveComments(postId, comments) {
    const filePath = path.join(COMMENTS_DIR, `${postId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(comments, null, 2), 'utf-8');
}

function getConfig() {
    const configPath = path.join(DATA_DIR, 'config.json');
    if (fs.existsSync(configPath)) {
        return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }
    const defaultConfig = {
        siteName: '我的博客',
        siteDesc: '一个简单的个人博客',
        author: '博主',
        avatar: '',
        footer: '© 2026 个人博客'
    };
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2), 'utf-8');
    return defaultConfig;
}

function saveConfig(config) {
    fs.writeFileSync(path.join(DATA_DIR, 'config.json'), JSON.stringify(config, null, 2), 'utf-8');
}

function getFriends() {
    const filePath = path.join(DATA_DIR, 'friends.json');
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveFriends(friends) {
    fs.writeFileSync(path.join(DATA_DIR, 'friends.json'), JSON.stringify(friends, null, 2), 'utf-8');
}

function getAllCategories() {
    const posts = getAllPosts();
    const catMap = {};
    posts.forEach(p => {
        if (p.category) {
            catMap[p.category] = (catMap[p.category] || 0) + 1;
        }
    });
    return Object.entries(catMap).map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
}

function escapeXml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

app.get('/api/config', (req, res) => {
    res.json(getConfig());
});

app.put('/api/config', authCheck, (req, res) => {
    saveConfig(req.body);
    res.json({ success: true });
});

app.get('/api/posts', (req, res) => {
    const posts = getAllPosts();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const tag = req.query.tag;
    const category = req.query.category;
    const search = req.query.search;

    let filtered = posts;
    if (tag) filtered = filtered.filter(p => p.tags && p.tags.includes(tag));
    if (category) filtered = filtered.filter(p => p.category === category);
    if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(p =>
            p.title.toLowerCase().includes(s) ||
            p.content.toLowerCase().includes(s)
        );
    }

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    const summary = paged.map(({ id, title, summary, tags, category, createdAt, updatedAt, coverImage, views, sticky, featured }) => ({
        id, title, summary, tags, category, createdAt, updatedAt, coverImage, views: views || 0, sticky: sticky || false, featured: featured || false
    }));

    res.json({ posts: summary, total, page, limit, totalPages: Math.ceil(total / limit) });
});

app.get('/api/posts/:id', (req, res) => {
    const post = getPost(req.params.id);
    if (!post) return res.status(404).json({ error: '文章不存在' });
    post.views = (post.views || 0) + 1;
    savePost(post);
    post.htmlContent = marked(post.content || '');
    res.json(post);
});

app.post('/api/posts', authCheck, (req, res) => {
    const { title, content, summary, tags, category, coverImage, published, sticky, featured } = req.body;
    const now = new Date().toISOString();
    const post = {
        id: uuidv4(),
        title: title || '无标题',
        content: content || '',
        summary: summary || (content ? content.substring(0, 200).replace(/[#*`\n]/g, ' ').trim() : ''),
        tags: tags || [],
        category: category || '',
        coverImage: coverImage || '',
        published: published !== false,
        sticky: sticky || false,
        featured: featured || false,
        views: 0,
        createdAt: now,
        updatedAt: now
    };
    savePost(post);
    res.status(201).json(post);
});

app.put('/api/posts/:id', authCheck, (req, res) => {
    const existing = getPost(req.params.id);
    if (!existing) return res.status(404).json({ error: '文章不存在' });

    const { title, content, summary, tags, category, coverImage, published, sticky, featured } = req.body;
    const updated = {
        ...existing,
        title: title !== undefined ? title : existing.title,
        content: content !== undefined ? content : existing.content,
        summary: summary !== undefined ? summary : existing.summary,
        tags: tags !== undefined ? tags : existing.tags,
        category: category !== undefined ? category : existing.category,
        coverImage: coverImage !== undefined ? coverImage : existing.coverImage,
        published: published !== undefined ? published : existing.published,
        sticky: sticky !== undefined ? sticky : existing.sticky,
        featured: featured !== undefined ? featured : existing.featured,
        updatedAt: new Date().toISOString()
    };
    if (summary === undefined && content !== undefined) {
        updated.summary = content.substring(0, 200).replace(/[#*`\n]/g, ' ').trim();
    }
    savePost(updated);
    res.json(updated);
});

app.delete('/api/posts/:id', authCheck, (req, res) => {
    const post = getPost(req.params.id);
    if (!post) return res.status(404).json({ error: '文章不存在' });
    deletePostFile(req.params.id);
    res.json({ success: true });
});

app.post('/api/upload', authCheck, upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: '没有上传文件' });
    res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename });
});

app.get('/api/tags', (req, res) => {
    const posts = getAllPosts();
    const tagMap = {};
    posts.forEach(p => {
        (p.tags || []).forEach(t => {
            tagMap[t] = (tagMap[t] || 0) + 1;
        });
    });
    const tags = Object.entries(tagMap).map(([name, count]) => ({ name, count }));
    res.json(tags.sort((a, b) => b.count - a.count));
});

app.get('/api/categories', (req, res) => {
    res.json(getAllCategories());
});

app.get('/api/comments/:postId', (req, res) => {
    const post = getPost(req.params.postId);
    if (!post) return res.status(404).json({ error: '文章不存在' });
    const comments = getComments(req.params.postId);
    const approved = comments.filter(c => c.approved !== false);
    res.json(approved);
});

app.post('/api/comments/:postId', (req, res) => {
    const post = getPost(req.params.postId);
    if (!post) return res.status(404).json({ error: '文章不存在' });
    const { author, email, content } = req.body;
    if (!author || !content) return res.status(400).json({ error: '昵称和内容不能为空' });
    const comments = getComments(req.params.postId);
    const comment = {
        id: uuidv4(),
        postId: req.params.postId,
        author: author.trim(),
        email: (email || '').trim(),
        content: content.trim(),
        approved: true,
        createdAt: new Date().toISOString()
    };
    comments.push(comment);
    saveComments(req.params.postId, comments);
    res.status(201).json(comment);
});

app.delete('/api/comments/:postId/:commentId', authCheck, (req, res) => {
    const comments = getComments(req.params.postId);
    const idx = comments.findIndex(c => c.id === req.params.commentId);
    if (idx === -1) return res.status(404).json({ error: '评论不存在' });
    comments.splice(idx, 1);
    saveComments(req.params.postId, comments);
    res.json({ success: true });
});

app.get('/api/friends', (req, res) => {
    res.json(getFriends());
});

app.post('/api/friends', authCheck, (req, res) => {
    const { name, url, avatar, description } = req.body;
    if (!name || !url) return res.status(400).json({ error: '名称和链接不能为空' });
    const friends = getFriends();
    const friend = {
        id: uuidv4(),
        name: name.trim(),
        url: url.trim(),
        avatar: (avatar || '').trim(),
        description: (description || '').trim(),
        createdAt: new Date().toISOString()
    };
    friends.push(friend);
    saveFriends(friends);
    res.status(201).json(friend);
});

app.put('/api/friends/:id', authCheck, (req, res) => {
    const friends = getFriends();
    const idx = friends.findIndex(f => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: '友链不存在' });
    const { name, url, avatar, description } = req.body;
    friends[idx] = {
        ...friends[idx],
        name: name !== undefined ? name.trim() : friends[idx].name,
        url: url !== undefined ? url.trim() : friends[idx].url,
        avatar: avatar !== undefined ? avatar.trim() : friends[idx].avatar,
        description: description !== undefined ? description.trim() : friends[idx].description
    };
    saveFriends(friends);
    res.json(friends[idx]);
});

app.delete('/api/friends/:id', authCheck, (req, res) => {
    const friends = getFriends();
    const idx = friends.findIndex(f => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: '友链不存在' });
    friends.splice(idx, 1);
    saveFriends(friends);
    res.json({ success: true });
});

app.get('/sitemap.xml', (req, res) => {
    const posts = getAllPosts();
    const config = getConfig();
    const baseUrl = config.siteUrl || 'http://localhost:3000';
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    xml += `  <url><loc>${escapeXml(baseUrl)}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n`;
    posts.filter(p => p.published).forEach(p => {
        const date = new Date(p.updatedAt).toISOString().split('T')[0];
        xml += `  <url><loc>${escapeXml(baseUrl)}/post.html?id=${p.id}</loc><lastmod>${date}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>\n`;
    });
    xml += '</urlset>';
    res.set('Content-Type', 'application/xml');
    res.send(xml);
});

app.get('/feed.xml', (req, res) => {
    const posts = getAllPosts().filter(p => p.published).slice(0, 20);
    const config = getConfig();
    const baseUrl = config.siteUrl || 'http://localhost:3000';
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<rss version="2.0">\n<channel>\n';
    xml += `  <title>${escapeXml(config.siteName)}</title>\n`;
    xml += `  <link>${escapeXml(baseUrl)}</link>\n`;
    xml += `  <description>${escapeXml(config.siteDesc)}</description>\n`;
    posts.forEach(p => {
        xml += '  <item>\n';
        xml += `    <title>${escapeXml(p.title)}</title>\n`;
        xml += `    <link>${escapeXml(baseUrl)}/post.html?id=${p.id}</link>\n`;
        xml += `    <guid>${escapeXml(baseUrl)}/post.html?id=${p.id}</guid>\n`;
        xml += `    <description>${escapeXml(p.summary || '')}</description>\n`;
        xml += `    <pubDate>${new Date(p.createdAt).toUTCString()}</pubDate>\n`;
        if (p.category) xml += `    <category>${escapeXml(p.category)}</category>\n`;
        (p.tags || []).forEach(t => {
            xml += `    <category>${escapeXml(t)}</category>\n`;
        });
        xml += '  </item>\n';
    });
    xml += '</channel>\n</rss>';
    res.set('Content-Type', 'application/rss+xml');
    res.send(xml);
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`博客服务器已启动: http://localhost:${PORT}`);
});
