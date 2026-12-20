/* ============================================
   飘屏祝福留言墙 · 聚拢入场 + 椭圆轨道旋转
   气泡从四面八方飞入 → 渐显聚焦 → 闪一下 → 椭圆旋转
   ============================================ */
(function () {
  'use strict';

  var messages = [
    '布上留白，是手艺人对蓝的温柔',
    '一针一线扎结，染出天下无双的蓝',
    '剪刀游走红纸，剪出千年好时节',
    '红纸方寸间，藏着中国人的喜庆',
    '脸谱一笔一画，写尽忠奸善恶',
    '粉墨登场，一台戏唱尽人间悲欢',
    '蚕丝劈作十六缕，绣出猫眼里的光',
    '绒花以丝为骨，戴上便是整个春天',
    '双面绣，正反皆成画，针脚了无痕',
    '团扇圆如明月，轻摇间风雅自来',
    '一勺糖游走石板，画出甜的形状',
    '糖画三秒成龙，手稳心快是功夫',
    '皮影千刀镂刻，灯影里活过来',
    '一盏灯一方幕，演尽千年故事',
    '手上的温度，机器永远学不会',
    '非遗不是旧物，是活着的手艺',
    '每一道纹样，都是时间的笔迹',
    '慢工出细活，指尖自有乾坤',
    '老手艺新模样，传统也在生长',
    '一针一线，绣的是日子传的是心',
    '留住手艺，就留住一段人间烟火',
    '匠人手里的分寸，是岁月教出来的',
    '颜色从手上长出，花纹从心里开',
    '八门手艺八种颜色，一样的用心'
  ];

  var avatars = ['蓝', '剪', '戏', '绒', '绣', '扇', '糖', '影', '匠', '艺', '染', '刻', '唱', '纹', '承', '传', '守', '新', '手', '心', '火', '脉', '色', '工'];
  var palette = ['#3a5f80', '#a8352b', '#b07a3c', '#7a5a86', '#4f7a63', '#9c5a5a', '#8a6a4a', '#5a6a86'];

  var stage = document.getElementById('wallStage');
  if (!stage) return;

  var ORBITS = [
    { rx: 0.44, ry: 0.34, speed: 0.00011 },
    { rx: 0.31, ry: 0.24, speed: -0.00016 },
    { rx: 0.18, ry: 0.14, speed: 0.00022 }
  ];
  var PER = 8;
  var INTRO_DUR = 2200;
  var STAGGER = 60;

  function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }

  var bubbles = messages.map(function (msg, i) {
    var bubble = document.createElement('div');
    bubble.className = 'wall-bubble';

    var avatar = document.createElement('span');
    avatar.className = 'wall-avatar';
    avatar.textContent = avatars[i % avatars.length];
    avatar.style.background = palette[i % palette.length];

    var text = document.createElement('span');
    text.className = 'wall-text';
    text.textContent = msg;

    bubble.appendChild(avatar);
    bubble.appendChild(text);
    bubble.style.opacity = '0';
    stage.appendChild(bubble);

    var orbit = Math.floor(i / PER) % ORBITS.length;
    return {
      el: bubble,
      angle: (i % PER) / PER * Math.PI * 2 + Math.random() * 0.2,
      orbit: ORBITS[orbit],
      dir: (i / messages.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.6,
      delay: i * STAGGER + Math.random() * 180,
      startScale: 0.45 + Math.random() * 0.3,
      introRot: (Math.random() - 0.5) * 200,
      baseRot: Math.random() * 10 - 5,
      phase: Math.random() * Math.PI * 2
    };
  });

  var startTime = null;
  function frame() {
    if (startTime === null) startTime = Date.now();
    var t = Date.now() - startTime;
    var W = stage.clientWidth;
    var H = stage.clientHeight;

    bubbles.forEach(function (b) {
      var o = b.orbit;
      var bw = b.el.offsetWidth;
      var bh = b.el.offsetHeight;
      var orbitAngle = b.angle + t * o.speed;
      var tx = W / 2 + W * o.rx * Math.cos(orbitAngle) - bw / 2;
      var ty = H / 2 + H * o.ry * Math.sin(orbitAngle) - bh / 2;
      var sx = W / 2 + Math.cos(b.dir) * W - bw / 2;
      var sy = H / 2 + Math.sin(b.dir) * H - bh / 2;

      var local = t - b.delay;
      var x, y, opacity, blur, scale, rot, bright;

      if (local < 0) {
        x = sx; y = sy;
        opacity = 0; blur = 14; scale = b.startScale;
        rot = b.introRot; bright = 1;
      } else if (local < INTRO_DUR) {
        var p = local / INTRO_DUR;
        var e = easeOutCubic(p);
        x = sx + (tx - sx) * e;
        y = sy + (ty - sy) * e;
        opacity = Math.min(1, p * 2.5);
        blur = Math.max(0, 14 * (1 - e));
        scale = b.startScale + (1 - b.startScale) * e;
        rot = b.introRot + (b.baseRot - b.introRot) * e;
        bright = (p > 0.82 && p < 1) ? 1 + Math.sin((p - 0.82) / 0.18 * Math.PI) * 0.8 : 1;
      } else {
        x = tx; y = ty;
        opacity = 1; blur = 0; scale = 1;
        rot = b.baseRot + Math.sin(t / 1800 + b.phase) * 3;
        bright = 1;
      }

      x = Math.max(8, Math.min(W - bw - 8, x));
      y = Math.max(8, Math.min(H - bh - 8, y));
      b.el.style.left = Math.round(x) + 'px';
      b.el.style.top = Math.round(y) + 'px';
      b.el.style.opacity = opacity;
      b.el.style.filter = 'blur(' + blur.toFixed(1) + 'px) brightness(' + bright.toFixed(2) + ')';
      b.el.style.transform = 'scale(' + scale.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    frame();
    setInterval(frame, 16);
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !started) {
          start();
          observer.disconnect();
        }
      });
    }, { threshold: 0.15 });
    observer.observe(stage);
  } else {
    start();
  }
})();
