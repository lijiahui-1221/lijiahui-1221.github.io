/* ============================================
   非遗距今计时器（实时走秒）
   年 + 天 + 时 + 分 + 秒，每秒刷新
   只在「发展历史」图文旁使用
   ============================================ */
(function () {
  'use strict';

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function update(el) {
    var year = parseFloat(el.getAttribute('data-year'));
    if (isNaN(year)) return;

    var num = el.querySelector('.ht-num');
    var d = el.querySelector('.ht-d');
    var h = el.querySelector('.ht-h');
    var m = el.querySelector('.ht-m');
    var s = el.querySelector('.ht-s');
    if (!num || !d || !h || !m || !s) return;

    var now = new Date();
    var years = now.getFullYear() - year;

    // 今年已过去的时间：拆成天、时、分、秒
    var elapsed = now.getTime() - new Date(now.getFullYear(), 0, 1).getTime();
    var days = Math.floor(elapsed / 86400000);
    var rem = elapsed % 86400000;
    var hours = Math.floor(rem / 3600000);
    rem = rem % 3600000;
    var minutes = Math.floor(rem / 60000);
    var seconds = Math.floor((rem % 60000) / 1000);

    num.textContent = years;
    d.textContent = days;
    h.textContent = pad(hours);
    m.textContent = pad(minutes);
    s.textContent = pad(seconds);
  }

  function run() {
    var timers = document.querySelectorAll('.heritage-timer');
    if (!timers.length) return;

    function tick() {
      Array.prototype.forEach.call(timers, update);
    }

    tick();
    setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
