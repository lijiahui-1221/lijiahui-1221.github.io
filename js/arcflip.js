/* ============================================
   弧形画廊照片：点击翻面（静态弧形排布，非轮播）
   靛蓝 / 朱红 / 闺阁 / 流动 四个详情页第四板块通用
   正面为照片，背面为作品解读（取自 data-story），点击翻转
   ============================================ */
(function () {
  'use strict';

  function prepare() {
    var cards = document.querySelectorAll('.arc-gallery .arc-item');
    if (!cards.length) return;

    Array.prototype.forEach.call(cards, function (card) {
      var title = card.getAttribute('data-title') || '';
      var story = card.getAttribute('data-story') || '';

      // 已经处理过则跳过（防止重复绑定）
      if (card.querySelector('.arc-flip-inner')) return;

      var photo = card.querySelector('.arc-photo');
      var name = card.querySelector('.arc-name');

      var inner = document.createElement('div');
      inner.className = 'arc-flip-inner';

      var front = document.createElement('div');
      front.className = 'arc-flip-face arc-flip-front';
      if (photo) front.appendChild(photo);
      if (name) front.appendChild(name);

      var back = document.createElement('div');
      back.className = 'arc-flip-face arc-flip-back';
      var backTitle = document.createElement('h4');
      backTitle.className = 'arc-back-title';
      backTitle.textContent = title;
      var backText = document.createElement('p');
      backText.className = 'arc-back-text';
      backText.textContent = story;
      var backHint = document.createElement('span');
      backHint.className = 'arc-back-hint';
      backHint.textContent = '点击翻回正面 ↺';
      back.appendChild(backTitle);
      back.appendChild(backText);
      back.appendChild(backHint);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);

      card.addEventListener('click', function () {
        card.classList.toggle('is-flipped');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepare);
  } else {
    prepare();
  }
})();
