/* ============================================
   脸谱谱式墙 - 分页 + 点击放大（灯箱）
   图片：用户提供的 16 张脸谱卡片（face_card_01~16.jpg，自带编号/名称/简介）
   每页 8 张，底部分页保持不变；点卡片弹出大图灯箱，左右切换、Esc 关闭
   ============================================ */

(function () {
  const mount = document.getElementById('faceGallery');
  if (!mount) return;

  // 16 张脸谱：名称 / 类型 / 色彩关键词 / 介绍
  const FACES = [
    { img: 'images/face_card_01.jpg', name: '整脸', color: '红整脸', role: '忠勇刚烈',
      desc: '一色铺底，眉眼勾勒匀称，脑门饱满。整脸是最古老的谱式之一，全脸只以一种颜色为主，只在眉眼处勾出纹路。红色整脸多为忠勇之士，最接近“脸谱”二字的本义。' },
    { img: 'images/face_card_02.jpg', name: '整脸', color: '黑整脸', role: '刚直不阿',
      desc: '一色铺底，眉眼勾勒匀净。黑色整脸留给性格刚正、不苟言笑的人物，一张黑脸几乎不假修饰，靠底色本身说话——越朴素，越见分量。' },
    { img: 'images/face_card_03.jpg', name: '三块瓦脸', color: '蓝三块瓦', role: '英武气势',
      desc: '一色铺底，花三块瓦脸，左右对称。三块瓦以眉、眼、鼻为界，把脸分成三块，是最讲究对称的谱式之一。蓝色明快，多用于性格爽朗、武艺高强的人物。' },
    { img: 'images/face_card_04.jpg', name: '十字门脸', color: '红十字门', role: '忠义凛然',
      desc: '一色铺底，眉眼勾勒，自鼻梁至两颊形成十字。十字门脸由三块瓦演变而来，立柱贯穿额头与鼻梁，横纹连接两眼，结构严整，多见于忠义刚烈的人物。' },
    { img: 'images/face_card_05.jpg', name: '六分脸', color: '黄六分脸', role: '沉稳老练',
      desc: '一色铺底，眉眼勾勒，象征忠勇刚烈。六分脸的特点是眉形上方留白较多、主色占脸约六成，底色往上收，显得人物沉稳持重，常用于年长而有威望的角色。' },
    { img: 'images/face_card_06.jpg', name: '碎花脸', color: '绿碎花脸', role: '勇猛鲁莽',
      desc: '一色铺底，眉眼勾勒，脑门角色。碎花脸在整脸基础上添了许多细碎纹样，色彩繁复、线条跳跃，多给性格粗犷、勇猛甚至带几分鲁莽的人物，一看便知是员猛将。' },
    { img: 'images/face_card_07.jpg', name: '元宝脸', color: '白元宝脸', role: '素净含蓄',
      desc: '一色铺底，眉眼勾勒，象征忠义。元宝脸因眉眼以下形似元宝而得名，几乎不施浓彩，只在眉眼处轻描几笔，留白极多。它不靠颜色抢眼，而靠克制取胜，是脸谱里最含蓄的一种。' },
    { img: 'images/face_card_08.jpg', name: '六分脸', color: '绿六分脸', role: '刚烈勇猛',
      desc: '一色铺底，眉眼勾勒，象征忠勇刚烈。同样是六分脸，换作绿色便添了几分莽撞与野性——颜色一改，人物脾性随之翻篇，这正是脸谱“谱式有定数、谱样无定数”的妙处。' },
    { img: 'images/face_card_09.jpg', name: '歪脸', color: '红歪脸', role: '丑陋凶悍',
      desc: '一色铺底，眉眼勾勒，象征忠勇刚烈。歪脸左右不对称，眉眼歪斜、五官错位，专门用来表现相貌丑陋或性情凶悍的反面人物。对称的脸写君子，不对称的脸写小人。' },
    { img: 'images/face_card_10.jpg', name: '象形脸', color: '猴象形脸', role: '灵动诙谐',
      desc: '一色铺底，眉眼勾勒，脑门角色。象形脸把动物或神兽的形貌画进脸里，最有名的便是孙悟空——一张猴脸，眉眼口鼻皆仿猴相，既点明身份，又添了几分灵动诙谐。' },
    { img: 'images/face_card_11.jpg', name: '神仙脸', color: '金神仙脸', role: '庄严神圣',
      desc: '一色铺底，眉眼勾勒，象征神圣。神仙脸多用金色、银色，描绘神佛仙道。金光满面不怒自威，台上不需开口，一味庄严就压住了全场。' },
    { img: 'images/face_card_12.jpg', name: '神仙脸', color: '僧神仙脸', role: '慈悲威严',
      desc: '一色铺底，眉眼勾勒，象征神圣。神仙脸也不全是金面，僧佛一类常以肉色为底、眉眼细描，浓髯垂胸，慈悲里带着不容冒犯的威严。' },
    { img: 'images/face_card_13.jpg', name: '整脸', color: '肉整脸', role: '忠厚长者',
      desc: '一色铺底，眉眼勾勒，象征忠勇刚烈。以肉色为底的整脸最接近本真面貌，只略加勾勒，多用于忠厚长者或正面人物，讲的是“不饰之饰”。' },
    { img: 'images/face_card_14.jpg', name: '太监脸', color: '白太监脸', role: '阴柔狡黠',
      desc: '一色铺底，眉眼勾勒，脑门角色。太监脸多为白色，眉眼细长、颧骨处略施红晕，五官收紧，透出一股阴柔与算计，是行当脸谱里极有辨识度的一类。' },
    { img: 'images/face_card_15.jpg', name: '小妖脸', color: '绿小妖脸', role: '狰狞怪诞',
      desc: '一色铺底，眉眼勾勒，象征忠勇刚烈。小妖脸专画精怪妖魔，色彩浓烈、獠牙外露、纹样繁乱，越是狰狞怪诞，越能让人一眼分出人妖两界。' },
    { img: 'images/face_card_16.jpg', name: '英雄脸 / 破脸', color: '双色破脸', role: '两军对阵',
      desc: '英雄脸、破脸多画于武戏中的将官与反面武将，两军对垒时各勾一面。破脸技法大胆，色彩对比强烈，把战阵的紧张与人物的悍勇，直接写在了脸上。' }
  ];

  const PER_PAGE = 8;
  let page = 0;
  const total = Math.ceil(FACES.length / PER_PAGE);

  const gallery = document.getElementById('faceGallery');
  const pager = document.getElementById('facePager');
  if (!gallery || !pager) return;

  // ---------- 灯箱样式（注入，避免改动全局 CSS / 缓存） ----------
  const LB_CSS = `
    .face-lightbox{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;
      background:rgba(28,18,16,.86);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);padding:24px;}
    .face-lightbox.show{display:flex;animation:flbIn .28s ease;}
    @keyframes flbIn{from{opacity:0}to{opacity:1}}
    .flb-inner{position:relative;display:flex;gap:28px;align-items:center;max-width:1000px;width:100%;
      background:#FBF3F0;border:1px solid rgba(160,60,50,.28);border-radius:14px;padding:26px;
      box-shadow:0 30px 80px rgba(0,0,0,.45);}
    .flb-img{flex:0 0 auto;width:min(46vw,400px);height:min(74vh,560px);border-radius:10px;
      background-size:contain;background-position:center;background-repeat:no-repeat;background-color:#fff;}
    .flb-info{flex:1;min-width:0;color:#4A2B24;}
    .flb-count{font-size:12px;letter-spacing:2px;color:#A05040;margin-bottom:10px;}
    .flb-name{font-family:var(--font-title);font-size:30px;letter-spacing:3px;margin:0 0 6px;color:#8E2F25;}
    .flb-role{display:inline-block;font-size:13px;letter-spacing:2px;color:#fff;background:#A64034;
      padding:4px 14px;border-radius:16px;margin-bottom:18px;}
    .flb-desc{font-size:15px;line-height:2.05;margin:0;text-align:justify;}
    .flb-close{position:absolute;top:12px;right:14px;width:34px;height:34px;border:none;border-radius:50%;
      background:rgba(142,47,37,.12);color:#8E2F25;font-size:22px;line-height:1;cursor:pointer;transition:.2s;}
    .flb-close:hover{background:#8E2F25;color:#fff;}
    .flb-nav{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:56px;border:none;
      background:rgba(142,47,37,.14);color:#8E2F25;font-size:26px;cursor:pointer;border-radius:8px;transition:.2s;}
    .flb-nav:hover{background:#8E2F25;color:#fff;}
    .flb-prev{left:-2px;} .flb-next{right:-2px;}
    @media(max-width:760px){
      .flb-inner{flex-direction:column;gap:14px;padding:18px 14px;}
      .flb-img{width:min(80vw,320px);height:min(52vh,380px);}
      .flb-name{font-size:23px;} .flb-desc{font-size:13.5px;line-height:1.9;}
      .flb-nav{width:34px;height:46px;font-size:22px;}
    }`;
  const styleEl = document.createElement('style');
  styleEl.textContent = LB_CSS;
  document.head.appendChild(styleEl);

  // 灯箱 DOM
  const lb = document.createElement('div');
  lb.className = 'face-lightbox';
  lb.innerHTML = `
    <div class="flb-inner">
      <button class="flb-close" aria-label="关闭">×</button>
      <button class="flb-nav flb-prev" aria-label="上一张">‹</button>
      <div class="flb-img"></div>
      <div class="flb-info">
        <div class="flb-count"></div>
        <h3 class="flb-name"></h3>
        <span class="flb-role"></span>
        <p class="flb-desc"></p>
      </div>
      <button class="flb-nav flb-next" aria-label="下一张">›</button>
    </div>`;
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('.flb-img');
  const lbCount = lb.querySelector('.flb-count');
  const lbName = lb.querySelector('.flb-name');
  const lbRole = lb.querySelector('.flb-role');
  const lbDesc = lb.querySelector('.flb-desc');

  let lbIndex = 0;
  function showLb(i) {
    lbIndex = (i + FACES.length) % FACES.length;
    const f = FACES[lbIndex];
    lbImg.style.backgroundImage = `url('${f.img}')`;
    lbCount.textContent = `第 ${lbIndex + 1} 张 / 共 ${FACES.length} 张`;
    lbName.textContent = `${f.name} · ${f.color}`;
    lbRole.textContent = f.role;
    lbDesc.textContent = f.desc;
    lb.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('show');
    document.body.style.overflow = '';
  }

  lb.querySelector('.flb-close').addEventListener('click', closeLb);
  lb.querySelector('.flb-prev').addEventListener('click', e => { e.stopPropagation(); showLb(lbIndex - 1); });
  lb.querySelector('.flb-next').addEventListener('click', e => { e.stopPropagation(); showLb(lbIndex + 1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('flb-inner')) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('show')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
  });

  // ---------- 卡片渲染（点击放大，不再翻转） ----------
  function renderCards() {
    const start = page * PER_PAGE;
    const list = FACES.slice(start, start + PER_PAGE);
    gallery.innerHTML = list.map((f, i) => `
      <div class="face-card" data-face data-index="${start + i}" title="点击放大查看">
        <div class="face-inner">
          <div class="face-side face-front">
            <div class="face-illus is-photo" style="background-image:url('${f.img}')"></div>
          </div>
        </div>
      </div>`).join('');
    // 点击卡片 -> 打开灯箱大图
    gallery.querySelectorAll('[data-face]').forEach(card => {
      card.addEventListener('click', () => showLb(Number(card.getAttribute('data-index'))));
    });
  }

  function renderPager() {
    let html = `<button class="fp-btn" data-go="prev" ${page === 0 ? 'disabled' : ''}>‹ 上一页</button>`;
    for (let i = 0; i < total; i++) {
      html += `<button class="fp-num ${i === page ? 'active' : ''}" data-go="${i}">${i + 1}</button>`;
    }
    html += `<button class="fp-btn" data-go="next" ${page === total - 1 ? 'disabled' : ''}>下一页 ›</button>`;
    html += `<span class="fp-count">${page + 1} / ${total} 页</span>`;
    pager.innerHTML = html;
  }

  function go(target) {
    if (target === 'prev') page = Math.max(0, page - 1);
    else if (target === 'next') page = Math.min(total - 1, page + 1);
    else page = Number(target);
    renderCards();
    renderPager();
  }

  pager.addEventListener('click', e => {
    const btn = e.target.closest('[data-go]');
    if (btn && !btn.disabled) go(btn.getAttribute('data-go'));
  });

  renderCards();
  renderPager();
})();
