import './style.css'

const app = document.querySelector('#app')
const TOTAL_STEPS = 4

const STEP_MAP = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 6: 4, 7: 4 }


// ─────────────────────────────────────
// Helpers
// ─────────────────────────────────────

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

const ambient = `
  <div class="bg-layer" aria-hidden="true">
    <div class="bg-orb bg-orb-1"></div>
    <div class="bg-orb bg-orb-2"></div>
    <div class="bg-orb bg-orb-3"></div>
  </div>
  <div class="bg-grid" aria-hidden="true"></div>
  <div class="floating-hearts" aria-hidden="true">
    <span>♥</span><span>♥</span><span>♥</span><span>♥</span>
    <span>♥</span><span>♥</span><span>♥</span><span>♥</span>
  </div>
`

function stepsHtml(screen) {
  const current = STEP_MAP[screen] || screen
  return `
    <div class="steps" aria-hidden="true">
      ${Array.from({ length: TOTAL_STEPS }, (_, i) => {
        const n = i + 1
        const cls = n < current ? 'done' : n === current ? 'active' : ''
        return `<div class="step-dot ${cls}"></div>`
      }).join('')}
    </div>
  `
}

function render(content, screen = 1) {
  app.innerHTML = ambient + `
    <div class="container screen screen-${screen}">
      ${stepsHtml(screen)}
      ${content}
    </div>
  `
}

function card(content, glow = false, extraClass = '') {
  return `
    <div class="card ${extraClass}">
      ${glow ? '<div class="card-glow"></div>' : ''}
      ${content}
    </div>
  `
}

function transition(nextScreen, screenNumber) {
  app.classList.add('page-exit')

  setTimeout(() => {
    nextScreen()
    app.classList.remove('page-exit')
    app.classList.add('page-enter')

    setTimeout(() => {
      app.classList.remove('page-enter')
    }, 500)
  }, 250)
}


// ─────────────────────────────────────
// Loading status
// ─────────────────────────────────────

function startLoadingCycle() {
  const el = document.querySelector('.loading-status')

  if (!el) return null

  const statuses = [
    'Bao ရဲ့အခြေအနေကို စစ်ဆေးနေပါတယ်...',
    'မမကို လွမ်းနေတာရှိမရှိ စစ်နေပါတယ်...',
    'စာပို့ချင်စိတ်ကို စစ်နေပါတယ်...',
    'မမကို မနှောင့်ယှက်ဘဲ နေနိုင်မနိုင် စစ်နေပါတယ်...',
    'System ကတော့ နည်းနည်းအလုပ်များနေပါတယ် 😂'
  ]

  let i = 0

  el.textContent = statuses[0]

  const interval = setInterval(() => {
    i = (i + 1) % statuses.length

    el.style.opacity = '0'

    setTimeout(() => {
      el.textContent = statuses[i]
      el.style.opacity = '1'
    }, 200)

  }, 550)

  return interval
}


// ─────────────────────────────────────
// Screen 1 — Warning
// ─────────────────────────────────────

function showWarning() {
  render(`
    <div class="badge">💌 Bao → မမ</div>

    ${card(`
      <div class="warning-wrap">
        <div class="warning-ring"></div>
        <div class="warning">⚠️</div>
      </div>

      <h1>WARNING</h1>

      <p class="subtitle">
        ဒီ QR ကို scan လုပ်ပြီးရင်<br>
        မမရဲ့စိတ်ထဲမှာ Bao ပေါ်လာနိုင်ပါတယ် 😂
        <br><br>
        အခုတော့ ဆက်ကြည့်မလား? 👀
      </p>

      <button id="continueBtn">
        ဆက်ကြည့်မယ် 👀
      </button>
    `, true)}
  `, 1)

  document
    .querySelector('#continueBtn')
    .addEventListener('click', () => {
      transition(showLoading, 2)
    })
}


// ─────────────────────────────────────
// Screen 2 — Loading
// ─────────────────────────────────────

function showLoading() {
  render(`
    ${card(`
      <div class="loading">

        <div class="scanner">
          <div class="scanner-ring"></div>
          <div class="scanner-ring"></div>
          <div class="scanner-line"></div>
          <div class="scanner-core">🧠</div>
        </div>

        <h2>ခဏလေး... 👀</h2>

        <div class="loading-status">
          Bao ရဲ့အခြေအနေကို စစ်ဆေးနေပါတယ်...
        </div>

        <p>
          မမကို မနှောင့်ယှက်ဘဲ နေနိုင်မနိုင်<br>
          အရင်စစ်ကြည့်နေတာပါ 😂
        </p>

        <div class="load-bar-wrap">
          <div class="load-bar"></div>
        </div>

      </div>
    `)}
  `, 2)

  const cycle = startLoadingCycle()

  wait(2800).then(() => {
    if (cycle) clearInterval(cycle)
    transition(showResults, 3)
  })
}

