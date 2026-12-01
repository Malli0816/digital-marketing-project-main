/* Voice + chat widget. Embed with:
   <script src="https://YOUR-AGENT-DOMAIN/widget.js" data-api="https://YOUR-AGENT-DOMAIN" defer></script> */
(function () {
  const script = document.currentScript;
  const API = (script && script.dataset.api) || (script && new URL(script.src).origin) || '';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSpeak = 'speechSynthesis' in window;
  const micOK = !!SR && window.isSecureContext;
  const sessionId = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random();

  const T = {
    'en-IN': { title: 'Talk to us', ph: 'Type your message', greet: 'Hello! Welcome. How can I help you today, and what kind of service are you looking for?', listening: 'Listening…', send: 'Send', noMic: 'Voice needs a secure (https) page. You can still type.', err: 'Something went wrong. Please try again.' },
    'te-IN': { title: 'మాతో మాట్లాడండి', ph: 'మీ సందేశం రాయండి', greet: 'నమస్కారం! స్వాగతం. ఈ రోజు మీకు ఏ సర్వీస్ కావాలి?', listening: 'వింటున్నాను…', send: 'పంపండి', noMic: 'వాయిస్ కోసం https పేజీ అవసరం. మీరు టైప్ చేయవచ్చు.', err: 'ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.' }
  };
  let lang = 'en-IN', voiceOn = true, rec = null, listening = false, started = false;

  const css = `
  .va-btn{position:fixed;right:20px;bottom:20px;width:58px;height:58px;border-radius:50%;border:0;background:#0f5c4d;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:99998}
  .va-panel{position:fixed;right:20px;bottom:90px;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;color:#1c1c1c;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;z-index:99999;font:15px/1.45 system-ui,'Noto Sans Telugu',sans-serif}
  .va-panel.open{display:flex}
  .va-head{background:#0f5c4d;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:8px}
  .va-head b{flex:1;font-weight:600}
  .va-head button{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:8px;padding:4px 9px;cursor:pointer;font-size:13px}
  .va-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f5f7f6}
  .va-msg{max-width:84%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
  .va-msg.bot{background:#fff;align-self:flex-start;border:1px solid #e1e6e4}
  .va-msg.me{background:#0f5c4d;color:#fff;align-self:flex-end}
  .va-note{font-size:12px;color:#6a7470;text-align:center}
  .va-row{display:flex;gap:6px;padding:10px;border-top:1px solid #e1e6e4;background:#fff}
  .va-row input{flex:1;border:1px solid #cdd5d2;border-radius:10px;padding:9px 10px;font:inherit;min-width:0}
  .va-row button{border:0;border-radius:10px;padding:0 12px;cursor:pointer;font:inherit;background:#0f5c4d;color:#fff}
  .va-row .va-mic.on{background:#c0392b}
  .va-btn:focus-visible,.va-panel button:focus-visible,.va-row input:focus-visible{outline:3px solid #f2b705;outline-offset:2px}
  @media (prefers-reduced-motion:no-preference){.va-panel.open{animation:vaIn .18s ease-out}@keyframes vaIn{from{transform:translateY(8px);opacity:0}}}`;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  const btn = el('button', 'va-btn', '💬'); btn.setAttribute('aria-label', 'Open assistant');
  const panel = el('div', 'va-panel'); panel.setAttribute('role', 'dialog');
  panel.innerHTML = `<div class="va-head"><b></b><button data-a="lang">EN / తె</button><button data-a="voice" aria-label="Toggle voice">🔊</button><button data-a="close" aria-label="Close">✕</button></div>
  <div class="va-log" aria-live="polite"></div>
  <div class="va-row"><button class="va-mic" aria-label="Speak">🎤</button><input type="text" /><button class="va-send"></button></div>`;
  document.body.append(btn, panel);
  const $ = s => panel.querySelector(s);
  const log = $('.va-log'), input = $('input'), mic = $('.va-mic');

  function el(tag, cls, txt) { const e = document.createElement(tag); e.className = cls; if (txt) e.textContent = txt; return e; }
  function add(text, who) { const m = el('div', 'va-msg ' + who, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function note(text) { log.appendChild(el('div', 'va-note', text)); }
  function labels() { $('.va-head b').textContent = T[lang].title; input.placeholder = T[lang].ph; $('.va-send').textContent = T[lang].send; }

  // ----- Speech output (prefers a female voice in the chosen language) -----
  function pickVoice() {
    const vs = speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2)));
    const female = /female|woman|zira|heera|swara|shruti|samantha|veena|priya|google/i;
    return vs.find(v => female.test(v.name) && v.lang.toLowerCase() === lang.toLowerCase()) || vs.find(v => v.lang.toLowerCase() === lang.toLowerCase()) || vs[0] || null;
  }
  function speak(text) {
    if (!canSpeak || !voiceOn) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 1; u.pitch = 1.05;
    const v = pickVoice(); if (v) u.voice = v;
    u.onend = () => { if (micOK && started && voiceOn && panel.classList.contains('open') && autoListen) startListening(); };
    speechSynthesis.speak(u);
  }

  // ----- Speech input (barge-in: starting to listen stops the agent talking) -----
  let autoListen = false;
  function startListening() {
    if (!micOK || listening) return;
    speechSynthesis.cancel();
    rec = new SR(); rec.lang = lang; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onstart = () => { listening = true; mic.classList.add('on'); input.placeholder = T[lang].listening; };
    rec.onend = () => { listening = false; mic.classList.remove('on'); labels(); };
    rec.onerror = () => { listening = false; autoListen = false; mic.classList.remove('on'); labels(); };
    rec.onresult = e => send(e.results[0][0].transcript);
    try { rec.start(); } catch (_) {}
  }
  function stopListening() { autoListen = false; if (rec && listening) rec.stop(); }

  // ----- Chat -----
  async function send(text) {
    text = (text || '').trim(); if (!text) return;
    input.value = ''; speechSynthesis.cancel();
    add(text, 'me');
    const wait = add('…', 'bot');
    try {
      const r = await fetch(API + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, message: text, lang }) });
      const d = await r.json();
      wait.textContent = d.reply || d.error || T[lang].err;
      if (d.reply) speak(d.reply);
    } catch (_) { wait.textContent = T[lang].err; }
    log.scrollTop = log.scrollHeight;
  }

  function open() {
    panel.classList.add('open'); labels();
    if (!started) {
      started = true;
      add(T[lang].greet, 'bot'); speak(T[lang].greet);
      note(lang === 'te-IN' ? 'ఈ సంభాషణ రికార్డ్ చేయబడవచ్చు.' : 'This conversation may be recorded.');
      if (!micOK) note(T[lang].noMic);
    }
    input.focus();
  }

  btn.onclick = () => panel.classList.contains('open') ? (panel.classList.remove('open'), stopListening(), speechSynthesis.cancel()) : open();
  panel.addEventListener('click', e => {
    const a = e.target.dataset && e.target.dataset.a; if (!a) return;
    if (a === 'close') btn.click();
    if (a === 'voice') { voiceOn = !voiceOn; e.target.textContent = voiceOn ? '🔊' : '🔇'; if (!voiceOn) speechSynthesis.cancel(); }
    if (a === 'lang') { lang = lang === 'en-IN' ? 'te-IN' : 'en-IN'; labels(); add(lang === 'te-IN' ? 'తెలుగు ఎంచుకున్నారు.' : 'English selected.', 'bot'); }
  });
  mic.onclick = () => { if (!micOK) return note(T[lang].noMic); if (listening) stopListening(); else { autoListen = true; startListening(); } };
  $('.va-send').onclick = () => send(input.value);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(input.value); });
  if (canSpeak) speechSynthesis.onvoiceschanged = () => {};
})();
