/* ============================================
   Coverflow 轮播照片：点击放大灯箱
   靛蓝 / 朱红 / 闺阁 / 流动 四个详情页通用
   点击当前卡片放大；灯箱支持左右切换、Esc / 遮罩 / × 关闭
   ============================================ */
(function () {
  'use strict';

  var box = null;
  var items = [];
  var current = 0;

  function cleanSrc(raw) {
    return (raw || '').replace(/[?&]v=[^&]*/g, '').replace(/[?&]cover=[^&]*/g, '').replace(/&$/, '');
  }

  function build() {
    var css = document.createElement('style');
    css.id = 'coverLightboxCSS';
    css.textContent = [
      '#coverLightbox{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(12,18,26,.94);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}',
      '#coverLightbox.open{display:flex;}',
      '#coverLightbox .lb-img{max-width:88vw;max-height:84vh;width:auto;height:auto;object-fit:contain;border-radius:6px;box-shadow:0 24px 80px rgba(0,0,0,.65);}',
      '#coverLightbox .lb-close,#coverLightbox .lb-nav{position:absolute;border:1px solid rgba(255,255,255,.55);border-radius:50%;color:#fff;background:rgba(255,255,255,.09);cursor:pointer;user-select:none;transition:background .2s ease,transform .2s ease;}',
      '#coverLightbox .lb-close:hover,#coverLightbox .lb-nav:hover{background:rgba(255,255,255,.22);}',
      '#coverLightbox .lb-close{top:22px;right:28px;width:46px;height:46px;font-size:26px;line-height:42px;text-align:center;}',
      '#coverLightbox .lb-nav{top:50%;transform:translateY(-50%);width:52px;height:52px;font-size:30px;line-height:48px;text-align:center;}',
      '#coverLightbox .lb-nav:hover{transform:translateY(-50%) scale(1.08);}',
      '#coverLightbox .lb-prev{left:26px;}',
      '#coverLightbox .lb-next{right:26px;}',
      '#coverLightbox .lb-count{position:absolute;bottom:20px;left:0;width:100%;text-align:center;color:rgba(255,255,255,.85);font-size:13px;letter-spacing:3px;}',
      '#coverLightbox .lb-cap{position:absolute;top:24px;left:0;width:100%;text-align:center;color:rgba(255,255,255,.92);font-size:16px;letter-spacing:3px;}',
      '#coverLightbox .lb-tip{position:absolute;top:52px;left:0;width:100%;text-align:center;color:rgba(255,255,255,.6);font-size:12px;letter-spacing:2px;}',
      'body.lb-lock{overflow:hidden;}',
      '.cover-item{cursor:zoom-in;}'
    ].join('\n');
    document.head.appendChild(css);

    box = document.createElement('div');
    box.id = 'coverLightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', '轮播照片放大预览');
    box.innerHTML =
      '<div class="lb-cap"></div>' +
      '<div class="lb-tip">点击空白处或按 Esc 关闭 · ← → 切换</div>' +
      '<div class="lb-close" title="关闭">×</div>' +
      '<div class="lb-nav lb-prev" title="上一张">‹</div>' +
      '<img class="lb-img" alt="放大预览">' +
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

  function prepare() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.coverflow .cover-item'));
    if (!slides.length) return;
    slides.forEach(function (slide, i) {
      var src = cleanSrc(slide.getAttribute('data-photo'));
      if (!src) return;
      var cn = slide.querySelector('.cn');
      items.push({ src: src, title: cn ? cn.textContent : '' });

      // 当前卡片：点击放大；非当前卡片由 carousel.js 负责转到中间
      slide.addEventListener('click', function () {
        if (slide.classList.contains('is-current')) open(i);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepare);
  } else {
    prepare();
  }
})();
