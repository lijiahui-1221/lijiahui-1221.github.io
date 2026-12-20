/* 视频小窗 / 画中画 / 全屏 —— 适用于所有 .video-player */
(function () {
  'use strict';

  var STYLE_ID = 'vp-pip-style';
  if (!document.getElementById(STYLE_ID)) {
    var css = ''
      + '.vp-wrap{position:relative;}'
      + '.vp-tools{position:absolute;top:10px;right:10px;display:flex;gap:6px;z-index:6;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .25s;}'
      + '.vp-wrap:hover .vp-tools,.vp-tools:focus-within{opacity:1;transform:none;}'
      + '.vp-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border-radius:9px;'
      + 'border:1px solid rgba(255,255,255,.55);background:rgba(30,30,28,.62);color:#fff;cursor:pointer;'
      + 'backdrop-filter:blur(3px);transition:background .2s,transform .2s;font-size:0;}'
      + '.vp-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;}'
      + '.vp-btn:hover{background:rgba(168,86,107,.92);transform:translateY(-2px);}'
      + '.vp-btn.is-on{background:rgba(168,86,107,.95);}'
      + '.vp-ph{display:none;align-items:center;justify-content:center;text-align:center;'
      + 'min-height:220px;aspect-ratio:16/9;border:1px dashed rgba(58,58,54,.3);border-radius:10px;'
      + 'background:rgba(255,255,255,.42);color:var(--ink-light,#8a8175);font-size:13px;line-height:1.9;padding:20px;}'
      + '.vp-ph b{display:block;font-family:var(--font-title,serif);font-size:16px;color:var(--theme,#A8566B);margin-bottom:4px;}'
      + '.vp-ph .vp-back{display:inline-block;margin-top:8px;padding:5px 16px;border:1px solid var(--theme,#A8566B);'
      + 'border-radius:999px;color:var(--theme,#A8566B);cursor:pointer;}'
      + '.vp-wrap.is-floating .vp-ph{display:flex;}'
      + '.vp-wrap.is-floating .vp-tools{display:none;}'
      + '.vp-float{position:fixed;z-index:9999;width:400px;max-width:92vw;'
      + 'border-radius:12px;overflow:hidden;box-shadow:0 18px 48px rgba(20,18,16,.42);'
      + 'background:#14283a;display:none;border:2px solid rgba(255,255,255,.5);}'
      + '.vp-float.show{display:block;}'
      + '.vp-float .vp-bar{display:flex;align-items:center;gap:8px;height:34px;padding:0 8px 0 12px;'
      + 'background:rgba(30,30,28,.86);color:#fff;cursor:move;user-select:none;}'
      + '.vp-float .vp-bar .vp-title{flex:1;font-family:var(--font-title,serif);font-size:12px;letter-spacing:1px;'
      + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '.vp-float .vp-bar .vp-mini{width:24px;height:24px;padding:0;border:0;border-radius:6px;'
      + 'background:rgba(255,255,255,.14);color:#fff;cursor:pointer;font-size:14px;line-height:1;}'
      + '.vp-float .vp-bar .vp-mini:hover{background:rgba(168,86,107,.95);}'
      + '.vp-float video{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:0;}'
      + '@media(max-width:600px){.vp-float{width:92vw;}}';
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);
  }

  var ICON = {
    pip: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><rect x="12" y="11" width="8" height="5" rx="1"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    float: '<svg viewBox="0 0 24 24"><path d="M3 5h18v11H3z"/><path d="M8 20h8"/></svg>'
  };

  var floatWin = null;   // 当前浮窗容器
  var floatVideo = null; // 被浮窗化的视频
  var floatOrigin = null;// 原包裹层
  var activeBtn = null;  // 触发浮窗的按钮
  var drag = null;

  function ensureFloat() {
    if (floatWin) return floatWin;
    var f = document.createElement('div');
    f.className = 'vp-float';
    f.innerHTML = '<div class="vp-bar"><span class="vp-title">手艺讲解 · 小窗播放</span>'
      + '<button class="vp-mini" type="button" data-act="pip" title="浏览器画中画">画中画</button>'
      + '<button class="vp-mini" type="button" data-act="close" title="还原到页面">×</button></div>';
    document.body.appendChild(f);
    floatWin = f;

    f.querySelector('[data-act="close"]').addEventListener('click', closeFloat);
    f.querySelector('[data-act="pip"]').addEventListener('click', function () {
      if (floatVideo && document.pictureInPictureEnabled && floatVideo.requestPictureInPicture) {
        floatVideo.requestPictureInPicture().catch(function () {});
      }
    });

    var bar = f.querySelector('.vp-bar');
    bar.addEventListener('mousedown', function (e) {
      if (e.target.tagName === 'BUTTON') return;
      var r = f.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      e.preventDefault();
    });
    bar.addEventListener('touchstart', function (e) {
      if (e.target.tagName === 'BUTTON') return;
      var r = f.getBoundingClientRect();
      var t = e.touches[0];
      drag = { dx: t.clientX - r.left, dy: t.clientY - r.top };
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchUp);
    }, { passive: true });
    return f;
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(v, max)); }
  function place(x, y) {
    var w = floatWin.offsetWidth || 400;
    var h = floatWin.offsetHeight || 260;
    floatWin.style.left = clamp(x, 4, window.innerWidth - w - 4) + 'px';
    floatWin.style.top = clamp(y, 4, window.innerHeight - h - 4) + 'px';
  }
  function onMove(e) { if (drag) place(e.clientX - drag.dx, e.clientY - drag.dy); }
  function onUp() { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); drag = null; }
  function onTouchMove(e) { if (drag) { e.preventDefault(); place(e.touches[0].clientX - drag.dx, e.touches[0].clientY - drag.dy); } }
  function onTouchUp() { document.removeEventListener('touchmove', onTouchMove); document.removeEventListener('touchend', onTouchUp); drag = null; }

  function openFloat(video, wrap, btn) {
    if (floatVideo && floatVideo !== video) closeFloat();
    if (floatVideo === video) { closeFloat(); return; }

    var f = ensureFloat();
    floatOrigin = wrap;
    floatVideo = video;
    activeBtn = btn;

    f.appendChild(video);
    wrap.classList.add('is-floating');
    f.classList.add('show');
    if (btn) btn.classList.add('is-on');

    var w = f.offsetWidth || 400;
    place(window.innerWidth - w - 24, 88);
    if (video.play) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function closeFloat() {
    if (!floatVideo) return;
    var video = floatVideo, wrap = floatOrigin;
    if (video.requestPictureInPicture && document.pictureInPictureElement === video) {
      document.exitPictureInPicture().catch(function () {});
    }
    wrap.appendChild(video);
    wrap.classList.remove('is-floating');
    if (floatWin) floatWin.classList.remove('show');
    if (activeBtn) activeBtn.classList.remove('is-on');
    floatVideo = null; floatOrigin = null; activeBtn = null;
  }

  window.addEventListener('resize', function () {
    if (floatWin && floatWin.classList.contains('show')) {
      var w = floatWin.offsetWidth, h = floatWin.offsetHeight;
      place(clamp(parseFloat(floatWin.style.left) || 0, 4, window.innerWidth - w - 4),
            clamp(parseFloat(floatWin.style.top) || 0, 4, window.innerHeight - h - 4));
    }
  });

  function init() {
    var videos = document.querySelectorAll('video.video-player');
    if (!videos.length) return;

    Array.prototype.forEach.call(videos, function (video) {
      if (video.closest('.vp-wrap')) return;

      var wrap = document.createElement('div');
      wrap.className = 'vp-wrap';
      video.parentNode.insertBefore(wrap, video);
      wrap.appendChild(video);

      var ph = document.createElement('div');
      ph.className = 'vp-ph';
      ph.innerHTML = '<div><b>视频正在小窗播放</b>边看视频边浏览页面<br>拖动小窗可移动位置'
        + '<br><span class="vp-back">还原到页面</span></div>';
      wrap.appendChild(ph);
      ph.querySelector('.vp-back').addEventListener('click', closeFloat);

      var tools = document.createElement('div');
      tools.className = 'vp-tools';
      tools.innerHTML = '<button class="vp-btn" type="button" data-act="float" title="小窗播放">' + ICON.float + '</button>'
        + '<button class="vp-btn" type="button" data-act="pip" title="浏览器画中画">' + ICON.pip + '</button>'
        + '<button class="vp-btn" type="button" data-act="full" title="全屏观看">' + ICON.full + '</button>';
      wrap.appendChild(tools);

      tools.querySelector('[data-act="float"]').addEventListener('click', function () {
        openFloat(video, wrap, this);
      });
      tools.querySelector('[data-act="pip"]').addEventListener('click', function () {
        if (document.pictureInPictureEnabled && video.requestPictureInPicture) {
          video.requestPictureInPicture().catch(function () {});
        } else {
          openFloat(video, wrap, null);
        }
      });
      tools.querySelector('[data-act="full"]').addEventListener('click', function () {
        if (video.requestFullscreen) {
          video.requestFullscreen().catch(function () {});
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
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