function resultRow(icon, label, percent, isOverload = false) {
  const display = isOverload
    ? `<span class="result-value overload">System Overloaded...</span>`
    : `<span class="result-value" data-count="${percent}">0%</span>`

  return `
    <div class="result-row">
      <div class="result-top">
        <div class="result-label">
          <span class="result-icon">${icon}</span>
          <span>${label}</span>
        </div>
        ${display}
      </div>
      <div class="progress-bar">
        <div class="progress-fill ${isOverload ? 'overload' : ''}" style="--fill: ${percent}%"></div>
      </div>
    </div>
  `
}


// ─────────────────────────────────────
// Screen 3 — Results
// ─────────────────────────────────────

function showResults() {
  render(`
    ${card(`
      <h2 class="result-title">
        ကဲ... စစ်ပြီးပါပြီ 🧠
      </h2>

      <p class="result-sub">
        Bao ရဲ့အခြေအနေကတော့...
      </p>

      <div class="result">

        ${resultRow('❤️', 'မမကိုချစ်တာ', 100)}
        ${resultRow('🥺', 'မမကိုလွမ်းနေတာ', 100)}
        ${resultRow('📱', 'စာပို့ချင်နေတာ', 100)}
        ${resultRow('🤐', 'မမကိုလာနှောင့်ယှက်ချင်တာ', 0)}
        ${resultRow('😂', 'မမကိုပြုံးစေချင်တာ', 100)}
        ${resultRow('🧠', 'မမအကြောင်းတွေးနေတာ', 100, true)}

      </div>

      <button id="diagnosisBtn">
        နောက်ဆုံးအဖြေကြည့်မယ် 🩺
      </button>
    `)}
  `, 3)

  animateResultRows()

  document
    .querySelector('#diagnosisBtn')
    .addEventListener('click', () => {
      transition(showFinal, 4)
    })
}


// ─────────────────────────────────────
// Result Animation
// ─────────────────────────────────────

function animateResultRows() {
  const rows = document.querySelectorAll('.result-row')

  rows.forEach((row, index) => {
    row.style.opacity = '0'
    row.style.transform = 'translateX(-12px)'

    setTimeout(() => {
      row.style.transition = 'opacity 0.45s ease, transform 0.45s ease'
      row.style.opacity = '1'
      row.style.transform = 'translateX(0)'
    }, 120 + index * 160)

    const fill = row.querySelector('.progress-fill')
    if (fill) fill.style.animationDelay = `${0.35 + index * 0.16}s`
  })

  setTimeout(animateCounters, 400)
}

function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = Number(el.dataset.count)
    const duration = 850
    const start = performance.now()

    function tick(now) {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      el.textContent = `${Math.round(target * eased)}%`
      if (p < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  })
}


// ─────────────────────────────────────
// Screen 4 — Final Diagnosis
// ─────────────────────────────────────

function showFinal() {
  render(`
    <div class="final-screen">

      ${card(`
        <div class="heart-wrap">
          <div class="heart-pulse"></div>
          <div class="heart">❤️</div>
        </div>

        <h2>နောက်ဆုံးအဖြေ 🩺</h2>

        <p class="message">
          မမက တစ်ယောက်တည်းနေချင်တယ်ဆိုလို့<br>
          Bao လည်း မနှောင့်ယှက်ဘဲ နေပေးနေတာပါ။
        </p>

        <p class="message">
          ဒါပေမယ့် ဒီ QR လေးတော့<br>
          မမကို တစ်ချက်လောက်ပြုံးစေချင်လို့ လုပ်ထားတာ 😂❤️
        </p>

        <p class="message highlight">
          ဒါနဲ့ Bao တစ်ခုတော့ သိချင်တယ်... 👀
        </p>

        <p class="message">
          ဒီဟာကိုကြည့်ပြီး<br>
          မမ ပြုံးမိသေးလား?
        </p>

        <div class="choice-buttons">

          <button id="smileBtn" class="primary-btn">
            😂 ပြုံးမိတယ်
          </button>

          <button id="noSmileBtn" class="secondary-btn">
            😐 မပြုံးဘူး
          </button>

        </div>

      `, true)}

    </div>
  `, 4)


  document
    .querySelector('#smileBtn')
    .addEventListener('click', () => {
      transition(showSmileResult, 5)
    })


  document
    .querySelector('#noSmileBtn')
    .addEventListener('click', () => {
      transition(showNoSmileResult, 5)
    })
}


