(function(){
  const LS_KEYS = {
    vaultDate: 'ow_vault_date',
    opened: 'ow_opened_envelopes_v2',
    cache: 'ow_letter_cache_v2'
  };

  const envelopes = [
    { id:'miss-me', icon:'&#127799;', title:"Open When You Think of Me",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short letter for a moment when she thinks of me. Say I am glad she did and that I think of her too. 80-130 words." },
    { id:'bad-day', icon:'&#127768;', title:"Open When You're Having a Bad Day",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, comforting letter for a bad day. Say the day was really hard, she need not fix her mood right away, and I am happy to listen if she wants. 90-140 words." },
    { id:'cant-sleep', icon:'&#127772;', title:"Open When You Can't Sleep",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, soft, calming letter for when she can't sleep, with quiet late-night imagery. End with a gentle goodnight. 80-130 words." },
    { id:'need-laugh', icon:'&#127881;', title:"Open When You Need a Laugh",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, playful letter to cheer her up, with a couple of silly, harmless jokes. 80-130 words." },
    { id:'accomplished', icon:'&#127942;', title:"Open When You Accomplished Something",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, celebratory letter for when she accomplishes something, praising her effort and not just the result. 90-140 words." },
    { id:'overwhelmed', icon:'&#127772;', title:"Open When You Feel Overwhelmed",
      prompt: "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, grounding letter for when she feels overwhelmed. Remind her she can pause and take one thing at a time. 90-140 words." }
  ];

  const $ = (sel) => document.querySelector(sel);
  const deck = $('#deck');

  function getOpened(){
    try{ return JSON.parse(localStorage.getItem(LS_KEYS.opened) || '{}'); }catch(e){ return {}; }
  }
  function setOpened(map){ localStorage.setItem(LS_KEYS.opened, JSON.stringify(map)); }
  function getCache(){
    try{ return JSON.parse(localStorage.getItem(LS_KEYS.cache) || '{}'); }catch(e){ return {}; }
  }
  function setCache(map){ localStorage.setItem(LS_KEYS.cache, JSON.stringify(map)); }

  function getVaultDate(){
    const v = localStorage.getItem(LS_KEYS.vaultDate);
    if(v) return new Date(v);
    const d = new Date(); d.setDate(d.getDate() + 30);
    return d;
  }

  function renderDeck(){
    deck.innerHTML = '';
    const opened = getOpened();

    envelopes.forEach(env => {
      const card = document.createElement('div');
      card.className = 'env' + (opened[env.id] ? ' opened' : '');
      card.innerHTML = `
        <div class="env-body">
          <div class="env-flap"></div>
          <div class="seal">&#10084;</div>
          <div class="env-label">
            <span class="icon">${env.icon}</span>
            <span class="title">${env.title}</span>
          </div>
          <div class="badge">${opened[env.id] ? 'Opened' : 'Sealed'}</div>
        </div>`;
      card.addEventListener('click', () => openLetter(env));
      deck.appendChild(card);
    });

    renderVaultCard();
  }

  let vaultTimer = null;
  function renderVaultCard(){
    const card = document.createElement('div');
    const target = getVaultDate();
    const unlocked = new Date() >= target;
    card.className = 'env vault' + (unlocked ? ' unlocked' : '');
    card.innerHTML = `
      <div class="env-body">
        <div class="env-flap"></div>
        <div class="seal">&#128274;</div>
        <div class="env-label">
          <span class="icon">${unlocked ? '&#10024;' : '&#128274;'}</span>
          <span class="title">${unlocked ? 'For Your Day' : 'Saved for a Special Day'}</span>
        </div>
        <div class="badge">${unlocked ? 'Unlocked' : 'Vault'}</div>
        <div class="countdown" id="vaultCountdown"></div>
      </div>`;
    card.addEventListener('click', () => {
      if(new Date() >= getVaultDate()){
        openLetter({ id:'vault', title:'For Your Day',
          prompt:"I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, warm letter for a special day of hers, celebrating who she is. 110-160 words." });
      } else {
        openLockModal(getVaultDate());
      }
    });
    deck.appendChild(card);

    clearInterval(vaultTimer);
    const countEl = () => card.querySelector('#vaultCountdown');
    function tick(){
      const now = new Date();
      const diff = getVaultDate() - now;
      const el = countEl();
      if(!el) return;
      if(diff <= 0){
        el.textContent = 'unlocked';
        clearInterval(vaultTimer);
        if(!card.classList.contains('unlocked')){
          renderDeck();
        }
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.textContent = `${d}d ${h}h ${m}m ${s}s`;
    }
    tick();
    vaultTimer = setInterval(tick, 1000);
  }

  function openLockModal(target){
    const overlay = $('#lockOverlay');
    $('#lockBody').textContent = "This one's still sealed — it opens on its own when the day arrives. Come back then, I promise it'll be worth it.";
    overlay.classList.add('show');
  }

  const readerOverlay = $('#readerOverlay');
  const readerTitle = $('#readerTitle');
  const readerBody = $('#readerBody');

  async function openLetter(env){
    readerTitle.textContent = env.title;
    readerOverlay.classList.add('show');

    const cache = getCache();
    if(cache[env.id]){
      readerBody.textContent = sign(cache[env.id]);
      markOpened(env.id);
      return;
    }

    readerBody.innerHTML = `<div class="loading"><span class="dot"></span><span class="dot"></span><span class="dot"></span> writing something for you...</div>`;

    try{
      const text = await generateLetter(env.id);
      readerBody.textContent = sign(text);
      cache[env.id] = text;
      setCache(cache);
      markOpened(env.id);
    }catch(e){
      readerBody.innerHTML = `<div class="err">Something went wrong reaching Gemini (${escapeHtml(e.message || 'unknown error')}).<br><button class="primary" id="retryBtn">Try again</button></div>`;
      $('#retryBtn').addEventListener('click', () => openLetter(env));
    }
  }

  // replaces placeholders like [Your Name], including in saved letters
  function sign(t){ return t.replace(/\[\s*your name\s*\]/gi, 'Kent'); }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function markOpened(id){
    const opened = getOpened();
    if(!opened[id]){
      opened[id] = true;
      setOpened(opened);
      renderDeck();
    }
  }

  async function generateLetter(id){
    const res = await fetch('https://nameless-pond-aa7c.rheakentmina.workers.dev', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if(!res.ok){
      throw new Error(`request failed (${res.status})`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim();
    if(!text) throw new Error('empty response');
    return text;
  }

  $('#readerClose').addEventListener('click', () => readerOverlay.classList.remove('show'));
  readerOverlay.addEventListener('click', (e) => { if(e.target === readerOverlay) readerOverlay.classList.remove('show'); });

  $('#lockClose').addEventListener('click', () => $('#lockOverlay').classList.remove('show'));
  $('#lockOverlay').addEventListener('click', (e) => { if(e.target === $('#lockOverlay')) $('#lockOverlay').classList.remove('show'); });

  const settingsOverlay = $('#settingsOverlay');
  $('#settingsBtn').addEventListener('click', () => {
    const d = getVaultDate();
    const pad = n => String(n).padStart(2,'0');
    const local = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $('#vaultDateInput').value = local;
    settingsOverlay.classList.add('show');
  });
  $('#settingsClose').addEventListener('click', () => settingsOverlay.classList.remove('show'));
  settingsOverlay.addEventListener('click', (e) => { if(e.target === settingsOverlay) settingsOverlay.classList.remove('show'); });

  $('#settingsSave').addEventListener('click', () => {
    const dateVal = $('#vaultDateInput').value;
    if(dateVal) localStorage.setItem(LS_KEYS.vaultDate, new Date(dateVal).toISOString());
    settingsOverlay.classList.remove('show');
    renderDeck();
  });

  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      [readerOverlay, $('#lockOverlay'), settingsOverlay].forEach(o => o.classList.remove('show'));
    }
  });

  renderDeck();
})();