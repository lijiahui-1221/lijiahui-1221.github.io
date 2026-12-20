/* ============================================
   Coverflow 3D 立体轮播 - 详情页用
   中间大图完整，左右渐小渐暗往后退
   支持：自动播放 / 箭头 / 圆点 / 键盘 / 触摸
   ============================================ */

function initCoverflow(container) {
  if (!container) return;
  const slides = container.querySelectorAll('.cover-item');
  const wrap = container.parentElement;
  const prevBtn = wrap.querySelector('.cover-prev');
  const nextBtn = wrap.querySelector('.cover-next');
  const counter = wrap.querySelector('.cover-counter');
  const dotsBox = wrap.querySelector('.cover-dots');
  const caption = wrap.querySelector('.cover-caption');

  if (!slides.length) return;

  let current = 0;
  const total = slides.length;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 计算每张相对当前的位置，设置 3D 变换
  function update() {
    slides.forEach((slide, i) => {
      let offset = i - current;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const abs = Math.abs(offset);
      let translateX, translateZ, rotateY, scale, opacity, zIndex;

      if (abs === 0) {
        translateX = 0; translateZ = 120; rotateY = 0; scale = 1; opacity = 1; zIndex = 10;
      } else if (abs === 1) {
        translateX = offset * 62; translateZ = -60; rotateY = offset * -32; scale = 0.82; opacity = 0.85; zIndex = 5;
      } else {
        translateX = offset * 82; translateZ = -160; rotateY = offset * -38; scale = 0.68; opacity = 0.45; zIndex = 1;
      }

      slide.style.transform = `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      slide.style.opacity = opacity;
      slide.style.zIndex = zIndex;
      slide.classList.toggle('is-current', abs === 0);
    });

    if (counter) counter.textContent = `${current + 1} / ${total}`;
    if (dotsBox) {
      dotsBox.querySelectorAll('span').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    // 轮播详细文字说明：读取当前卡的 data-desc / data-detail，淡入淡出
    if (caption) {
      const active = slides[current];
      const title = active.querySelector('.cn')?.textContent || '';
      const en = active.querySelector('.en')?.textContent || '';
      const desc = active.dataset.desc || '';
      const detail = active.dataset.detail || '';
      caption.classList.remove('show');
      setTimeout(() => {
        caption.innerHTML = `
          <div class="cc-head"><span class="cc-num">${String(current + 1).padStart(2, '0')}</span>
            <span class="cc-title">${title}</span><span class="cc-en">${en}</span></div>
          <p class="cc-desc">${desc}</p>
          ${detail ? `<p class="cc-detail">${detail}</p>` : ''}`;
        caption.classList.add('show');
      }, 180);
    }
  }

  function next() { current = (current + 1) % total; update(); }
  function prev() { current = (current - 1 + total) % total; update(); }
  function goTo(i) { current = i; update(); }

  // ---------- 自动播放 ----------
  let timer = null;
  const INTERVAL = 3000; // 动画提速：3 秒切换
  function play() {
    if (reduceMotion) return;
    stop();
    timer = setInterval(next, INTERVAL);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  // 鼠标悬停暂停，离开继续（方便仔细看）
  wrap.addEventListener('mouseenter', stop);
  wrap.addEventListener('mouseleave', play);

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); play(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); play(); });

  if (dotsBox) {
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.dataset.index = i;
      dot.addEventListener('click', () => { goTo(i); play(); });
      dotsBox.appendChild(dot);
    }
  }

  // 点击非中间的卡片，转到那张
  slides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (i !== current) { goTo(i); play(); }
    });
  });

  // 键盘左右方向键
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); play(); }
    if (e.key === 'ArrowLeft') { prev(); play(); }
  });

  // 触摸滑动
  let startX = 0;
  container.addEventListener('touchstart', e => { startX = e.touches[0].clientX; stop(); }, { passive: true });
  container.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx > 40) prev();
    else if (dx < -40) next();
    play();
  }, { passive: true });

  update();
  play();
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.coverflow').forEach(initCoverflow);
});
