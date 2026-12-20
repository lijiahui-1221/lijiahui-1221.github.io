/* ============================================
   首页轮播脚本 - 自动播放 + 手动切换 + 小卡片联动
   切换展区时：标语 / 主题色 / 飘落元素 / 背景文案 同步变换
   ============================================ */

(function () {
  const slides = document.querySelectorAll('.hero-slide');
  const cards = document.querySelectorAll('.mini-card');
  const dots = document.querySelectorAll('.hero-dot');
  const slogan = document.getElementById('heroSlogan');
  const enSlogan = document.getElementById('heroSloganEn');
  const kicker = document.getElementById('heroKicker');
  const desc = document.getElementById('heroDesc');
  const hero = document.getElementById('hero');

  if (!slides.length) return;

  // 每个展区的完整文案：标语（中/英）、眉题、描述、飘落元素、主题色
  const SCENES = [
    {
      slogan: '非遗，是从手上长出来的',
      en: 'Heritage grows from the hands',
      kicker: '国家级非遗 · 五色手作',
      desc: '蓝靛在布上呼吸，红纸在剪下生花，绒丝在指尖立起。这里是八项国家级非物质文化遗产——请随手拾起一种颜色，走进它背后的故事。',
      particle: 'silk',
      theme: 'theme-indigo'
    },
    {
      slogan: '一剪一世界，一脸一人生',
      en: 'One cut, a world; one mask, a life',
      kicker: '非遗 · 剪纸与京剧',
      desc: '红纸对折，下刀前有取舍；脸谱上色，性格写在眉眼。剪刀与粉墨，都是列入非遗名录的手艺——把心里的人物，剪给人看。',
      particle: 'paper',
      theme: 'theme-vermilion'
    },
    {
      slogan: '丝丝入扣，团团如月',
      en: 'Thread by thread, round as the moon',
      kicker: '非遗 · 绒花绣扇',
      desc: '蚕丝劈到三十二根，猫的眼睛绣二十八层，圆扇轻遮半面。这些闺阁里的非遗功夫，把柔软做成了花。',
      particle: 'petal',
      theme: 'theme-rouge'
    },
    {
      slogan: '一勺成画，一幕人生',
      kicker: '非遗 · 糖画皮影',
      en: 'A spoon of sugar, a screen of life',
      desc: '一勺糖三秒成形，一方幕布演尽悲欢。手快糖细、手慢糖粗——糖画与皮影这两项非遗，把整台戏的节奏藏进了手腕。',
      particle: 'gold',
      theme: 'theme-flow'
    }
  ];

  let current = 0;
  let timer = null;
  const INTERVAL = 3200; // 动画提速：3.2 秒一切换

  // 切换飘落物类型：清空后按新展区重新生成
  function switchParticle(type) {
    if (!layer || typeof createDust !== 'function') return;
    layer.innerHTML = '';
    layer.setAttribute('data-particle', type);
    createDust(layer, 12);
  }

  const layer = document.querySelector('#hero .dust-layer');

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    cards.forEach((c, i) => c.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    const scene = SCENES[current];
    // 主题色
    SCENES.forEach(t => hero.classList.remove(t.theme));
    hero.classList.add(scene.theme);
    // 飘落物随展区变换
    switchParticle(scene.particle);
    // 文案：淡出→换字→淡入，节奏加快
    if (slogan || desc || kicker) {
      [slogan, enSlogan, desc, kicker].forEach(el => { if (el) el.classList.add('swapping'); });
      setTimeout(() => {
        if (kicker) kicker.textContent = scene.kicker;
        if (slogan) slogan.textContent = scene.slogan;
        if (enSlogan) enSlogan.textContent = scene.en;
        if (desc) desc.textContent = scene.desc;
        [slogan, enSlogan, desc, kicker].forEach(el => { if (el) el.classList.remove('swapping'); });
      }, 180);
    }
  }

  function play() {
    stop();
    timer = setInterval(() => goTo(current + 1), INTERVAL);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => { goTo(parseInt(dot.dataset.index)); play(); });
  });

  cards.forEach(card => {
    card.addEventListener('mouseenter', () => { goTo(parseInt(card.dataset.target)); stop(); });
    card.addEventListener('mouseleave', () => play());
  });

  // 初始化：先按第 0 幕设置飘落物，再开始自动播放
  switchParticle(SCENES[0].particle);
  play();

  // ---------- 要闻分类：切换分类 + 点击展开细读 ----------
  const newsTabs = document.getElementById('newsTabs');
  const newsList = document.getElementById('newsList');
  if (newsTabs && newsList) {
    newsTabs.querySelectorAll('.news-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        newsTabs.querySelectorAll('.news-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const cat = tab.dataset.cat;
        newsList.querySelectorAll('.news-item').forEach(item => {
          item.style.display = (cat === 'all' || item.dataset.cat === cat) ? '' : 'none';
        });
      });
    });
    newsList.querySelectorAll('.news-item').forEach(item => {
      item.addEventListener('click', () => item.classList.toggle('open'));
    });
  }
})();
