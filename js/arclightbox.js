/* ============================================
   弧形画廊照片：点击放大灯箱（静态弧形排布，非轮播）
   靛蓝 / 朱红 / 闺阁 / 流动 四个详情页第四板块通用
   点击任一张放大，灯箱显示大图 + 作品名 + 解读文字
   左右切换、Esc / 遮罩 / × 关闭
   ============================================ */
(function () {
  'use strict';

  var box = null;
  var items = [];
  var current = 0;

  function cleanSrc(raw) {
    return (raw || '').trim();
  }

  function build() {
    var css = document.createElement('style');
    css.id = 'arcLightboxCSS';
    css.textContent = [
      '#arcLightbox{position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;background:rgba(12,18,26,.94);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}',
      '#arcLightbox.open{display:flex;}',
      '#arcLightbox .lb-inner{display:flex;flex-direction:column;align-items:center;max-width:92vw;}',
      '#arcLightbox .lb-img{max-width:82vw;max-height:70vh;width:auto;height:auto;object-fit:contain;border-radius:8px;box-shadow:0 24px 80px rgba(0,0,0,.65);}',
      '#arcLightbox .lb-cap{margin-top:18px;color:#fff;font-size:18px;letter-spacing:3px;text-align:center;}',
      '#arcLightbox .lb-story{margin-top:8px;max-width:560px;color:rgba(255,255,255,.78);font-size:13.5px;line-height:1.8;text-align:center;}',
      '#arcLightbox .lb-close,#arcLightbox .lb-nav{position:absolute;border:1px solid rgba(255,255,255,.55);border-radius:50%;color:#fff;background:rgba(255,255,255,.09);cursor:pointer;user-select:none;transition:background .2s ease,transform .2s ease;}',
      '#arcLightbox .lb-close:hover,#arcLightbox .lb-nav:hover{background:rgba(255,255,255,.22);}',
      '#arcLightbox .lb-close{top:22px;right:28px;width:46px;height:46px;font-size:26px;line-height:42px;text-align:center;}',
      '#arcLightbox .lb-nav{top:50%;transform:translateY(-50%);width:52px;height:52px;font-size:30px;line-height:48px;text-align:center;}',
      '#arcLightbox .lb-nav:hover{transform:translateY(-50%) scale(1.08);}',
      '#arcLightbox .lb-prev{left:26px;}',
      '#arcLightbox .lb-next{right:26px;}',
      '#arcLightbox .lb-count{position:absolute;bottom:18px;left:0;width:100%;text-align:center;color:rgba(255,255,255,.75);font-size:13px;letter-spacing:3px;}',
      '#arcLightbox .lb-tip{position:absolute;top:26px;left:28px;color:rgba(255,255,255,.7);font-size:12px;letter-spacing:2px;}',
      'body.lb-lock{overflow:hidden;}'
    ].join('\n');
    document.head.appendChild(css);

    box = document.createElement('div');
    box.id = 'arcLightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', '作品照片放大预览');
    box.innerHTML =
      '<div class="lb-tip">点击空白处或按 Esc 关闭 · ← → 切换</div>' +
      '<div class="lb-close" title="关闭">×</div>' +
      '<div class="lb-nav lb-prev" title="上一张">‹</div>' +
      '<div class="lb-inner">' +
        '<img class="lb-img" alt="放大预览">' +
        '<div class="lb-cap"></div>' +
        '<div class="lb-story"></div>' +
      '</div>' +
      '<div class="lb-nav lb-next" title="下一张">›</div>' +
      '<div class="lb-count"></div>';
    document.body.appendChild(box);

    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
    box.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  function show(i) {
    if (!items.length) return;
    current = (i + items.length) % items.length;
    var it = items[current];
    box.querySelector('.lb-img').src = it.src;
    box.querySelector('.lb-cap').textContent = it.title || '';
    box.querySelector('.lb-story').textContent = it.story || '';
    box.querySelector('.lb-count').textContent = (current + 1) + ' / ' + items.length;
  }

  function open(i) {
    if (!box) build();
    show(i);
    box.classList.add('open');
    document.body.classList.add('lb-lock');
  }

  function close() {
    if (!box) return;
    box.classList.remove('open');
    document.body.classList.remove('lb-lock');
  }

  // 点击时再收集图集：此时图片已加载完成，is-empty 状态准确
  function collectItems() {
    var cards = document.querySelectorAll('.arc-gallery .arc-item');
    var arr = [];
    Array.prototype.forEach.call(cards, function (card) {
      var photo = card.querySelector('.arc-photo');
      if (!photo || photo.classList.contains('is-empty')) return;
      var src = cleanSrc(photo.getAttribute('data-photo'));
      if (!src) return;
      arr.push({
        src: src,
        title: card.getAttribute('data-title') || '',
        story: card.getAttribute('data-story') || ''
      });
    });
    return arr;
  }

  function prepare() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.arc-gallery .arc-item'));
    if (!cards.length) return;

    cards.forEach(function (card) {
      var photo = card.querySelector('.arc-photo');
      var src = photo ? cleanSrc(photo.getAttribute('data-photo')) : '';
      if (!src) return;

      card.addEventListener('click', function () {
        // 空位（未贴图）不响应
        if (photo.classList.contains('is-empty')) return;
        items = collectItems();
        var idx = 0;
        for (var i = 0; i < items.length; i++) {
          if (items[i].src === src) { idx = i; break; }
        }
        open(idx);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepare);
  } else {
    prepare();
  }
})();
