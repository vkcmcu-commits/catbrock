// content.js – Injects cat break overlay into target pages

let overlayEl = null;
let countdownInterval = null;

// ─── REPLACE THIS PATH with your actual cat image filename ───────────────────
// Put your PNG/WebP (transparent bg recommended) inside the extension's dist/ folder
// Example: if your file is "my-cat.png" → set CAT_IMAGE_FILENAME = "my-cat.png"
const CAT_IMAGE_FILENAME = "cat.png";
// ─────────────────────────────────────────────────────────────────────────────

const CAT_MESSAGES = [
  "Nyaa~! Time for a break, hooman!",
  "You've been scrolling too long. Pet me instead.",
  "The internet will still be here. I won't wait forever.",
  "Step away from the screen. I demand cuddles.",
  "Boop! Screen time over. Snack time now.",
  "I have claimed your screen. Resistance is futile.",
  "You work too much. Watch me knock things off shelves.",
  "Screen locked by supreme fluffball authority.",
  "*sits on keyboard* That means stop.",
  "Meow means BREAK. No negotiations."
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createOverlay(breakSeconds) {
  if (overlayEl) return;

  const overlay = document.createElement("div");
  overlay.id = "catblock-overlay";

  const randomMsg = getRandomItem(CAT_MESSAGES);
  const catImageUrl = chrome.runtime.getURL(CAT_IMAGE_FILENAME);

  overlay.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;900&family=Space+Mono:wght@700&display=swap');

      #catblock-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        /* ── Transparent frosted-glass backdrop ── */
        background: rgba(10, 4, 24, 0.72);
        backdrop-filter: blur(18px) saturate(1.4);
        -webkit-backdrop-filter: blur(18px) saturate(1.4);
        display: flex;
        align-items: flex-end;        /* anchor content to bottom */
        justify-content: space-between;
        font-family: 'Nunito', sans-serif;
        overflow: hidden;
        animation: cbFadeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        padding: 0;
      }

      @keyframes cbFadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      /* ── Subtle radial vignette so edges darken, center stays visible ── */
      #catblock-overlay::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(ellipse at 30% 60%, transparent 30%, rgba(5,2,14,0.55) 100%);
        pointer-events: none;
        z-index: 0;
      }

      /* ══════════════════ LEFT — Timer panel ══════════════════ */
      #catblock-overlay .cb-left {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 0 0 64px 72px;
        flex: 0 0 auto;
        max-width: 420px;
        animation: cbSlideLeft 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
      }

      @keyframes cbSlideLeft {
        from { opacity: 0; transform: translateX(-40px); }
        to   { opacity: 1; transform: translateX(0); }
      }

      #catblock-overlay .cb-eyebrow {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 4px;
        text-transform: uppercase;
        color: rgba(255,255,255,0.35);
        margin-bottom: 12px;
      }

      #catblock-overlay .cb-headline {
        font-size: clamp(36px, 5vw, 60px);
        font-weight: 900;
        color: #fff;
        line-height: 1.05;
        margin: 0 0 10px 0;
        text-shadow: 0 2px 32px rgba(255,100,200,0.35);
      }

      #catblock-overlay .cb-headline em {
        font-style: normal;
        background: linear-gradient(90deg, #ff6ec7, #a78bfa);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      #catblock-overlay .cb-quote {
        font-size: 14px;
        color: rgba(255,255,255,0.5);
        font-style: italic;
        line-height: 1.55;
        margin-bottom: 40px;
        max-width: 300px;
      }

      /* Countdown */
      #catblock-overlay .cb-timer-wrap {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 28px;
      }

      #catblock-overlay .cb-timer-label {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 3px;
        text-transform: uppercase;
        color: rgba(255,255,255,0.3);
      }

      #catblock-overlay .cb-countdown {
        font-family: 'Space Mono', monospace;
        font-size: clamp(56px, 8vw, 96px);
        font-weight: 700;
        color: #fff;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 0 60px rgba(255,110,200,0.5);
        letter-spacing: -2px;
      }

      /* Progress bar */
      #catblock-overlay .cb-progress-track {
        width: 280px;
        max-width: 100%;
        height: 4px;
        background: rgba(255,255,255,0.08);
        border-radius: 99px;
        overflow: hidden;
        margin-bottom: 20px;
      }

      #catblock-overlay .cb-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #a78bfa, #ff6ec7);
        border-radius: 99px;
        transition: width 1s linear;
        box-shadow: 0 0 10px rgba(167,139,250,0.5);
      }

      #catblock-overlay .cb-tip {
        font-size: 12px;
        color: rgba(255,255,255,0.25);
        line-height: 1.7;
      }

      #catblock-overlay .cb-tip strong {
        color: rgba(255,255,255,0.45);
        font-weight: 700;
      }

      /* ══════════════════ RIGHT — Cat image ══════════════════ */
      #catblock-overlay .cb-right {
        position: relative;
        z-index: 2;
        flex: 0 0 auto;
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
        /* Cat slides in from right edge */
        animation: cbSlideRight 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.05s both;
        /* Gentle float */
      }

      @keyframes cbSlideRight {
        from { opacity: 0; transform: translateX(80px); }
        to   { opacity: 1; transform: translateX(0); }
      }

      #catblock-overlay .cb-cat-img {
        display: block;
        /* Auto height — fills bottom of screen */
        height: min(75vh, 700px);
        width: auto;
        object-fit: contain;
        object-position: bottom center;
        /* Cat image should already have transparent bg (PNG/WebP) */
        /* Drop shadow so it pops off the blurred backdrop */
        filter: drop-shadow(-24px 0 48px rgba(255, 110, 199, 0.25))
                drop-shadow(0 -8px 32px rgba(167, 139, 250, 0.2));
        animation: catFloat 4s ease-in-out infinite;
        transform-origin: bottom center;
      }

      @keyframes catFloat {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        40%       { transform: translateY(-14px) rotate(-1deg); }
        70%       { transform: translateY(-6px) rotate(0.5deg); }
      }

      /* Fallback if image fails to load — show emoji */
      #catblock-overlay .cb-cat-fallback {
        font-size: 180px;
        line-height: 1;
        display: none;
        padding-bottom: 32px;
        padding-right: 48px;
        animation: catFloat 4s ease-in-out infinite;
      }

      /* ── Floating paw prints ── */
      #catblock-overlay .cb-paw {
        position: absolute;
        pointer-events: none;
        font-size: 20px;
        opacity: 0;
        animation: pawDrift linear infinite;
      }

      @keyframes pawDrift {
        0%   { opacity: 0;   transform: translateY(0)    rotate(0deg)   scale(0.8); }
        15%  { opacity: 0.5; }
        85%  { opacity: 0.3; }
        100% { opacity: 0;   transform: translateY(-120px) rotate(30deg) scale(1.2); }
      }
    </style>

    <!-- LEFT: timer -->
    <div class="cb-left">
      <div class="cb-eyebrow">🐾 CatBlock — Break Time</div>
      <h1 class="cb-headline">Take a<br><em>little break.</em></h1>
      <p class="cb-quote">"${randomMsg}"</p>

      <div class="cb-timer-wrap">
        <div class="cb-timer-label">Resuming in</div>
        <div class="cb-countdown" id="cb-countdown-display">05:00</div>
      </div>

      <div class="cb-progress-track">
        <div class="cb-progress-fill" id="cb-progress-fill" style="width:100%"></div>
      </div>

      <div class="cb-tip">
        <strong>💡 Tip</strong> — Look away from the screen.<br>
        Stretch, hydrate, breathe. You got this. 🌿
      </div>
    </div>

    <!-- RIGHT: cat image -->
    <div class="cb-right">
      <img
        class="cb-cat-img"
        id="cb-cat-img"
        src="${catImageUrl}"
        alt="Cat"
        onerror="this.style.display='none'; document.getElementById('cb-cat-fallback').style.display='block';"
      />
      <div class="cb-cat-fallback" id="cb-cat-fallback">🐱</div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlayEl = overlay;

  // Floating paw prints
  const pawEmojis = ["🐾", "✨", "🐾", "💫", "🐾"];
  for (let i = 0; i < 8; i++) {
    const paw = document.createElement("div");
    paw.className = "cb-paw";
    paw.textContent = pawEmojis[i % pawEmojis.length];
    paw.style.cssText = `
      left: ${5 + Math.random() * 50}%;
      bottom: ${Math.random() * 40}%;
      animation-delay: ${Math.random() * 5}s;
      animation-duration: ${4 + Math.random() * 4}s;
    `;
    overlay.appendChild(paw);
  }

  startCountdown(breakSeconds);
}

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function startCountdown(totalSeconds) {
  let remaining = totalSeconds;
  const display = document.getElementById("cb-countdown-display");
  const fill = document.getElementById("cb-progress-fill");

  if (countdownInterval) clearInterval(countdownInterval);

  const updateDisplay = () => {
    if (display) display.textContent = formatTime(remaining);
    if (fill) fill.style.width = `${(remaining / totalSeconds) * 100}%`;
  };

  updateDisplay();
  countdownInterval = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(countdownInterval);
      removeOverlay();
    } else {
      updateDisplay();
    }
  }, 1000);
}

