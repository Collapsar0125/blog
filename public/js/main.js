let currentPage = 1;
let currentTag = '';
let currentSearch = '';
let currentCategory = '';

function initTheme() {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '🌙' : '☀️';
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
}

initTheme();

async function loadConfig() {
    try {
        const res = await fetch('/api/config');
        const config = await res.json();
        const titleEl = document.getElementById('siteTitle');
        if (titleEl) titleEl.innerHTML = `📝 ${config.siteName}`;
        const heroTitle = document.getElementById('heroTitle');
        if (heroTitle) heroTitle.textContent = config.siteName;
        const heroDesc = document.getElementById('heroDesc');
        if (heroDesc) heroDesc.textContent = config.siteDesc;
        const footer = document.getElementById('footer');
        if (footer) footer.querySelector('.container').textContent = config.footer;
        document.title = config.siteName;
    } catch (e) {
        console.error('加载配置失败', e);
    }
}

async function loadTags() {
    try {
        const res = await fetch('/api/tags');
        const tags = await res.json();
        const tagBar = document.getElementById('tagBar');
        if (!tagBar) return;
        if (tags.length === 0) {
            tagBar.innerHTML = '';
            return;
        }
        tagBar.innerHTML = tags.map(t =>
            `<span class="tag ${currentTag === t.name ? 'active' : ''}" onclick="filterByTag('${t.name}')">
                ${escapeHtml(t.name)} <span class="count">${t.count}</span>
            </span>`
        ).join('');
    } catch (e) {
        console.error('加载标签失败', e);
    }
}

async function loadCategories() {
    try {
        const res = await fetch('/api/categories');
        const categories = await res.json();
        const catBar = document.getElementById('categoryBar');
        if (!catBar) return;
        if (categories.length === 0) {
            catBar.innerHTML = '';
            return;
        }
        catBar.innerHTML = '<span class="category-label">分类:</span>' +
            categories.map(c =>
                `<span class="category-tag ${currentCategory === c.name ? 'active' : ''}" onclick="filterByCategory('${escapeHtml(c.name)}')">
                    ${escapeHtml(c.name)} <span class="count">${c.count}</span>
                </span>`
            ).join('');
    } catch (e) {
        console.error('加载分类失败', e);
    }
}

async function loadPosts(page = 1) {
    currentPage = page;
    const params = new URLSearchParams({ page, limit: 10 });
    if (currentTag) params.set('tag', currentTag);
    if (currentCategory) params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);

    try {
        const res = await fetch(`/api/posts?${params}`);
        const data = await res.json();
        renderPosts(data);
    } catch (e) {
        console.error('加载文章失败', e);
    }
}

function renderPosts(data) {
    const list = document.getElementById('postList');
    const pag = document.getElementById('pagination');

    if (!list) return;

    if (data.posts.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <h2>暂无文章</h2>
                <p>开始写你的第一篇博客吧！</p>
                <a href="/admin.html#new">写文章</a>
            </div>`;
        if (pag) pag.innerHTML = '';
        return;
    }

    list.innerHTML = data.posts.map((p, i) => `
        <div class="post-card ${p.sticky ? 'sticky' : ''} ${p.featured ? 'featured' : ''}" onclick="viewPost('${p.id}')" style="animation-delay:${i * 0.05}s">
            ${p.sticky ? '<span class="post-badge sticky-badge">置顶</span>' : ''}
            ${p.featured ? '<span class="post-badge featured-badge">精选</span>' : ''}
            <img class="post-card-cover" src="${p.coverImage ? escapeHtml(p.coverImage) : 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22180%22 height=%22120%22><rect fill=%22%23e2e8f0%22 width=%22180%22 height=%22120%22/><text x=%2250%%22 y=%2254%%22 text-anchor=%22middle%22 fill=%22%2394a3b8%22 font-size=%2214%22>📝</text></svg>'}" alt="${escapeHtml(p.title)}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22180%22 height=%22120%22><rect fill=%22%23e2e8f0%22 width=%22180%22 height=%22120%22/><text x=%2250%%22 y=%2254%%22 text-anchor=%22middle%22 fill=%22%2394a3b8%22 font-size=%2214%22>📝</text></svg>'">
            <div class="post-card-info">
                <h2>${escapeHtml(p.title)}</h2>
                <div class="summary">${escapeHtml(p.summary || '')}</div>
                <div class="meta">
                    <span>${formatDate(p.createdAt)}</span>
                    ${p.views ? `<span class="views">👁 ${p.views}</span>` : ''}
                    ${p.category ? `<span class="category-inline">${escapeHtml(p.category)}</span>` : ''}
                    ${p.tags && p.tags.length > 0 ?
                        `<div class="tags">${p.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
                </div>
            </div>
        </div>
    `).join('');

    if (!pag) return;

    if (data.totalPages <= 1) {
        pag.innerHTML = '';
        return;
    }

    let pagHtml = '';
    pagHtml += `<button ${data.page <= 1 ? 'disabled' : ''} onclick="loadPosts(${data.page - 1})">上一页</button>`;
    for (let i = 1; i <= data.totalPages; i++) {
        pagHtml += `<button class="${i === data.page ? 'active' : ''}" onclick="loadPosts(${i})">${i}</button>`;
    }
    pagHtml += `<button ${data.page >= data.totalPages ? 'disabled' : ''} onclick="loadPosts(${data.page + 1})">下一页</button>`;
    pag.innerHTML = pagHtml;
}

function viewPost(id) {
    window.location.href = `/post.html?id=${id}`;
}

function filterByTag(tag) {
    currentTag = currentTag === tag ? '' : tag;
    currentCategory = '';
    loadTags();
    loadCategories();
    loadPosts(1);
}

function filterByCategory(category) {
    currentCategory = currentCategory === category ? '' : category;
    currentTag = '';
    loadTags();
    loadCategories();
    loadPosts(1);
}

function searchPosts() {
    currentSearch = document.getElementById('searchInput').value.trim();
    loadPosts(1);
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchPosts();
    });
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

loadConfig();
loadTags();
loadCategories();
loadPosts(1);
