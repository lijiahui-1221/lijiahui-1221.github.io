/* ============================================
   《百工拾色》工坊互动脚本
   扎染：扎结→入缸→拆线 / 剪纸：折纸→描剪→展开
   糖画：跟路径浇糖 / 皮影：键盘操纵关节人偶
   全部原生 Canvas，无依赖
   ============================================ */

/* ---------- 工具：坐标换算（兼容缩放） ---------- */
function canvasPos(canvas, e) {
  const r = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: (cx - r.left) * (canvas.width / r.width), y: (cy - r.top) * (canvas.height / r.height) };
}

/* ---------- 工具：给布面画宣纸/织物纹理 ---------- */
function paintFabric(ctx, w, h, base) {
  ctx.fillStyle = base || '#FBFAF6';
  ctx.fillRect(0, 0, w, h);
  // 细密织物经纬
  ctx.save();
  ctx.globalAlpha = 0.035;
  ctx.strokeStyle = '#5a5548';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.restore();
}

/* ============================================
   一、扎染：扎结 → 入缸 → 拆线 三步工艺
   ============================================ */
function initDye() {
  const canvas = document.getElementById('dyeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const statusEl = document.getElementById('dyeStatus');
  const mainBtn = document.getElementById('dyeMain');
  const methodBtns = document.querySelectorAll('.dye-method');
  const steps = document.querySelectorAll('.dye-step');
  const badge = document.getElementById('dyeBadge');

  let stage = 0;            // 0 扎结 1 入缸 2 拆线完成
  let method = 'tie';       // tie / fold / clip
  let knots = [];           // {x,y,r} 扎结点
  let dyeAlpha = 0;         // 染色浓度 0→1
  let raf = null;

  function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }

  function updateSteps() {
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === stage);
      s.classList.toggle('done', i < stage);
    });
    methodBtns.forEach(b => b.disabled = stage !== 0);
    if (mainBtn) {
      if (stage === 0) mainBtn.textContent = '扎好了，入缸 →';
      else if (stage === 1) mainBtn.textContent = '捞出来，拆线 →';
      else mainBtn.textContent = '再染一块布 ↺';
    }
  }

  // 画扎结点标记（布面上的线结/褶皱）
  function drawKnotMark(x, y, r) {
    ctx.save();
    ctx.strokeStyle = 'rgba(78,110,142,0.75)';
    ctx.lineWidth = 2;
    // 放射状扎线
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35);
      ctx.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(78,110,142,0.85)';
    ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    paintFabric(ctx, W, H);

    // 已入缸：画靛蓝染色，扎结点处留白
    if (stage >= 1 && dyeAlpha > 0) {
      // 蓝底（带深浅不匀的缸染感）
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, `rgba(78,110,142,${0.9 * dyeAlpha})`);
      g.addColorStop(0.5, `rgba(62,90,118,${0.94 * dyeAlpha})`);
      g.addColorStop(1, `rgba(90,124,156,${0.86 * dyeAlpha})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // 扎结点留白（被扎紧处染料进不去）
      knots.forEach(k => {
        const keep = stage === 2 ? 1 : 0.55; // 拆线后留白更完整
        const rg = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, k.r * 1.6);
        rg.addColorStop(0, `rgba(251,250,246,${keep})`);
        rg.addColorStop(0.65, `rgba(247,246,240,${keep * 0.92})`);
        rg.addColorStop(1, 'rgba(247,246,240,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.6, 0, Math.PI * 2); ctx.fill();
      });
    }

    // 扎结阶段或入缸中：显示扎线标记；拆线后隐藏，露出花纹
    if (stage < 2) knots.forEach(k => drawKnotMark(k.x, k.y, k.r));
  }

  function addKnot(x, y) {
    if (stage !== 0) return;
    // 太靠近已有结点就跳过，避免叠成一团
    if (knots.some(k => Math.hypot(k.x - x, k.y - y) < 26)) return;
    const r = method === 'tie' ? 14 : method === 'fold' ? 20 : 26;
    knots.push({ x, y, r });
    render();
    setStatus(`已扎 <b>${knots.length}</b> 个结 —— ${method === 'tie' ? '扎得越紧，留白越像意外' : method === 'fold' ? '折叠后扎结，花纹会对称' : '木板夹紧处，留白成整齐的方块'}`);
  }

  // 入缸动画：染色浓度渐变
  function dye() {
    if (!knots.length) { setStatus('先在布上扎几个结，再入缸。'); return; }
    stage = 1;
    updateSteps();
    setStatus('蓝靛入缸中……缸面浮起一层紫沫。');
    cancelAnimationFrame(raf);
    const t0 = performance.now(), DUR = 1500;
    (function step(now) {
      const p = Math.min((now - t0) / DUR, 1);
      dyeAlpha = p;
      render();
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        setStatus('染透了 —— 现在把线拆开，看留白。');
        updateSteps();
      }
    })(t0);
  }

  function unfold() {
    stage = 2;
    dyeAlpha = 1;
    render();
    updateSteps();
    if (badge) { badge.textContent = '一块扎染成了'; badge.classList.add('show'); }
    setStatus('扎紧的地方染不进蓝 —— 这些白，是留出来的。');
  }

  function reset() {
    cancelAnimationFrame(raf);
    stage = 0; knots = []; dyeAlpha = 0;
    if (badge) badge.classList.remove('show');
    render(); updateSteps();
    setStatus('选一种扎法，在布上点几下扎结。');
  }

  // 交互：扎结阶段点击/拖动布面
  let pressing = false;
  function down(e) { if (stage !== 0) return; pressing = true; const p = canvasPos(canvas, e); addKnot(p.x, p.y); }
  function move(e) { if (!pressing || stage !== 0) return; if (e.cancelable) e.preventDefault(); const p = canvasPos(canvas, e); addKnot(p.x, p.y); }
  function up() { pressing = false; }
  canvas.addEventListener('mousedown', down);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
  canvas.addEventListener('touchstart', down, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', up);

  methodBtns.forEach(b => b.addEventListener('click', () => {
    methodBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    method = b.dataset.method;
    setStatus(method === 'tie' ? '绞缬：在布上点几下，扎出疙瘩。' : method === 'fold' ? '折叠：布对折后扎结，展开花纹对称。' : '夹缬：木板夹紧，留白是整齐的方块。');
  }));

  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (stage === 0) dye();
    else if (stage === 1) unfold();
    else reset();
  });

  reset();
}

/* ============================================
   二、剪纸：折纸 → 描剪 → 展开（窗花）
   ============================================ */
function initCut() {
  const canvas = document.getElementById('cutCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const statusEl = document.getElementById('cutStatus');
  const mainBtn = document.getElementById('cutMain');
  const patternBtns = document.querySelectorAll('.cut-pattern');
  const steps = document.querySelectorAll('.cut-step');
  const badge = document.getElementById('cutBadge');

  let pattern = 'flower';       // flower 团花 / fish 双鱼 / fu 福字
  let folded = false;           // 是否已折纸
  let drawing = false;
  let trace = [];               // 用户描绘的轨迹点
  let reveal = 0;               // 展开进度 0→1
  let raf = null;

  function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
  function updateSteps() {
    const stage = reveal > 0 ? 2 : folded ? 1 : 0;
    steps.forEach((s, i) => { s.classList.toggle('active', i === stage); s.classList.toggle('done', i < stage); });
    patternBtns.forEach(b => b.disabled = folded);
    if (mainBtn) mainBtn.textContent = !folded ? '折好纸，开始剪 →' : reveal > 0 ? '再剪一张 ↺' : '展开看看 ↗';
  }

  // 折纸：显示折痕
  function drawFold() {
    ctx.fillStyle = '#F6E9E6'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.12; ctx.strokeStyle = '#7a3a35'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.restore();
    // 折好的三角/扇形
    ctx.fillStyle = '#E8C8C2';
    ctx.beginPath();
    ctx.moveTo(W / 2, 40); ctx.lineTo(W / 2 - 130, H - 50); ctx.lineTo(W / 2 + 130, H - 50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(122,58,53,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(122,58,53,0.55)'; ctx.font = '15px serif'; ctx.textAlign = 'center';
    ctx.fillText('红纸对折八层', W / 2, H - 20);
  }

  // 描剪引导：显示要剪的轮廓（虚线）
  function drawGuide() {
    ctx.fillStyle = '#F6E9E6'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.1; ctx.strokeStyle = '#7a3a35'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.strokeStyle = 'rgba(180,100,92,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
    drawPatternOutline(ctx, pattern);
    ctx.setLineDash([]); ctx.restore();
    // 已描轨迹
    ctx.strokeStyle = '#B4645C'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    trace.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.stroke();
    ctx.fillStyle = 'rgba(122,58,53,0.6)'; ctx.font = '14px serif'; ctx.textAlign = 'center';
    ctx.fillText('沿虚线剪一圈', W / 2, H - 18);
  }

  // 图案轮廓（描剪引导用）
  function drawPatternOutline(c, p) {
    if (p === 'flower') {
      c.beginPath(); c.arc(0, 0, 110, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 60, Math.sin(a) * 60, 26, 0, Math.PI * 2); c.stroke(); }
    } else if (p === 'fish') {
      c.beginPath(); c.arc(-52, 0, 62, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(52, 0, 62, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-52, -62); c.lineTo(0, -100); c.lineTo(52, -62); c.stroke();
    } else {
      c.strokeRect(-95, -105, 190, 210);
    }
  }

  // 画出真正展开的窗花成品
  function drawResult(c, p, scale) {
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(scale, scale);
    c.fillStyle = '#B44F47';
    if (p === 'flower') {
      // 八瓣团花
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        c.save(); c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(34, -40, 0, -108);
        c.quadraticCurveTo(-34, -40, 0, 0);
        c.fill();
        // 花瓣镂空
        c.globalCompositeOperation = 'destination-out';
        c.beginPath(); c.ellipse(0, -62, 8, 22, 0, 0, Math.PI * 2); c.fill();
        c.globalCompositeOperation = 'source-over';
        c.restore();
      }
      c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'source-over';
    } else if (p === 'fish') {
      // 双鱼（对称）
      [-1, 1].forEach(dir => {
        c.save(); c.scale(dir, 1);
        c.beginPath();
        c.ellipse(60, 0, 58, 34, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(112, 0); c.lineTo(150, -30); c.lineTo(150, 30); c.closePath(); c.fill();
        c.globalCompositeOperation = 'destination-out';
        c.beginPath(); c.arc(78, -6, 5, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(40 + i * 16, 0, 3, 20, 0, 0, Math.PI * 2); c.fill(); }
        c.globalCompositeOperation = 'source-over';
        c.restore();
      });
      c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
    } else {
      // 福字窗花
      c.beginPath(); c.arc(0, 0, 108, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 88, Math.sin(a) * 88, 7, 0, Math.PI * 2); c.fill(); }
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#F6E9E6'; c.font = 'bold 104px "KaiTi","STKaiti",serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('福', 0, 4);
    }
    c.restore();
  }

  function render() {
    if (reveal > 0) {
      ctx.fillStyle = '#F6E9E6'; ctx.fillRect(0, 0, W, H);
      const e = 1 - Math.pow(1 - reveal, 3); // easeOutCubic
      ctx.save();
      ctx.shadowColor = 'rgba(180,100,92,0.4)'; ctx.shadowBlur = 18;
      drawResult(ctx, pattern, e);
      ctx.restore();
    } else if (folded) drawGuide();
    else drawFold();
  }

  function fold() {
    folded = true; trace = []; reveal = 0;
    if (badge) badge.classList.remove('show');
    render(); updateSteps();
    setStatus('红纸折成八层 —— 现在沿着虚线剪。');
  }

  function startReveal() {
    reveal = 0.001;
    if (badge) { badge.textContent = pattern === 'fu' ? '福到了' : pattern === 'fish' ? '双鱼剪成' : '团花剪成'; badge.classList.add('show'); }
    setStatus('展开红纸 —— 一剪下去，展开便是一朵花。');
    updateSteps();
    cancelAnimationFrame(raf);
    const t0 = performance.now(), DUR = 1100;
    (function step(now) {
      const p = Math.min((now - t0) / DUR, 1);
      reveal = p; render();
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }

  function reset() {
    cancelAnimationFrame(raf);
    folded = false; trace = []; reveal = 0;
    if (badge) badge.classList.remove('show');
    render(); updateSteps();
    setStatus('选一张花样，折好纸再下剪。');
  }

  let pressing = false;
  function down(e) { if (!folded || reveal > 0) return; pressing = true; const p = canvasPos(canvas, e); trace.push(p); render(); }
  function move(e) { if (!pressing || !folded || reveal > 0) return; if (e.cancelable) e.preventDefault(); const p = canvasPos(canvas, e); const last = trace[trace.length - 1]; if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 4) { trace.push(p); render(); } }
  function up() { pressing = false; }
  canvas.addEventListener('mousedown', down);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
  canvas.addEventListener('touchstart', down, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', up);

  patternBtns.forEach(b => b.addEventListener('click', () => {
    if (folded) return;
    patternBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    pattern = b.dataset.pattern;
    render();
    setStatus(pattern === 'flower' ? '团花：对折八次，剪出团圆。' : pattern === 'fish' ? '双鱼：年年有余，剪一对。' : '福字：剪个福字贴窗上。');
  }));

  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (!folded) fold();
    else if (reveal > 0) reset();
    else startReveal();
  });

  reset();
}

/* ============================================
   三、糖画：沿路径浇糖，糖浆随快慢变粗细
   ============================================ */
function initSugar() {
  const canvas = document.getElementById('sugarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const statusEl = document.getElementById('sugarStatus');
  const mainBtn = document.getElementById('sugarMain');
  const patternBtns = document.querySelectorAll('.sugar-pattern');
  const badge = document.getElementById('sugarBadge');
  let pattern = 'dragon';
  let drawing = false, last = null, lastT = 0;

  function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }

  // 路径引导点：每个花样由若干笔画组成，尽量画成一眼能认出的简笔画
  function pathPoints(p) {
    const segs = [];

    // 圆弧 / 椭圆采样
    function arc(x, y, r, a0, a1, n, sy) {
      const out = []; sy = sy == null ? 1 : sy;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n;
        out.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * sy });
      }
      return out;
    }
    // 三次贝塞尔采样
    function bez(p0, p1, p2, p3, n) {
      const out = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, m = 1 - t;
        out.push({
          x: m*m*m*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t*t*t*p3[0],
          y: m*m*m*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t*t*t*p3[1]
        });
      }
      return out;
    }
    // 二次贝塞尔采样
    function quad(p0, p1, p2, n) {
      const out = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, m = 1 - t;
        out.push({
          x: m*m*p0[0] + 2*m*t*p1[0] + t*t*p2[0],
          y: m*m*p0[1] + 2*m*t*p1[1] + t*t*p2[1]
        });
      }
      return out;
    }
    function join() {
      const out = [];
      for (let i = 0; i < arguments.length; i++) {
        const s = arguments[i];
        for (let j = 0; j < s.length; j++) out.push(s[j]);
      }
      return out;
    }

    if (p === 'butterfly') {
      // 身体与头
      segs.push(bez([260,152],[256,186],[264,216],[260,250], 30));
      segs.push(arc(260, 146, 9, 0, Math.PI*2, 24));
      // 触角
      segs.push(quad([256,139],[236,120],[230,104], 16));
      segs.push(quad([264,139],[284,120],[290,104], 16));
      // 左上翅 / 右上翅
      segs.push(join(
        bez([255,166],[180,92],[96,104],[74,168], 34),
        bez([74,168],[62,212],[150,214],[255,202], 34)
      ));
      segs.push(join(
        bez([265,166],[340,92],[424,104],[446,168], 34),
        bez([446,168],[458,212],[370,214],[265,202], 34)
      ));
      // 左下翅 / 右下翅
      segs.push(join(
        bez([255,204],[190,204],[132,226],[122,268], 26),
        bez([122,268],[134,304],[212,286],[256,242], 26)
      ));
      segs.push(join(
        bez([265,204],[330,204],[388,226],[398,268], 26),
        bez([398,268],[386,304],[308,286],[264,242], 26)
      ));
      // 翅膀斑纹
      segs.push(arc(158, 158, 16, 0, Math.PI*2, 20, 0.8));
      segs.push(arc(362, 158, 16, 0, Math.PI*2, 20, 0.8));

    } else if (p === 'flower') {
      // 花心
      segs.push(arc(260, 138, 17, 0, Math.PI*2, 24));
      // 五片花瓣
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI/2 + i * Math.PI*2/5;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = -sa, py = ca;
        const A = [260 + ca*16, 138 + sa*16];
        const B = [260 + ca*78, 138 + sa*78];
        const M = [260 + ca*47, 138 + sa*47], w = 22;
        segs.push(join(
          quad(A, [M[0]+px*w, M[1]+py*w], B, 20),
          quad(B, [M[0]-px*w, M[1]-py*w], A, 20)
        ));
      }
      // 花茎
      segs.push(quad([260,156],[244,250],[262,342], 36));
      // 两片叶子
      segs.push(join(
        quad([252,268],[196,232],[168,252], 20),
        quad([168,252],[196,286],[252,278], 20)
      ));
      segs.push(join(
        quad([260,296],[318,262],[346,282], 20),
        quad([346,282],[318,316],[260,306], 20)
      ));

    } else { // 糖龙：蜿蜒龙身 + 龙头 + 角 + 眼 + 须 + 爪 + 尾
      segs.push(join(
        bez([92,238],[70,170],[150,140],[206,192], 36),
        bez([206,192],[268,244],[300,128],[366,168], 36)
      ));
      // 头部（张口）
      segs.push(join(
        bez([366,168],[388,138],[420,142],[436,158], 26),
        bez([436,158],[444,166],[428,172],[418,174], 18),
        bez([418,174],[436,182],[430,194],[410,190], 18),
        bez([410,190],[388,196],[372,190],[366,178], 22)
      ));
      // 龙角
      segs.push(quad([382,150],[368,112],[352,98], 18));
      segs.push(quad([398,146],[396,108],[384,92], 18));
      // 龙眼
      segs.push(arc(408, 158, 4, 0, Math.PI*2, 16));
      // 龙须
      segs.push(quad([434,164],[464,146],[480,126], 18));
      segs.push(quad([428,186],[462,198],[478,214], 18));
      // 龙爪（两组三叉）
      function claw(x, y) {
        segs.push(quad([x,y],[x-14,y+26],[x-20,y+42], 14));
        segs.push(quad([x-20,y+42],[x-28,y+52],[x-34,y+54], 10));
        segs.push(quad([x-20,y+42],[x-18,y+56],[x-14,y+60], 10));
        segs.push(quad([x-20,y+42],[x-6,y+54],[x-2,y+56], 10));
      }
      claw(280, 220);
      claw(160, 190);
      // 分叉的尾巴
      segs.push(quad([92,238],[60,258],[34,246], 18));
      segs.push(quad([60,252],[46,268],[30,272], 14));
      segs.push(quad([60,252],[58,276],[48,292], 14));
    }

    return segs;
  }

  function base(bg) {
    ctx.fillStyle = bg || '#FBF3E2'; ctx.fillRect(0, 0, W, H);
    // 石板纹理
    ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1;
    for (let i = 0; i < W; i += 26) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
    ctx.restore();
  }

  function render() {
    base();
    // 引导虚线（每个笔画独立描一遍）
    const segs = pathPoints(pattern);
    ctx.save();
    ctx.strokeStyle = 'rgba(160,120,60,0.32)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
    segs.forEach(function (pts) {
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.stroke();
    });
    ctx.restore();
  }

  function stroke(e) {
    if (!drawing) return;
    if (e.cancelable) e.preventDefault();
    const p = canvasPos(canvas, e);
    const now = performance.now();
    if (last) {
      const dt = Math.max(now - lastT, 1);
      const dist = Math.hypot(p.x - last.x, p.y - last.y);
      const speed = dist / dt;
      // 手快糖细、手慢糖粗
      const width = Math.max(3, Math.min(15, 13 - speed * 6));
      ctx.strokeStyle = '#C9962F';
      ctx.lineWidth = width;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(201,150,63,0.6)'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.shadowBlur = 0;
      // 高光
      ctx.strokeStyle = 'rgba(255,240,190,0.55)'; ctx.lineWidth = width * 0.3;
      ctx.beginPath(); ctx.moveTo(last.x, last.y - 1); ctx.lineTo(p.x, p.y - 1); ctx.stroke();
    }
    last = p; lastT = now;
  }

  function down(e) { drawing = true; last = null; lastT = performance.now(); stroke(e); setStatus('舀一勺糖，沿着虚线慢慢浇 —— 手稳，糖才不断。'); }
  function up() {
    if (!drawing) return;
    drawing = false;
    if (badge) { badge.textContent = '糖画成了'; badge.classList.add('show'); }
    setStatus('一勺糖三秒成型 —— 手的转速，决定了糖画的模样。');
  }
  canvas.addEventListener('mousedown', down);
  canvas.addEventListener('mousemove', stroke);
  window.addEventListener('mouseup', up);
  canvas.addEventListener('touchstart', down, { passive: false });
  canvas.addEventListener('touchmove', stroke, { passive: false });
  window.addEventListener('touchend', up);

  patternBtns.forEach(b => b.addEventListener('click', () => {
    patternBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    pattern = b.dataset.pattern;
    if (badge) badge.classList.remove('show');
    render();
    setStatus(pattern === 'dragon' ? '糖龙：先画弯弯的身子，再点出头、角、须和爪。' : pattern === 'butterfly' ? '蝴蝶：中间是身子，两边翅膀要对称。' : '糖花：花心在中间，五片花瓣围着它开。');
  }));

  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (badge) badge.classList.remove('show');
    render(); setStatus('石板擦干净了 —— 再来一勺。');
  });

  render();
  setStatus('选个花样，按住鼠标沿虚线浇糖。');
}

/* ============================================
   四、皮影：关节人偶 + 键盘操纵（走动/转身/作揖）
   ============================================ */
function initShadow() {
  const canvas = document.getElementById('shadowCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const statusEl = document.getElementById('shadowStatus');
  const badge = document.getElementById('shadowBadge');
  let x = W / 2, facing = 1;
  let walkPhase = 0, bow = 0, targetBow = 0, moving = false;

  function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }

  function drawStage() {
    // 幕布暖光
    const g = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 320);
    g.addColorStop(0, 'rgba(255,248,225,0.95)');
    g.addColorStop(0.6, 'rgba(246,232,200,0.9)');
    g.addColorStop(1, 'rgba(230,210,170,0.85)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 帷幔
    ctx.fillStyle = 'rgba(150,70,40,0.35)';
    ctx.fillRect(0, 0, W, 26);
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * (W / 10), 26); ctx.quadraticCurveTo(i * (W / 10) + 26, 44, i * (W / 10) + 52, 26); ctx.fill(); }
    // 地面影
    ctx.fillStyle = 'rgba(90,60,30,0.18)';
    ctx.beginPath(); ctx.ellipse(x, H - 30, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 画关节人偶（侧影），带摆动
  function drawFigure() {
    ctx.save();
    ctx.translate(x, H / 2 + 20);
    ctx.scale(facing, 1);
    const bob = moving ? Math.sin(walkPhase) * 4 : 0;
    ctx.translate(0, bob);
    ctx.fillStyle = 'rgba(58,38,22,0.9)';
    ctx.strokeStyle = 'rgba(58,38,22,0.9)';

    // 头 + 发髻
    ctx.beginPath(); ctx.arc(0, -78, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-6, -94, 9, 0, Math.PI * 2); ctx.fill();
    // 躯干（袍）
    ctx.beginPath();
    ctx.moveTo(-12, -62); ctx.lineTo(12, -62);
    ctx.lineTo(20, 34); ctx.lineTo(-22, 34); ctx.closePath(); ctx.fill();
    // 手臂（作揖时前伸）
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    const armA = bow * 0.9;
    ctx.save(); ctx.translate(6, -52); ctx.rotate(-0.6 + armA);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 12); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(-6, -52); ctx.rotate(0.5 - armA);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, 16); ctx.stroke(); ctx.restore();
    // 腿（走动摆动）
    const leg = moving ? Math.sin(walkPhase) * 0.35 : 0;
    ctx.save(); ctx.translate(-8, 32); ctx.rotate(leg);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, 42); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(8, 32); ctx.rotate(-leg);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, 42); ctx.stroke(); ctx.restore();
    // 镂空纹样（透光的白点）
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(0, -20, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 20, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    drawStage();
    // 影子（偏移、半透明）
    ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(10, 6);
    drawFigure(); ctx.restore();
    drawFigure();
  }

  // 动画循环：走路摆动 + 作揖过渡
  function loop() {
    if (moving) walkPhase += 0.22;
    bow += (targetBow - bow) * 0.12;
    render();
    requestAnimationFrame(loop);
  }

  function move(dir) {
    facing = dir;
    x = Math.max(60, Math.min(W - 60, x + dir * 16));
    moving = true;
    clearTimeout(move._t);
    move._t = setTimeout(() => { moving = false; }, 220);
    setStatus(dir > 0 ? '人偶向右走去 —— 幕后操纵，靠的是手上这几根杆。' : '人偶向左走去 —— 灯一照，影子就活了。');
  }
  function doBow() {
    targetBow = targetBow ? 0 : 1;
    if (badge) { badge.textContent = targetBow ? '作揖' : ''; badge.classList.toggle('show', !!targetBow); }
    setStatus(targetBow ? '一个作揖 —— 皮影戏里的礼数，都在这一躬。' : '站直了。试试方向键让它走动。');
  }
  function turn() {
    facing *= -1;
    setStatus('转身 —— 一个皮影人偶，正反两面都是戏。');
  }
  function reset() {
    x = W / 2; facing = 1; walkPhase = 0; targetBow = 0; bow = 0; moving = false;
    if (badge) badge.classList.remove('show');
    render(); setStatus('用键盘 ← → 让它走动，空格作揖，T 转身。');
  }

  let keyHandler = null;
  function onKey(e) {
    const panel = document.getElementById('shadowPanel');
    if (panel && panel.style.display === 'none') return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    if (e.key === ' ') { e.preventDefault(); doBow(); }
    if (e.key === 't' || e.key === 'T') { e.preventDefault(); turn(); }
  }
  window.addEventListener('keydown', onKey);

  // 触屏按钮
  const pad = document.getElementById('shadowPad');
  if (pad) {
    pad.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'left') move(-1); else if (a === 'right') move(1); else if (a === 'bow') doBow(); else if (a === 'turn') turn();
    }));
  }
  const resetBtn = document.getElementById('shadowReset');
  if (resetBtn) resetBtn.addEventListener('click', reset);

  render(); loop();
  setStatus('用键盘 ← → 让它走动，空格作揖，T 转身。');
}

/* ---------- 流动页：糖画 / 皮影 面板切换 ---------- */
function initFlowTabs() {
  const tabs = document.querySelectorAll('.interact-tab');
  if (!tabs.length) return;
  const sugarPanel = document.getElementById('sugarPanel');
  const shadowPanel = document.getElementById('shadowPanel');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const which = tab.dataset.tab;
    if (sugarPanel) sugarPanel.style.display = which === 'sugar' ? 'block' : 'none';
    if (shadowPanel) shadowPanel.style.display = which === 'shadow' ? 'block' : 'none';
  }));
}

/* ---------- 脸谱卡翻转 ---------- */
function initFaceCards() {
  document.querySelectorAll('[data-face]').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });
}

/* ---------- 视频占位：点击提示 ---------- */
function initVideo() {
  const box = document.getElementById('videoBox');
  if (!box) return;
  box.addEventListener('click', () => {
    alert('这里将播放本展区的手艺视频。把你截取的视频放到 videos/ 目录后即可接入。');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initDye();
  initCut();
  initSugar();
  initShadow();
  initFlowTabs();
  initFaceCards();
  initVideo();
});
