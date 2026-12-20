/* ============================================
   图文长廊照片：按原图比例铺满（去色边）+ 点击灯箱放大
   通用脚本，靛蓝 / 朱红等详情页均可引用
   ============================================ */
(function () {
  'use strict';

  var items = [];
  var box = null;
  var current = 0;

  // 去掉 data-photo 里的防缓存版本号，取真实图片路径
  function cleanSrc(raw) {
    return (raw || '').trim();
  }

  function buildLightbox() {
    var css = document.createElement('style');
    css.id = 'storyLightboxCSS';
    css.textContent = [
      '#storyLightbox{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:rgba(12,18,26,.94);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}',
      '#storyLightbox.open{display:flex;}',
      '#storyLightbox .lb-img{max-width:92vw;max-height:88vh;width:auto;height:auto;object-fit:contain;border-radius:6px;box-shadow:0 24px 80px rgba(0,0,0,.65);}',
      '#storyLightbox .lb-close,#storyLightbox .lb-nav{position:absolute;border:1px solid rgba(255,255,255,.55);border-radius:50%;color:#fff;background:rgba(255,255,255,.09);cursor:pointer;user-select:none;transition:background .2s ease,transform .2s ease;}',
      '#storyLightbox .lb-close:hover,#storyLightbox .lb-nav:hover{background:rgba(255,255,255,.22);}',
      '#storyLightbox .lb-close{top:22px;right:28px;width:46px;height:46px;font-size:26px;line-height:42px;text-align:center;}',
      '#storyLightbox .lb-nav{top:50%;transform:translateY(-50%);width:52px;height:52px;font-size:30px;line-height:48px;text-align:center;}',
      '#storyLightbox .lb-nav:hover{transform:translateY(-50%) scale(1.08);}',
      '#storyLightbox .lb-prev{left:26px;}',
      '#storyLightbox .lb-next{right:26px;}',
      '#storyLightbox .lb-count{position:absolute;bottom:20px;left:0;width:100%;text-align:center;color:rgba(255,255,255,.85);font-size:13px;letter-spacing:3px;}',
      '#storyLightbox .lb-tip{position:absolute;top:26px;left:28px;color:rgba(255,255,255,.7);font-size:12px;letter-spacing:2px;}',
      'body.lb-lock{overflow:hidden;}'
    ].join('\n');
    document.head.appendChild(css);

    box = document.createElement('div');
    box.id = 'storyLightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', '图片放大预览');
    box.innerHTML =
      '<span class="lb-tip">点击空白处或按 Esc 关闭 · ← → 切换</span>' +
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
    box.querySelector('.lb-img').src = items[current].src;
    box.querySelector('.lb-count').textContent = (current + 1) + ' / ' + items.length;
  }

  function open(i) {
    if (!box) buildLightbox();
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
    var slots = Array.prototype.slice.call(document.querySelectorAll('.story-photo'));
    if (!slots.length) return;

    slots.forEach(function (slot) {
      var src = cleanSrc(slot.getAttribute('data-photo'));
      if (!src) return;

      // 移除固定比例与主题色底，改为按图片真实比例铺满，杜绝色边
      slot.classList.remove('is-empty');
      slot.style.backgroundImage = 'none';
      slot.style.backgroundColor = 'transparent';
      slot.style.aspectRatio = 'auto';
      slot.style.height = 'auto';
      slot.style.backgroundSize = 'auto';
      slot.style.overflow = 'hidden';
      slot.style.cursor = 'zoom-in';

      var hint = slot.querySelector('.photo-hint');
      if (hint) hint.parentNode.removeChild(hint);

      var img = document.createElement('img');
      img.className = 'story-img';
      img.src = src;
      img.alt = slot.getAttribute('data-alt') || '图文长廊照片';
      img.style.cssText = 'display:block;width:100%;height:auto;border-radius:12px;';
      slot.appendChild(img);

      var idx = items.length;
      items.push({ src: src, slot: slot });
      slot.addEventListener('click', function () { open(idx); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepare);
  } else {
    prepare();
  }
})();
