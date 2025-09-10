(function(){
  const PAGE = document.body.getAttribute('data-page') || document.documentElement.getAttribute('data-page') || 'home';
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const USERNAME_KEY = "ecoquest:username";
  const LAST_RESULT_KEY = "ecoquest:lastResult";
  const LEADERBOARD_KEY = "ecoquest:leaderboard";
  const APPLIED_SET_KEY = "ecoquest:appliedTimestamps";

  const setYear = () => { $$('#year').forEach(n=>n.textContent = new Date().getFullYear()); };

  // Mobile menu
  function initMobileMenu(){
    const header = document.querySelector('.nav');
    const toggle = document.getElementById('menu-toggle');
    const links = document.querySelector('.nav-links');
    if (!header || !toggle || !links) return;
    const close = () => header.classList.remove('open');
    toggle.addEventListener('click', () => header.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) close();
    });
    // Scroll shadow
    const setShadow = () => { if (window.scrollY > 2) header.classList.add('scrolled'); else header.classList.remove('scrolled'); };
    setShadow(); window.addEventListener('scroll', setShadow);
  }

  // Themes and quizzes
  const THEMES = [
    { id:'recycling', title:'Recycling', description:'Sort it right to save resources and keep parks clean.', icon:'♻️', colorFrom:'#a7f3d0', colorTo:'#34d399' },
    { id:'water', title:'Water Conservation', description:'Protect every drop — tips for home and school.', icon:'💧', colorFrom:'#bae6fd', colorTo:'#60a5fa' },
    { id:'renewables', title:'Renewable Energy', description:'Power from the sun, wind, and water.', icon:'⚡️', colorFrom:'#fde68a', colorTo:'#f59e0b' }
  ];

  const QUIZZES = {
    recycling: [
      { id:'r1', prompt:'Which of these should NOT go in the recycling bin?', tip:'Greasy or food‑soiled paper (like pizza boxes) can contaminate recycling.',
        options:[ {id:'a', text:'A greasy pizza box', correct:true}, {id:'b', text:'A clean sheet of paper', correct:false}, {id:'c', text:'An aluminum can', correct:false}, {id:'d', text:'A glass bottle', correct:false} ] },
      { id:'r2', prompt:'Before recycling a plastic bottle, what should you do?', tip:'Empty and quickly rinse to avoid food/liquid contamination.',
        options:[ {id:'a', text:'Leave liquid inside', correct:false}, {id:'b', text:'Empty and rinse it', correct:true}, {id:'c', text:'Crush it with food scraps', correct:false}, {id:'d', text:'Wrap it in a plastic bag', correct:false} ] },
      { id:'r3', prompt:'Electronic waste (old phones, batteries) should be:', tip:'E‑waste contains materials that need special recycling centers.',
        options:[ {id:'a', text:'Thrown in regular trash', correct:false}, {id:'b', text:'Taken to an e‑waste drop‑off', correct:true}, {id:'c', text:'Burned safely outdoors', correct:false}, {id:'d', text:'Buried in the backyard', correct:false} ] },
      { id:'r4', prompt:'Which is the best way to reduce recycling contamination?', tip:'Keep recyclables clean and dry; food and liquid cause problems.',
        options:[ {id:'a', text:'Keep items clean and dry', correct:true}, {id:'b', text:'Mix trash with recycling', correct:false}, {id:'c', text:'Bag recyclables in black bags', correct:false}, {id:'d', text:'Crush glass bottles inside cans', correct:false} ] },
      { id:'r5', prompt:'Which item is better for compost than for recycling?', tip:'Food scraps belong in compost, not the recycling bin.',
        options:[ {id:'a', text:'Banana peels and food scraps', correct:true}, {id:'b', text:'Clean cardboard', correct:false}, {id:'c', text:'Metal lids', correct:false}, {id:'d', text:'Glass jars', correct:false} ] }
    ],
    water: [
      { id:'w1', prompt:'Which activity typically uses the MOST water at a home with a yard?', tip:'Outdoor lawn/garden watering often uses the most water.',
        options:[ {id:'a', text:'Outdoor lawn/garden watering', correct:true}, {id:'b', text:'Taking a shower', correct:false}, {id:'c', text:'Running the dishwasher', correct:false}, {id:'d', text:'Brushing your teeth', correct:false} ] },
      { id:'w2', prompt:'Best time to water plants to reduce evaporation?', tip:'Early morning watering reduces evaporation and fungus risk.',
        options:[ {id:'a', text:'Early morning', correct:true}, {id:'b', text:'Noon', correct:false}, {id:'c', text:'Afternoon', correct:false}, {id:'d', text:'Late night every hour', correct:false} ] },
      { id:'w3', prompt:'What single action can save the most water?', tip:'Fixing leaks prevents constant waste (drips add up!).',
        options:[ {id:'a', text:'Take slightly shorter showers', correct:false}, {id:'b', text:'Run only full laundry loads', correct:false}, {id:'c', text:'Fix household leaks', correct:true}, {id:'d', text:'Rinse dishes with the tap running', correct:false} ] },
      { id:'w4', prompt:'Best habit while brushing your teeth?', tip:'Turn off the tap until you need to rinse.',
        options:[ {id:'a', text:'Keep water running the whole time', correct:false}, {id:'b', text:'Turn off the tap until rinsing', correct:true}, {id:'c', text:'Use hot water only', correct:false}, {id:'d', text:'Brush under the shower', correct:false} ] },
      { id:'w5', prompt:'What is "greywater"?', tip:'Greywater is lightly used water (sinks, showers) that can be reused for irrigation.',
        options:[ {id:'a', text:'Water that is unsafe to touch', correct:false}, {id:'b', text:'Slightly used water from sinks/showers', correct:true}, {id:'c', text:'Sewage water', correct:false}, {id:'d', text:'Bottled mineral water', correct:false} ] }
    ],
    renewables: [
      { id:'e1', prompt:'Which is a major source of renewable energy?', tip:'Wind, solar, and hydro are renewable; coal and oil are not.',
        options:[ {id:'a', text:'Coal', correct:false}, {id:'b', text:'Wind', correct:true}, {id:'c', text:'Oil', correct:false}, {id:'d', text:'Natural gas', correct:false} ] },
      { id:'e2', prompt:'Device that converts sunlight directly into electricity?', tip:'Photovoltaic (PV) solar panels do exactly that.',
        options:[ {id:'a', text:'Wind turbine', correct:false}, {id:'b', text:'Hydroelectric dam', correct:false}, {id:'c', text:'Solar panel', correct:true}, {id:'d', text:'Coal furnace', correct:false} ] },
      { id:'e3', prompt:'One benefit of renewable energy is:', tip:'Renewables reduce greenhouse gas emissions.',
        options:[ {id:'a', text:'Higher air pollution', correct:false}, {id:'b', text:'Unlimited fossil fuel use', correct:false}, {id:'c', text:'Lower greenhouse gas emissions', correct:true}, {id:'d', text:'More mining of coal', correct:false} ] },
      { id:'e4', prompt:'A challenge of solar and wind energy is:', tip:'They are intermittent (not always producing at the same time).',
        options:[ {id:'a', text:'They never produce energy', correct:false}, {id:'b', text:'They’re intermittent and need storage', correct:true}, {id:'c', text:'They emit lots of CO₂', correct:false}, {id:'d', text:'They require burning fuel', correct:false} ] },
      { id:'e5', prompt:'Which is an example of biomass energy?', tip:'Biomass comes from plant/animal material like wood pellets.',
        options:[ {id:'a', text:'Wood pellets from forestry waste', correct:true}, {id:'b', text:'Diesel from crude oil', correct:false}, {id:'c', text:'Uranium fuel rods', correct:false}, {id:'d', text:'Compressed natural gas', correct:false} ] }
    ]
  };

  const PREFILLED = [
    { name:"Alex S.", score:500, note:"Eco‑Champion" },
    { name:"Priya K.", score:480, note:"Tree Guardian" },
    { name:"Mateo L.", score:460, note:"River Protector" },
    { name:"Zuri A.", score:440, note:"Park Saver" },
    { name:"Hana T.", score:420, note:"Recycling Ranger" }
  ];

  const getUsername = () => (localStorage.getItem(USERNAME_KEY) || "").trim();
  const setUsername = (name) => localStorage.setItem(USERNAME_KEY, name);

  const getLeaderboardLocal = () => { try { return JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || "[]"); } catch { return []; } };
  const setLeaderboardLocal = (list) => localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list));

  const getLeaderboard = () => {
    const local = getLeaderboardLocal();
    return [...PREFILLED, ...local].sort((a,b)=>b.score-a.score);
  };
  const ensurePlayer = (name) => {
    if (!name) return;
    let list = getLeaderboardLocal();
    if (!list.some(e => e.name === name)) { list.push({ name, score: 0, note: "New Eco‑Hero" }); setLeaderboardLocal(list); }
  };
  const addToPlayerScore = (name, delta) => {
    if (!name) return;
    let list = getLeaderboardLocal();
    let found = list.find(e => e.name === name);
    if (!found) { found = { name, score: 0, note: "Eco‑Hero" }; list.push(found); }
    found.score += delta;
    setLeaderboardLocal(list);
  };

  const saveLastResult = (result) => localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
  const getLastResult = () => { try { return JSON.parse(localStorage.getItem(LAST_RESULT_KEY) || "null"); } catch { return null; } };

  const getAppliedSet = () => { try { return new Set(JSON.parse(localStorage.getItem(APPLIED_SET_KEY) || "[]")); } catch { return new Set(); } };
  const addAppliedTs = (ts) => { const set = getAppliedSet(); set.add(ts); localStorage.setItem(APPLIED_SET_KEY, JSON.stringify(Array.from(set))); };

  const getBadgeForScore = (score, total) => {
    const pct = (score/total)*100;
    if (pct >= 100) return { level:'diamond', title:'Diamond Gem', message:'Flawless! A perfect score.' };
    if (pct >= 95)  return { level:'platinum', title:'Platinum Star', message:'Legendary accuracy. Almost perfect!' };
    if (pct >= 90)  return { level:'gold', title:'Gold Planet', message:'Outstanding! You’re an Eco‑Champion.' };
    if (pct >= 80)  return { level:'silver', title:'Silver Tree', message:'Great job! Strong eco‑roots forming.' };
    return { level:'bronze', title:'Bronze Leaf', message:'Nice start! Keep learning and growing.' };
  };

  const badgeSVG = (level) => {
    if (level === 'diamond') return `
      <svg width="140" height="140" viewBox="0 0 140 140" class="pulse" aria-hidden="true">
        <defs><linearGradient id="diamond" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="url(#diamond)" opacity="0.15"/>
        <polygon points="70,30 100,55 90,95 50,95 40,55" fill="url(#diamond)" stroke="#0ea5e9" stroke-width="2"/>
        <polygon points="70,30 85,60 70,80 55,60" fill="#e0f2fe" opacity="0.7"/>
      </svg>`;
    if (level === 'platinum') return `
      <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
        <defs><linearGradient id="platinum" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5e7eb"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="url(#platinum)" opacity="0.2"/>
        <polygon points="70,30 80,58 110,60 86,78 94,106 70,90 46,106 54,78 30,60 60,58" fill="url(#platinum)" stroke="#94a3b8" stroke-width="2"/>
      </svg>`;
    if (level === 'gold') return `
      <svg width="140" height="140" viewBox="0 0 140 140" class="pulse" aria-hidden="true">
        <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c453"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="url(#gold)" opacity="0.2"/><circle cx="70" cy="70" r="30" fill="url(#gold)"/><ellipse cx="70" cy="70" rx="45" ry="12" fill="#f59e0b" opacity="0.5"/>
      </svg>`;
    if (level === 'silver') return `
      <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
        <defs><linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ced4da"/><stop offset="1" stop-color="#9aa0a6"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="url(#silver)" opacity="0.2"/><rect x="65" y="80" width="10" height="25" fill="#8d6e63"/><circle cx="70" cy="60" r="28" fill="url(#silver)"/><circle cx="50" cy="65" r="20" fill="url(#silver)" opacity="0.9"/><circle cx="90" cy="65" r="20" fill="url(#silver)" opacity="0.9"/>
      </svg>`;
    return `
      <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
        <defs><linearGradient id="bronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b08968"/><stop offset="1" stop-color="#e0a36a"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="url(#bronze)" opacity="0.2"/><path d="M70 30 C 40 40, 30 75, 70 110 C 110 75, 100 40, 70 30 Z" fill="url(#bronze)" stroke="#8d6e63" stroke-width="2"/><path d="M70 40 C 60 70, 60 80, 70 95" stroke="#8d6e63" stroke-width="2" fill="none"/>
      </svg>`;
  };

  const updateHelloChip = () => {
    const name = getUsername();
    const chip = $('#hello-chip');
    if (chip) {
      if (name) { chip.textContent = `Hi, ${name}!`; chip.classList.remove('hidden'); }
      else { chip.textContent = ''; chip.classList.add('hidden'); }
    }
  };

  function startConfetti() {
    const root = $('#confetti');
    if (!root) return;
    root.classList.remove('hidden');
    root.innerHTML = '';
    const colors = ['#10b981','#34d399','#2dd4bf','#60a5fa','#f59e0b','#ef4444'];
    const count = 80;
    for (let i=0;i<count;i++){
      const d = document.createElement('div');
      d.className = 'piece';
      const size = 8 + Math.random()*10;
      d.style.width = size+'px';
      d.style.height = (size*1.6)+'px';
      d.style.left = (Math.random()*100)+'vw';
      d.style.background = colors[Math.floor(Math.random()*colors.length)];
      d.style.animationDelay = (Math.random()*0.6)+'s';
      root.appendChild(d);
    }
    setTimeout(()=>{ root.classList.add('hidden'); root.innerHTML=''; }, 2600);
  }

  // Home animated chat
  function initHome(){
    const lines = [
      { speaker:'sprout', text:'Uh‑oh! Our park is messy — plastic bottles everywhere.' },
      { speaker:'drop', text:'That trash can end up in rivers and harm wildlife.' },
      { speaker:'sprout', text:'If we sort and recycle, bottles become new things!' },
      { speaker:'drop', text:'Ready to help? Take the Eco‑Quiz and earn your badge!' }
    ];
    const el = $('#chatText');
    const mouthSprout = $('.mouth-sprout');
    const mouthDrop = $('.mouth-drop');
    if (el) {
      let i = 0;
      const type = (text, cb) => {
        el.textContent = '';
        let j = 0;
        const speed = 24;
        const typer = () => {
          if (j <= text.length){ el.textContent = text.slice(0, j++); setTimeout(typer, speed); }
          else cb && cb();
        };
        typer();
      };
      const setTalking = (who) => {
        if (mouthSprout) mouthSprout.classList.remove('talking');
        if (mouthDrop) mouthDrop.classList.remove('talking');
        if (who === 'sprout' && mouthSprout) mouthSprout.classList.add('talking');
        if (who === 'drop' && mouthDrop) mouthDrop.classList.add('talking');
      };
      const play = () => {
        const f = lines[i];
        setTalking(f.speaker);
        type(f.text, () => {
          setTalking(null);
          setTimeout(() => { i = (i+1)%lines.length; play(); }, 1000);
        });
      };
      play();
    }
  }

  // Quizzes list
  function initQuizzes(){
    const list = $('#quizzes-list');
    if (!list) return;
    list.innerHTML = '';
    THEMES.forEach((t) => {
      const card = document.createElement('div');
      card.className = 'card p-lg col gap';
      card.innerHTML = `
        <div class="card p-lg" style="background:linear-gradient(135deg, ${t.colorFrom}, ${t.colorTo}); border:none; color:#083344; text-align:center; font-size:42px; border-radius:16px;">${t.icon}</div>
        <div class="bold" style="font-size:18px">${t.title}</div>
        <p class="muted">${t.description}</p>
        <a href="quiz.html?theme=${t.id}" class="btn btn-primary">Start ${t.title}</a>
      `;
      list.appendChild(card);
    });
  }

  // Single quiz flow
  function initQuiz(){
    const themeId = new URLSearchParams(location.search).get('theme');
    const theme = THEMES.find(t => t.id === themeId);
    if (!theme || !QUIZZES[themeId]) { location.href = 'quizzes.html'; return; }
    $('#quiz-icon').textContent = theme.icon;
    $('#quiz-title').textContent = theme.title;
    $('#quiz-desc').textContent = theme.description;

    const questions = QUIZZES[themeId]; // keep order stable for demo
    let index = 0, selected = null, score = 0, correctCount = 0;

    const qText = $('#question-text');
    const optionsWrap = $('#options');
    const feedback = $('#feedback');
    const scoreEl = $('#score');
    const nextBtn = $('#next-btn');
    const finishBtn = $('#finish-btn');
    const progressBar = $('#progress-bar');
    const progressText = $('#progress-text');

    const render = () => {
      const q = questions[index];
      qText.textContent = q.prompt;
      optionsWrap.innerHTML = '';
      feedback.innerHTML = '';
      selected = null;
      nextBtn.disabled = true;
      finishBtn.disabled = true;
      nextBtn.classList.remove('hide');
      finishBtn.classList.add('hide');
      progressBar.style.width = `${Math.round(((index+1)/questions.length)*100)}%`;
      progressText.textContent = `Question ${index+1} / ${questions.length}`;
      scoreEl.textContent = String(score);

      q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option';
        btn.innerHTML = `<span style="font-weight:800;opacity:.7">${String.fromCharCode(65+i)}.</span> <span style="margin-left:8px">${opt.text}</span>`;
        btn.addEventListener('click', () => {
          if (selected !== null) return;
          selected = i;
          const isCorrect = opt.correct;
          if (isCorrect) {
            score += 100; correctCount += 1; btn.classList.add('correct');
            feedback.innerHTML = `<span class="feedback-badge feedback-ok">✅ Correct!</span><p class="muted mt-sm">${q.tip}</p>`;
            if (navigator.vibrate) navigator.vibrate([18, 40]);
          } else {
            btn.classList.add('wrong');
            feedback.innerHTML = `<span class="feedback-badge feedback-no">❌ Not quite.</span><p class="muted mt-sm">${q.tip}</p>`;
            if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
          }
          q.options.forEach((o, j) => { if (o.correct) optionsWrap.children[j].classList.add('correct'); });
          scoreEl.textContent = String(score);
          const isLast = index === questions.length - 1;
          nextBtn.disabled = isLast;
          finishBtn.disabled = false;
          if (isLast) { nextBtn.classList.add('hide'); finishBtn.classList.remove('hide'); }
        });
        optionsWrap.appendChild(btn);
      });
    };

    nextBtn.addEventListener('click', () => {
      if (selected === null) return;
      if (index < questions.length - 1) { index += 1; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });

    finishBtn.addEventListener('click', () => {
      if (selected === null) return;
      const total = questions.length * 100;
      const result = { themeId: theme.id, themeTitle: theme.title, score, total, correctCount, timestamp: Date.now() };
      saveLastResult(result);
      location.href = 'results.html';
    });

    render();
  }

  // Results page
  function initResults(){
    const res = getLastResult();
    if (!res) {
      const c = $('.container');
      if (c) c.innerHTML = `
        <h1>No results yet</h1>
        <p class="muted">Take a quiz to see your results.</p>
        <a class="btn btn-primary mt" href="quizzes.html">Go to Quizzes</a>`;
      return;
    }
    $('#results-theme').textContent = `Theme: ${res.themeTitle}`;
    $('#results-score').textContent = res.score;
    $('#results-total').textContent = res.total;
    $('#results-correct').textContent = res.correctCount;
    $('#results-totalq').textContent = res.total / 100;

    const badge = getBadgeForScore(res.score, res.total);
    $('#badge-container').innerHTML = badgeSVG(badge.level);
    $('#badge-title').textContent = badge.title;
    $('#badge-message').textContent = badge.message;

    const name = getUsername();
    const appliedSet = getAppliedSet();
    if (name) {
      if (!appliedSet.has(res.timestamp)) { ensurePlayer(name); addToPlayerScore(name, res.score); addAppliedTs(res.timestamp); }
      const totalLine = $('#total-line');
      const rankLine = $('#rank-line');
      const items = getLeaderboard();
      const current = items.find(e => e.name === name) || { score: 0 };
      const idx = items.findIndex(e => e.name === name);
      if (totalLine) { totalLine.textContent = `Added +${res.score} points. Your total: ${current.score}`; totalLine.classList.remove('hidden'); }
      if (rankLine && idx >= 0) { rankLine.textContent = `Your rank: #${idx+1} of ${items.length}`; rankLine.classList.remove('hidden'); }
      if (badge.level === 'gold' || badge.level === 'platinum' || badge.level === 'diamond') startConfetti();
    } else {
      $('#save-card').classList.remove('hidden');
      $('#save-score').addEventListener('click', () => {
        const typed = ($('#name-input').value || '').trim();
        if (!typed) { $('#save-note').textContent = 'Please enter your name.'; return; }
        setUsername(typed); ensurePlayer(typed); addToPlayerScore(typed, res.score);
        $('#save-note').textContent = 'Saved to leaderboard!'; updateHelloChip();
      });
    }
  }

  // Leaderboard page
  function initLeaderboard(){
    const list = $('#leaderboard-list'); if (!list) return;
    const items = getLeaderboard();
    const topN = 10;
    list.innerHTML = '';

    const name = getUsername();
    const yourRankEl = $('#your-rank');
    if (name) {
      const idx = items.findIndex(e => e.name === name);
      if (idx >= 0 && yourRankEl) {
        yourRankEl.innerHTML = `<span class="rank-badge">${idx+1}</span> <span>Your rank: <b>#${idx+1}</b> of ${items.length} — Total points: <b>${items[idx].score}</b></span>`;
        yourRankEl.classList.remove('hidden');
      }
    }

    items.slice(0, topN).forEach((item, i) => {
      const li = document.createElement('li');
      li.className = 'card p-lg row between items-center leader-row';
      if (name && item.name === name) li.classList.add('highlight');
      li.innerHTML = `
        <div class="row items-center gap">
          <div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#a7f3d0,#bae6fd);display:flex;align-items:center;justify-content:center;font-weight:800">${i+1}</div>
          <div>
            <div class="bold">${item.name}</div>
            <div class="muted text-sm">${item.note || 'Eco‑Hero'}</div>
          </div>
        </div>
        <div class="bold" style="font-size:22px">${item.score}</div>`;
      list.appendChild(li);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    updateHelloChip();
    initMobileMenu();
    const name = (localStorage.getItem('ecoquest:username') || '').trim();
    if (name) ensurePlayer(name);

    if (PAGE === 'home') initHome();
    if (PAGE === 'quizzes') initQuizzes();
    if (PAGE === 'quiz') initQuiz();
    if (PAGE === 'results') initResults();
    if (PAGE === 'leaderboard') initLeaderboard();
  });
})();