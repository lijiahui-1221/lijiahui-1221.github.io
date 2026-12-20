/* ============================================
   拾色小考 - 答题逻辑 + 非遗图形礼物特效
   ============================================ */

const QUESTIONS = [
  {
    q: '扎染的蓝色，主要来自哪种植物？',
    options: ['蓝靛', '茜草', '栀子', '苏木'],
    answer: 0,
    gift: 'dye', giftName: '蓝靛花', giftColor: '#4E6E8E',
    note: '这朵蓝花，是蓝靛在布上开出的样子'
  },
  {
    q: '剪纸时，把红纸对折再剪，展开后图案会怎样？',
    options: ['左右对称', '上下颠倒', '完全随机', '只剩一半'],
    answer: 0,
    gift: 'window', giftName: '窗花', giftColor: '#B4645C',
    note: '一张红纸对折八次，剪出一朵对称的窗花'
  },
  {
    q: '京剧脸谱中，红脸通常表现人物的什么性格？',
    options: ['忠勇', '奸诈', '怯懦', '滑稽'],
    answer: 0,
    gift: 'mask', giftName: '关羽脸谱', giftColor: '#A8566B',
    note: '一张红脸，写尽忠义'
  },
  {
    q: '绒花制作时，蚕丝要劈到多少根才算细？',
    options: ['三十二', '三', '三百', '十'],
    answer: 0,
    gift: 'velvet', giftName: '绒花', giftColor: '#D9ADA6',
    note: '蚕丝劈到三十二根，攒成一朵绒花'
  },
  {
    q: '糖画艺人是用什么当作"画笔"来作画的？',
    options: ['勺子', '毛笔', '刻刀', '树枝'],
    answer: 0,
    gift: 'sugar', giftName: '糖画龙', giftColor: '#C9A063',
    note: '一勺糖三秒，浇出一条龙'
  },
  {
    q: '皮影戏是靠什么把人偶显示在幕布上的？',
    options: ['灯光', '月光', '烛烟', '水影'],
    answer: 0,
    gift: 'shadow', giftName: '皮影', giftColor: '#9C7048',
    note: '灯一亮，幕布上便有了戏'
  }
];

