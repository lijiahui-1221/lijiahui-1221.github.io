/* 首页「手艺影像」四张照片卡：点击翻面看介绍 */
(function () {
  'use strict';

  function init() {
    var cards = document.querySelectorAll('.craft-flip-card');
    if (!cards.length) return;

    Array.prototype.forEach.call(cards, function (card) {
      if (card.dataset.flipBound) return;
      card.dataset.flipBound = '1';

      card.addEventListener('click', function () {
        card.classList.toggle('is-flipped');
      });

      // 键盘可达：回车或空格也能翻面
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.classList.toggle('is-flipped');
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
