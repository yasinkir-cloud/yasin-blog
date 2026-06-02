const API = 'https://admin.web-site-tasarim.org/api/v1';

// ── State ──────────────────────────────────────────────
const state = {
  posts: [],
  pagination: null,
  currentPage: 1,
  filter: { type: null, slug: null, label: null },
  search: '',
  searchTimer: null,
};

// ── Init ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadSidebar();
  loadPosts();
});

// ── Theme ──────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  applyTheme(saved);
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.getElementById('themeToggle').textContent = theme === 'light' ? '🌙' : '☀️';
}

// ── Sidebar ────────────────────────────────────────────
async function loadSidebar() {
  const [tagsRes, catsRes] = await Promise.all([
    fetch(`${API}/tags`).then(r => r.json()),
    fetch(`${API}/categories`).then(r => r.json()),
  ]);

  // Categories
  const catList = document.getElementById('categoryList');
  catsRes.data.forEach(cat => {
    const li = document.createElement('li');
    li.innerHTML = `
      <button class="filter-btn" onclick="filterBy('category','${cat.slug}',this)">
        ${cat.name}
        <span class="count">${cat.posts_count}</span>
      </button>`;
    catList.appendChild(li);
  });

  // Tags
  const cloud = document.getElementById('tagCloud');
  tagsRes.data.forEach(tag => {
    const btn = document.createElement('button');
    btn.className = 'tag-pill';
    btn.textContent = tag.name;
    btn.title = `${tag.posts_count} yazı`;
    btn.onclick = () => filterBy('tag', tag.slug, btn);
    cloud.appendChild(btn);
  });
}

// ── Filter / Search ────────────────────────────────────
function filterBy(type, slug, el) {
  // Deactivate previous
  document.querySelectorAll('.filter-btn, .tag-pill').forEach(b => b.classList.remove('active'));
  el.classList.add('active');

  state.filter = slug ? { type, slug, label: el.textContent.trim().split('\n')[0].trim() } : { type: null, slug: null, label: null };
  state.currentPage = 1;
  state.search = '';
  document.getElementById('searchInput').value = '';
  loadPosts();
}

function onSearch(val) {
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(() => {
    state.search = val.trim();
    state.currentPage = 1;
    if (state.search) {
      document.querySelectorAll('.filter-btn, .tag-pill').forEach(b => b.classList.remove('active'));
      document.querySelector('.filter-btn').classList.add('active');
      state.filter = { type: null, slug: null };
    }
    loadPosts();
  }, 400);
}

function navigate(page) {
  if (page === 'home') {
    document.querySelectorAll('.filter-btn, .tag-pill').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn').classList.add('active');
    state.filter = { type: null, slug: null };
    state.search = '';
    state.currentPage = 1;
    document.getElementById('searchInput').value = '';
    loadPosts();
  }
}

// ── Load Posts ─────────────────────────────────────────
async function loadPosts() {
  const grid = document.getElementById('postsGrid');
  const pag  = document.getElementById('pagination');

  grid.innerHTML = skeletons(6);
  pag.innerHTML  = '';

  const params = new URLSearchParams({ page: state.currentPage });
  if (state.filter.slug) params.set(state.filter.type, state.filter.slug);
  if (state.search)      params.set('search', state.search);

  try {
    const res  = await fetch(`${API}/posts?${params}`);
    const json = await res.json();
    state.posts      = json.data;
    state.pagination = json.meta;
    renderPosts();
    renderPagination();
    updateFeedTitle();
  } catch (e) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>Veriler yüklenemedi. Lütfen tekrar deneyin.</p></div>`;
    showToast('API bağlantısı kurulamadı');
  }
}

// ── Render Posts ───────────────────────────────────────
function renderPosts() {
  const grid = document.getElementById('postsGrid');

  if (!state.posts.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><p>Bu kriterlere uygun yazı bulunamadı.</p></div>`;
    return;
  }

  grid.innerHTML = state.posts.map(post => {
    const cat   = post.categories?.[0];
    const date  = formatDate(post.published_at);
    const tags  = post.tags?.slice(0, 3).map(t => `<span class="card-tag">${t.name}</span>`).join('') || '';
    const init  = post.author?.name?.[0]?.toUpperCase() || '?';
    return `
    <article class="post-card" onclick="openPost('${post.slug}')">
      <div class="card-meta">
        ${cat ? `<span class="card-category">${cat.name}</span>` : ''}
        <span class="card-date">${date}</span>
      </div>
      <h2 class="card-title">${esc(post.title)}</h2>
      <p class="card-excerpt">${esc(post.meta_description || '')}</p>
      ${tags ? `<div class="card-tags">${tags}</div>` : ''}
      <div class="card-footer">
        <div class="card-author">
          <div class="author-avatar">${init}</div>
          ${esc(post.author?.name || '')}
        </div>
        <div class="card-stats">
          <span class="card-stat">👁 ${post.views}</span>
          <span class="card-stat">❤️ ${post.likes}</span>
        </div>
      </div>
    </article>`;
  }).join('');
}

