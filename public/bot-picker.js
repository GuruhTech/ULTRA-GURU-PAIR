(() => {
  const validBots = new Set(['panther', 'ultra']);
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const queryBot = new URLSearchParams(window.location.search).get('bot');
  let rememberedBot = null;
  try { rememberedBot = sessionStorage.getItem('preferredBot'); } catch (_) {}
  const initialBot = validBots.has(queryBot) ? queryBot : (validBots.has(rememberedBot) ? rememberedBot : null);

  function rememberBot(bot) {
    try { sessionStorage.setItem('preferredBot', bot); } catch (_) {}
  }

  function setSessionLinks(bot) {
    document.querySelectorAll('a[href="/pair"], a[href="/qr"]').forEach((link) => {
      const target = link.getAttribute('href').split('?')[0];
      link.setAttribute('href', `${target}?bot=${encodeURIComponent(bot)}`);
    });
  }

  const overlay = document.createElement('div');
  overlay.className = 'bot-picker';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'botPickerTitle');
  overlay.innerHTML = `
    <div class="bot-picker-card" role="document">
      <div class="bot-picker-kicker">Choose your bot</div>
      <h2 id="botPickerTitle" class="bot-picker-title">Which bot are you linking?</h2>
      <p class="bot-picker-copy">Choose the bot you want a WhatsApp session for. Your selection will be used for the pair-code and QR flows.</p>
      <div class="bot-picker-options">
        <button class="bot-picker-option" type="button" data-bot="panther">
          <span class="bot-picker-icon"><i class="fa-solid fa-paw" aria-hidden="true"></i></span>
          <span><strong>Black Panther</strong><small>Dedicated Panther session</small></span>
        </button>
        <button class="bot-picker-option" type="button" data-bot="ultra">
          <span class="bot-picker-icon"><i class="fa-solid fa-bolt" aria-hidden="true"></i></span>
          <span><strong>Ultra Guru</strong><small>Ultra Guru session</small></span>
        </button>
      </div>
      <div class="bot-picker-foot"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> The session is created for the bot you select.</div>
    </div>`;
  document.body.appendChild(overlay);

  function closePicker() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function chooseBot(bot) {
    if (!validBots.has(bot)) return;
    rememberBot(bot);
    setSessionLinks(bot);

    if (bot === 'panther' && path !== '/black-panther') {
      window.location.assign('/black-panther');
      return;
    }
    if (path === '/black-panther' && bot === 'ultra') {
      window.location.assign('/');
      return;
    }
    if ((path === '/pair' || path === '/qr') && typeof window.selectBot === 'function') {
      window.selectBot(bot);
    }
    closePicker();
  }

  overlay.querySelectorAll('[data-bot]').forEach((button) => {
    button.addEventListener('click', () => chooseBot(button.dataset.bot));
  });
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) event.stopPropagation();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) event.preventDefault();
  });

  if ((path === '/pair' || path === '/qr') && initialBot && typeof window.selectBot === 'function') {
    window.selectBot(initialBot);
  }
  if (initialBot) setSessionLinks(initialBot);

  const supportsChoice = path === '/' || path === '/black-panther' || path === '/pair' || path === '/qr';
  if (supportsChoice && !initialBot) {
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const firstChoice = overlay.querySelector('[data-bot="panther"]');
    if (firstChoice) firstChoice.focus({ preventScroll: true });
  }
})();
