/* ============================================
   《百工拾色》公共脚本 - 导航/飘落物/滚动渐显/返回顶部
   ============================================ */

// ---------- 1. 飘落元素 ----------
// 四种真实形态：gold 金箔 / silk 丝絮 / paper 纸屑 / petal 花瓣
// 全部低饱和、半透明，用 data-particle 在 HTML 指定
const PARTICLE_TYPES = ['gold', 'silk', 'paper', 'petal'];

function createDust(layer, count) {
  if (!layer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const attr = layer.getAttribute('data-particle');
  // mixed 或未指定 → 四种随机混合；指定某一种 → 只用该种
  const fixed = (attr && attr !== 'mixed') ? attr : null;

  for (let i = 0; i < count; i++) {
    const type = fixed || PARTICLE_TYPES[Math.floor(Math.random() * PARTICLE_TYPES.length)];
    const p = document.createElement('span');
    p.className = 'particle particle-' + type;

    // 形状尺寸（各类型在 CSS 里定义基础尺寸，这里做随机微调）
    let w, h, opacity;
    if (type === 'gold') {
      w = Math.random() * 6 + 5; h = w * (0.6 + Math.random() * 0.3); opacity = Math.random() * 0.3 + 0.25;
    } else if (type === 'silk') {
      w = Math.random() * 2 + 1.5; h = Math.random() * 26 + 18; opacity = Math.random() * 0.28 + 0.18;
    } else if (type === 'paper') {
      w = Math.random() * 7 + 6; h = w * (0.7 + Math.random() * 0.5); opacity = Math.random() * 0.3 + 0.22;
    } else {
      w = Math.random() * 9 + 8; h = w * (0.55 + Math.random() * 0.2); opacity = Math.random() * 0.26 + 0.16;
    }

    // 均匀网格分布：把画面横向切成网格，每个粒子占一格再轻微抖动，不再随机扎堆
    const cols = Math.ceil(Math.sqrt(count * 1.7));
    const cell = 100 / cols;
    const col = i % cols;
    const left = (col + 0.5 + (Math.random() - 0.5) * 0.72) * cell;
    const duration = Math.random() * 10 + 20;      // 20-30s 慢飘
    // 负延迟：页面一打开粒子就均匀铺满整屏，不会全挤在顶部
    const delay = -((i / count) * duration) - Math.random() * 3;
    const sway = Math.round(Math.random() * 80 - 40);
    const spin = Math.round(Math.random() * 500 - 250);
    const rotate = Math.round(Math.random() * 360);

    p.style.width = w + 'px';
    p.style.height = h + 'px';
    p.style.left = left + '%';
    p.style.animationDuration = duration + 's';
    p.style.animationDelay = delay + 's';
    p.style.opacity = opacity;
    p.style.setProperty('--sway', sway + 'px');
    p.style.setProperty('--spin', spin + 'deg');
    p.style.setProperty('--rotate', rotate + 'deg');

    layer.appendChild(p);
  }
}

// ---------- 2. 移动端菜单 ----------
function initMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });
    // 点击链接后关闭菜单
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }
}

// ---------- 3. 当前页导航高亮 ----------
function initActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === current) a.classList.add('active');
  });
}

// ---------- 4. 滚动渐显 ----------
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(item => observer.observe(item));
}

// ---------- 5. 返回顶部 ----------
function initBackTop() {
  const btn = document.querySelector('.back-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) btn.classList.add('show');
    else btn.classList.remove('show');
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ---------- 6. 翻转卡 ----------
function initFlipCards() {
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
    });
  });
}

// ---------- 7. 可点击分类标签 ----------
// 所有带 data-tip 的标签：点击展开说明气泡，互斥，点击别处收起
function initClickTags() {
  const tags = document.querySelectorAll('[data-tip]');
  if (!tags.length) return;

  // 为每个标签注入气泡节点（title 属性移除，避免与悬停重复）
  tags.forEach(tag => {
    const tip = tag.getAttribute('data-tip');
    if (!tip) return;
    tag.removeAttribute('title');
    if (getComputedStyle(tag).position === 'static') tag.style.position = 'relative';
    tag.style.cursor = 'pointer';
    const bubble = document.createElement('span');
    bubble.className = 'tag-tip-bubble';
    bubble.textContent = tip;
    tag.appendChild(bubble);
  });

  document.addEventListener('click', (e) => {
    const tag = e.target.closest('[data-tip]');
    const wasOpen = tag ? tag.classList.contains('open') : false;
    // 先收起所有
    tags.forEach(t => t.classList.remove('open'));
    // 点的是标签且原本未展开 → 展开它（原本已展开则这次是收起）
    if (tag && !wasOpen) {
      e.stopPropagation();
      tag.classList.add('open');
    }
  });
}

// ---------- 照片位：图片存在则自动铺底，并移除占位提示 ----------
// 用法：给元素加 data-photo="images/xxx.jpg"，把图片放进 images/ 即可
function initPhotoFrames() {
  document.querySelectorAll('[data-photo]').forEach(slot => {
    const src = slot.getAttribute('data-photo');
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      slot.style.backgroundImage = `url("${src}")`;
      slot.style.backgroundSize = slot.getAttribute('data-photo-fit') === 'contain' ? 'contain' : 'cover';
      slot.style.backgroundRepeat = 'no-repeat';
      slot.style.backgroundPosition = 'center';
      slot.classList.remove('is-empty'); // 贴了照片就去掉占位字样
    };
    img.src = src;
    // 图片不存在时静默失败，保留雅致占位底纹，不报错
  });
}

// ---------- 页面加载完成后统一初始化 ----------
document.addEventListener('DOMContentLoaded', () => {
  initPhotoFrames();
  initClickTags();
  initMenu();
  initActiveNav();
  initReveal();
  initBackTop();
  initFlipCards();

  // 各页的光尘层：存在 .dust-layer 就填充
  document.querySelectorAll('.dust-layer').forEach(layer => {
    const count = parseInt(layer.dataset.count) || 25;
    createDust(layer, count);
  });
});