function removeOverlay() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  if (overlayEl) {
    overlayEl.style.animation = "catOverlayIn 0.3s reverse forwards";
    setTimeout(() => {
      overlayEl?.remove();
      overlayEl = null;
    }, 300);
  }
}

// Listen for messages from background
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "SHOW_OVERLAY") {
    const breakSeconds = parseInt(message.breakSeconds, 10) || 60;
    createOverlay(breakSeconds);
  }
  if (message.action === "HIDE_OVERLAY") {
    removeOverlay();
  }
  if (message.action === "UPDATE_BREAK_COUNTDOWN") {
    if (!overlayEl) {
      const remaining = parseInt(message.remaining, 10) || 60;
      createOverlay(remaining);
    } else {
      // Update existing countdown
      const display = document.getElementById("cb-countdown-display");
      if (display) display.textContent = formatTime(message.remaining);
    }
  }
});

// On page load, check if we're on break
chrome.storage.local.get(["state", "settings"]).then(({ state, settings }) => {
  if (!state || !settings) return;
  if (state.isOnBreak && state.breakEndTime) {
    const remaining = Math.ceil((state.breakEndTime - Date.now()) / 1000);
    if (remaining > 0) {
      // Check if this page is a target site
      const hostname = location.hostname.replace("www.", "");
      const isTarget = settings.targetSites?.some(site => 
        hostname.includes(site.replace("www.", ""))
      );
      if (isTarget) {
        createOverlay(remaining);
      }
    }
  }
});