// ── Pagination ─────────────────────────────────────────
function renderPagination() {
  const pag  = document.getElementById('pagination');
  const meta = state.pagination;
  if (!meta || meta.last_page <= 1) return;

  const { current_page, last_page } = meta;
  let html = '';

  html += `<button class="page-btn" ${current_page === 1 ? 'disabled' : ''} onclick="goPage(${current_page - 1})">‹ Önceki</button>`;

  const range = pageRange(current_page, last_page);
  let prev = null;
  for (const p of range) {
    if (prev !== null && p - prev > 1) html += `<span style="color:var(--text3);padding:0 4px">…</span>`;
    html += `<button class="page-btn ${p === current_page ? 'active' : ''}" onclick="goPage(${p})">${p}</button>`;
    prev = p;
  }

  html += `<button class="page-btn" ${current_page === last_page ? 'disabled' : ''} onclick="goPage(${current_page + 1})">Sonraki ›</button>`;
  pag.innerHTML = html;
}

function pageRange(cur, last) {
  const pages = new Set([1, last]);
  for (let i = Math.max(1, cur - 1); i <= Math.min(last, cur + 1); i++) pages.add(i);
  return [...pages].sort((a, b) => a - b);
}

function goPage(p) {
  state.currentPage = p;
  loadPosts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Feed title ─────────────────────────────────────────
function updateFeedTitle() {
  const meta  = state.pagination;
  const title = document.getElementById('feedTitle');
  const count = document.getElementById('postCount');

  if (state.search) {
    title.textContent = `"${state.search}" için sonuçlar`;
  } else if (state.filter.slug) {
    title.textContent = state.filter.label || 'Yazılar';
  } else {
    title.textContent = 'Tüm Yazılar';
  }

  count.textContent = meta ? `${meta.total} yazı` : '';
}

// ── Post Detail ────────────────────────────────────────
async function openPost(slug) {
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');
  content.innerHTML = modalSkeleton();
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  try {
    const res  = await fetch(`${API}/posts/${slug}`);
    const json = await res.json();
    const post = json.data;

    const cats = post.categories?.map(c => `<span class="modal-cat-badge">${esc(c.name)}</span>`).join('') || '';
    const tags = post.tags?.map(t => `<span class="modal-tag"># ${esc(t.name)}</span>`).join('') || '';
    const init = post.author?.name?.[0]?.toUpperCase() || '?';

    content.innerHTML = `
      ${cats ? `<div class="modal-cats">${cats}</div>` : ''}
      <h1 class="modal-title">${esc(post.title)}</h1>
      <div class="modal-info">
        <div class="modal-author">
          <div class="author-avatar">${init}</div>
          ${esc(post.author?.name || '')}
        </div>
        <span class="modal-date">📅 ${formatDate(post.published_at)}</span>
        <span class="modal-stat">👁 ${post.views} görüntülenme</span>
        <span class="modal-stat">❤️ ${post.likes} beğeni</span>
      </div>
      <div class="modal-body">${post.content || '<p>İçerik bulunamadı.</p>'}</div>
      ${tags ? `<div class="modal-tags">${tags}</div>` : ''}
    `;
  } catch (e) {
    content.innerHTML = `<p style="color:var(--text3)">Yazı yüklenemedi.</p>`;
  }
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Helpers ────────────────────────────────────────────
function formatDate(str) {
  if (!str) return '';
  return new Date(str).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

function skeletons(n) {
  return Array(n).fill(`
    <div class="skeleton-card">
      <div class="skeleton skel-line" style="width:40%"></div>
      <div class="skeleton skel-title"></div>
      <div class="skeleton skel-line"></div>
      <div class="skeleton skel-line" style="width:75%"></div>
      <div class="skeleton skel-line" style="width:55%"></div>
    </div>`).join('');
}

function modalSkeleton() {
  return `
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="skeleton" style="height:14px;width:30%"></div>
      <div class="skeleton" style="height:28px;width:85%"></div>
      <div class="skeleton" style="height:28px;width:60%"></div>
      <div class="skeleton" style="height:12px;width:45%;margin-top:8px"></div>
      ${Array(6).fill('<div class="skeleton" style="height:11px"></div>').join('')}
    </div>`;
}