// ===== 六种非遗礼物：真实 SVG 图形，答对时绽放 =====
const GIFTS = {
  // 扎染·蓝靛花：蓝白晕染的花
  dye: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g fill="#4E6E8E">
      <path d="M60 60 C40 40 20 44 26 66 C30 82 50 78 60 60Z" opacity="0.85"/>
      <path d="M60 60 C80 40 100 44 94 66 C90 82 70 78 60 60Z" opacity="0.7"/>
      <path d="M60 60 C44 24 60 8 60 8 C60 8 76 24 60 60Z" opacity="0.9"/>
      <path d="M60 60 C44 96 60 112 60 112 C60 112 76 96 60 60Z" opacity="0.6"/>
      <path d="M60 60 C24 44 8 60 8 60 C8 60 24 76 60 60Z" opacity="0.8"/>
      <path d="M60 60 C96 44 112 60 112 60 C112 60 96 76 60 60Z" opacity="0.65"/>
    </g>
    <circle cx="60" cy="60" r="9" fill="#F4F0E8"/>
    <circle cx="60" cy="60" r="4" fill="#3D5A75"/>
  </svg>`,
  // 剪纸·窗花：对称团花
  window: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g fill="#B4645C">
      <path d="M60 12 L66 34 L88 26 L78 46 L100 50 L80 60 L100 70 L78 74 L88 94 L66 86 L60 108 L54 86 L32 94 L42 74 L20 70 L40 60 L20 50 L42 46 L32 26 L54 34Z"/>
      <circle cx="60" cy="60" r="20" fill="#F4F0E8"/>
      <path d="M60 44 L66 56 L60 76 L54 56Z" fill="#B4645C"/>
      <path d="M44 60 L56 54 L76 60 L56 66Z" fill="#B4645C"/>
      <circle cx="60" cy="60" r="5" fill="#B4645C"/>
    </g>
  </svg>`,
  // 京剧·关羽红脸（真实脸谱图）
  mask: `<img src="images/jingju_face_01.jpg" alt="关羽红脸" style="width:66px;height:66px;object-fit:cover;object-position:top center;border-radius:50%;">`,
  // 绒花：一朵绒花簪
  velvet: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g fill="#D9ADA6">
      <ellipse cx="60" cy="40" rx="13" ry="22"/>
      <ellipse cx="60" cy="40" rx="13" ry="22" transform="rotate(60 60 60)" opacity="0.85"/>
      <ellipse cx="60" cy="40" rx="13" ry="22" transform="rotate(120 60 60)" opacity="0.9"/>
      <ellipse cx="60" cy="40" rx="13" ry="22" transform="rotate(180 60 60)" opacity="0.8"/>
      <ellipse cx="60" cy="40" rx="13" ry="22" transform="rotate(240 60 60)" opacity="0.85"/>
      <ellipse cx="60" cy="40" rx="13" ry="22" transform="rotate(300 60 60)" opacity="0.9"/>
    </g>
    <circle cx="60" cy="60" r="10" fill="#E8C9C3"/>
    <circle cx="60" cy="60" r="5" fill="#A8566B"/>
  </svg>`,
  // 糖画：一条盘旋的糖龙
  sugar: `<svg viewBox="0 0 130 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 90 C10 60 40 40 60 56 C80 72 62 92 78 84 C96 74 84 40 108 34 C118 31 122 40 118 46"
      fill="none" stroke="#C9A063" stroke-width="7" stroke-linecap="round"/>
    <path d="M20 90 C10 60 40 40 60 56 C80 72 62 92 78 84 C96 74 84 40 108 34 C118 31 122 40 118 46"
      fill="none" stroke="#E8D3A0" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
    <circle cx="118" cy="46" r="5" fill="#C9A063"/>
    <path d="M114 40 L108 32 L116 36Z" fill="#C9A063"/>
  </svg>`,
  // 皮影：一个侧影人偶
  shadow: `<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="#9C7048" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="62" cy="30" r="14" fill="#C9A27A"/>
      <path d="M62 44 L62 92" stroke-width="9"/>
      <path d="M62 56 L38 74 M62 56 L88 70"/>
      <path d="M62 92 L46 126 M62 92 L80 126"/>
    </g>
    <path d="M50 26 Q62 18 74 26" stroke="#7A5330" stroke-width="2" fill="none"/>
    <circle cx="68" cy="29" r="2" fill="#3A2A22"/>
  </svg>`
};

(function () {
  const qCounter = document.getElementById('qCounter');
  const qText = document.getElementById('qText');
  const qOptions = document.getElementById('qOptions');
  const qResult = document.getElementById('qResult');
  const app = document.getElementById('quizApp');
  const fxLayer = document.getElementById('fxLayer');
  const dots = document.querySelectorAll('.progress-dot');
  if (!app) return;

  let index = 0;
  let lit = 0;
  let answered = false;

  function showQuestion() {
    answered = false;
    const item = QUESTIONS[index];
    qCounter.textContent = `第 ${index + 1} / ${QUESTIONS.length} 题`;
    qText.textContent = item.q;
    qOptions.innerHTML = '';
    qResult.textContent = '';
    qResult.classList.remove('has-reward');

    const order = item.options.map((text, i) => ({ text, i })).sort(() => Math.random() - 0.5);
    order.forEach(o => {
      const btn = document.createElement('div');
      btn.className = 'q-option';
      btn.textContent = o.text;
      btn.addEventListener('click', () => choose(btn, o.i === item.answer, item));
      qOptions.appendChild(btn);
    });
  }

  function choose(btn, isCorrect, item) {
    if (answered) return;
    answered = true;
    const all = qOptions.querySelectorAll('.q-option');
    all.forEach(b => b.style.pointerEvents = 'none');

    if (isCorrect) {
      btn.classList.add('correct');
      // 答对后把礼物持久展示在题目下方：真实图形 + 名称 + 说明，不再一闪而过
      qResult.innerHTML = `
        <div class="reward-card">
          <div class="reward-figure" style="--gift-color:${item.giftColor}">${GIFTS[item.gift] || GIFTS.dye}</div>
          <div class="reward-info">
            <span class="reward-kicker">答对了 · 收下一件手艺礼物</span>
            <strong class="reward-name">${item.giftName}</strong>
            <span class="gift-note">${item.note}</span>
          </div>
        </div>`;
      qResult.classList.add('has-reward');
      giftEffect(item);
      if (lit < dots.length) {
        setTimeout(() => {
          dots[lit].style.background = item.giftColor;
          dots[lit].style.color = item.giftColor;
          dots[lit].classList.add('lit');
          lit++;
        }, 400);
      }
    } else {
      btn.classList.add('wrong');
      all.forEach(b => { if (b.textContent === item.options[item.answer]) b.classList.add('correct'); });
      qResult.textContent = '差一点，不急，再想想';
      comfortEffect();
    }

    setTimeout(() => {
      index++;
      if (index < QUESTIONS.length) showQuestion();
      else showDone();
    }, 3000);
  }

  // 答对：真实非遗图形 + 光粒绽放 + 名称浮出
  function giftEffect(item) {
    const wrap = document.createElement('div');
    wrap.className = 'fx-gift';

    const halo = document.createElement('div');
    halo.className = 'fx-gift-halo';
    halo.style.background = `radial-gradient(circle, ${item.giftColor}33 0%, transparent 68%)`;
    wrap.appendChild(halo);

    const figure = document.createElement('div');
    figure.className = 'fx-gift-figure';
    figure.innerHTML = GIFTS[item.gift] || GIFTS.dye;
    wrap.appendChild(figure);

    const name = document.createElement('div');
    name.className = 'fx-gift-name';
    name.textContent = item.giftName;
    name.style.color = item.giftColor;
    wrap.appendChild(name);

    for (let i = 0; i < 18; i++) {
      const p = document.createElement('span');
      p.className = 'fx-particle';
      p.style.background = item.giftColor;
      const a = i / 18 * Math.PI * 2;
      const r = 100 + Math.random() * 80;
      p.style.setProperty('--dx', Math.cos(a) * r + 'px');
      p.style.setProperty('--dy', Math.sin(a) * r + 'px');
      wrap.appendChild(p);
    }
    fxLayer.appendChild(wrap);
    setTimeout(() => wrap.remove(), 2800);
  }

  // 答错：墨滴晕开 + 安慰语
  function comfortEffect() {
    const wrap = document.createElement('div');
    wrap.className = 'fx-burst';
    const ink = document.createElement('div');
    ink.className = 'fx-ink';
    wrap.appendChild(ink);
    const word = document.createElement('div');
    word.className = 'fx-word';
    word.textContent = '不急，再想想';
    wrap.appendChild(word);
    fxLayer.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1900);
  }

  function showDone() {
    app.innerHTML = `
      <div class="done-card">
        <div class="done-seal">拾</div>
        <h2>拾色完成</h2>
        <p>你点亮了 ${lit} 枚色卡 —— 每一枚，都是一门手艺的颜色。<br>愿意的话，在下面给手艺人写几句话吧。</p>
        <a href="#letter" class="btn btn-filled">写下留言</a>
        <div style="margin-top:18px;"><button class="btn" onclick="location.reload()">再考一次</button></div>
      </div>`;
  }

  showQuestion();
})();