// ─────────────────────────────────────
// Screen 5A — She smiled
// ─────────────────────────────────────

function showSmileResult() {
  render(`
    <div class="final-screen">

      ${card(`
        <div class="heart-wrap">
          <div class="heart-pulse"></div>
          <div class="big-heart">❤️</div>
        </div>

        <h2>ဟုတ်ပြီ 😌❤️</h2>

        <p class="message">
          မမပြုံးမိတယ်ဆိုတာ သိရတာနဲ့<br>
          Bao လည်း ပျော်ပြီ။
        </p>

        <p class="message">
          ဒီနေ့တော့ မမကို မနှောင့်ယှက်တော့ဘူး 🫶🏻
        </p>

        <p class="goodnight">
          Good night, မမ ❤️❤️
        </p>

        <p class="small">
          ကောင်းကောင်းအိပ်နော်။<br>
          မနက်ဖြန်လည်း အဆင်ပြေပြေရှိနေနော် 😌
        </p>

      `, true)}

    </div>
  `, 5)

  spawnConfetti()
}


// ─────────────────────────────────────
// Screen 5B — She didn't smile
// ─────────────────────────────────────

function showNoSmileResult() {
  render(`
    <div class="final-screen">

      ${card(`
        <div class="heart-wrap mood-sad">
          <div class="heart-pulse"></div>
          <div class="big-heart">😭</div>
        </div>

        <h2>ဟင်... မပြုံးဘူးလား 😭</h2>

        <p class="message">
          ဒါဆို Bao ရဲ့ first attempt<br>
          မအောင်မြင်ဘူးပေါ့ 😂
        </p>

        <p class="message highlight">
          တစ်ခါထပ်ကြိုးစားမယ် 👀
        </p>

        <button id="tryAgainBtn">
          ထပ်ကြိုးစားမယ် 😂
        </button>
      `, true, 'mood-sad-glow')}

    </div>
  `, 5)


  document
    .querySelector('#tryAgainBtn')
    .addEventListener('click', () => {
      transition(showSecondAttempt, 6)
    })
}


// ─────────────────────────────────────
// Screen 6 — Second Attempt
// ─────────────────────────────────────

function showSecondAttempt() {
  render(`
    <div class="final-screen">

      ${card(`
        <div class="heart-wrap">
          <div class="heart-pulse"></div>
          <div class="big-heart">❤️</div>
        </div>

        <h2>ဒီတစ်ခါတော့ သေချာကြည့်နော် 😂</h2>

        <p class="message">
          Bao က မမကို အတင်းပြုံးခိုင်းတာမဟုတ်ဘူး။
        </p>

        <p class="message">
          မမတစ်ချက်လောက် ပြုံးသွားရင်<br>
          Bao လည်း ပျော်မယ်ဆိုလို့ပါ ❤️
        </p>

        <p class="message highlight">
          အခုတော့... တကယ်မပြုံးသေးဘူးလား? 👀
        </p>

        <button id="finalSmileBtn">
          😂 အခုတော့ ပြုံးပြီ
        </button>

      `, true)}

    </div>
  `, 6)


  document
    .querySelector('#finalSmileBtn')
    .addEventListener('click', () => {
      transition(showSmileResult, 7)
    })
}


// ─────────────────────────────────────
// Confetti
// ─────────────────────────────────────

function spawnConfetti() {
  const container = document.createElement('div')
  container.className = 'confetti'
  const colors = ['#ff6b9d', '#ffb3d0', '#a78bfa', '#fbbf24', '#fff', '#34d399']

  for (let i = 0; i < 55; i++) {
    const piece = document.createElement('div')
    const isHeart = i % 4 === 0
    piece.className = isHeart ? 'confetti-piece heart' : 'confetti-piece'
    piece.style.left = `${Math.random() * 100}%`

    if (isHeart) {
      piece.textContent = '♥'
      piece.style.color = colors[Math.floor(Math.random() * 3)]
    } else {
      piece.style.width = `${5 + Math.random() * 6}px`
      piece.style.height = `${5 + Math.random() * 6}px`
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px'
      piece.style.background = colors[Math.floor(Math.random() * colors.length)]
    }

    piece.style.animationDelay = `${Math.random() * 1.2}s`
    piece.style.animationDuration = `${2.5 + Math.random() * 2}s`
    container.appendChild(piece)
  }

  document.body.appendChild(container)
  setTimeout(() => container.remove(), 5000)
}


// ─────────────────────────────────────
// Start
// ─────────────────────────────────────

showWarning()