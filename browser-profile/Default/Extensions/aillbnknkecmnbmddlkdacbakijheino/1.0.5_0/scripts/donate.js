(() => {
  'use strict';

  // Creem checkout links for each support amount.
  // Keep these separate so the selected amount always opens the matching checkout.
  const DONATION_URLS = {
    2: 'https://www.creem.io/payment/prod_6wBb7BR8KfDtF5GhPwoBkQ',
    4: 'https://www.creem.io/payment/prod_26rAaoBFW1v78u78IfGzfy',
    9: 'https://www.creem.io/payment/prod_7XHvzSUoXACB3XbJD2Le1B'
  };
  const OTHER_AMOUNT_URL = 'https://www.creem.io/payment/prod_5b8ZjURii7VWWAId0U7hNx';

  const MATCH_KEY = 'donationMatchCount';
  const PROMPT_KEY = 'donationPromptLastShown';
  const PROMPT_STAGES_KEY = 'donationPromptStagesShown';
  const PROMPT_STAGES = [3, 15, 30];

  const css = document.createElement('style');
  css.id = 'mi-donation-styles';
  css.textContent = `
    :root { --mi-donate-red: #E0554D; }

    /* Fixed footer CTA: pinned to the bottom-left of the popup. */
    #mi-donate-btn {
      position: fixed;
      left: 6px;
      bottom: 4px;
      z-index: 2147483646;
      width: 118px;
      height: 30px;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 0 9px;
      border: 1px solid rgba(255,255,255,.14);
      border-radius: 15px;
      background: #292a2e;
      color: #fff;
      font: 600 11.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0,0,0,.34);
      transition: transform .16s ease, background .16s ease, box-shadow .16s ease;
    }
    #mi-donate-btn .mi-donate-heart {
      color: var(--mi-donate-red);
      font-size: 15px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      filter: drop-shadow(0 0 6px rgba(224,85,77,.42));
    }
    #mi-donate-btn span:last-child { display:block; line-height:1; }
    #mi-donate-btn:hover {
      transform: translateY(-1px);
      background: #323338;
      box-shadow: 0 6px 18px rgba(0,0,0,.40), 0 0 0 1px rgba(224,85,77,.16);
    }
    #mi-donate-btn:active { transform: translateY(0); }

    #mi-donate-overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px;
      box-sizing: border-box;
      background: rgba(6,7,9,.78);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      animation: miDonateFade .16s ease-out;
    }
    @keyframes miDonateFade { from { opacity:0; } to { opacity:1; } }

    /* Compact implementation of the new reference design, sized for the extension popup. */
    #mi-donate-card {
      position: relative;
      width: 380px;
      max-width: calc(100vw - 10px);
      height: 210px;
      max-height: calc(100vh - 10px);
      box-sizing: border-box;
      padding: 5px 18px 5px;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,.13);
      border-radius: 20px;
      background:
        radial-gradient(circle at 50% 0%, rgba(224,85,77,.17), transparent 34%),
        linear-gradient(180deg, #1d1f22 0%, #151619 100%);
      color: #fff;
      text-align: center;
      font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      box-shadow: 0 18px 50px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.025);
      animation: miDonatePop .20s cubic-bezier(.2,.8,.2,1);
    }
    @keyframes miDonatePop { from { transform:translateY(5px) scale(.985); opacity:.8; } to { transform:none; opacity:1; } }

    #mi-donate-close {
      position: absolute;
      top: 6px;
      right: 7px;
      width: 27px;
      height: 27px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: #8f9298;
      font-size: 21px;
      line-height: 27px;
      cursor: pointer;
      z-index: 2;
    }
    #mi-donate-close:hover { background:rgba(255,255,255,.07); color:#fff; }

    /* Heart in a glow ring with symmetric audio/equalizer waves. */
    .mi-donate-visual {
      height: 36px;
      margin: 0 auto 1px;
      display:flex;
      align-items:center;
      justify-content:center;
      gap: 6px;
    }
    .mi-donate-wave {
      width: 3px;
      border-radius: 3px;
      background: var(--mi-donate-red);
      box-shadow: 0 0 9px rgba(224,85,77,.55);
    }
    .mi-donate-wave.w1 { height: 9px; }
    .mi-donate-wave.w2 { height: 16px; }
    .mi-donate-wave.w3 { height: 24px; }
    .mi-donate-wave.w4 { height: 15px; }
    .mi-donate-wave.left { margin-right: 2px; }
    .mi-donate-wave.right { margin-left: 2px; }
    .mi-donate-badge {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display:flex;
      align-items:center;
      justify-content:center;
      box-sizing:border-box;
      border: 1px solid rgba(224,85,77,.58);
      background: rgba(224,85,77,.08);
      box-shadow: 0 0 25px rgba(224,85,77,.25), inset 0 0 18px rgba(224,85,77,.08);
    }
    .mi-donate-badge span {
      color: var(--mi-donate-red);
      font-size: 20px;
      line-height: 1;
      filter: drop-shadow(0 0 8px rgba(224,85,77,.5));
    }

    #mi-donate-card h3 {
      margin:0 0 2px;
      font-size:19px;
      line-height:1.08;
      font-weight:700;
      letter-spacing:-.3px;
      white-space:nowrap;
    }
    #mi-donate-card .mi-donate-subtitle {
      margin:0 auto 6px;
      max-width:340px;
      color:#b9bcc2;
      font-size:10px;
      line-height:1.22;
    }

    #mi-donate-amounts {
      display:flex;
      align-items:stretch;
      gap:8px;
      width:100%;
      height:29px;
      margin-bottom:6px;
    }
    .mi-donate-amount {
      position:relative;
      flex:1 1 0;
      min-width:0;
      height:29px;
      padding:0;
      border:1px solid rgba(255,255,255,.17);
      border-radius:10px;
      background:rgba(255,255,255,.025);
      color:#fff;
      font-size:13px;
      font-weight:700;
      line-height:27px;
      cursor:pointer;
      transition:border-color .14s ease, background .14s ease, transform .14s ease;
    }
    .mi-donate-amount:hover {
      background:rgba(255,255,255,.06);
      transform:translateY(-1px);
    }
    .mi-donate-amount.is-selected {
      border-color:var(--mi-donate-red);
      background:rgba(224,85,77,.13);
      box-shadow:0 0 0 1px rgba(224,85,77,.16), 0 5px 16px rgba(224,85,77,.13);
    }
    .mi-donate-check {
      margin-left:4px;
      color:var(--mi-donate-red);
      font-size:12px;
      vertical-align:middle;
    }

    #mi-donate-go {
      width:100%;
      height:34px;
      border:0;
      border-radius:11px;
      background:var(--mi-donate-red);
      color:#fff;
      font-size:13px;
      font-weight:700;
      line-height:34px;
      letter-spacing:.05px;
      cursor:pointer;
      box-shadow:0 7px 19px rgba(224,85,77,.27);
      transition:transform .14s ease,filter .14s ease;
      white-space:nowrap;
    }
    #mi-donate-go:hover { transform:translateY(-1px); filter:brightness(1.05); }
    #mi-donate-go:active { transform:none; }

    #mi-donate-secondary {
      display:flex;
      align-items:center;
      justify-content:center;
      gap:8px;
      margin-top:2px;
      height:14px;
    }
    #mi-donate-secondary button {
      border:0;
      padding:0;
      background:transparent;
      color:#8f9299;
      font-size:10px;
      line-height:14px;
      cursor:pointer;
      white-space:nowrap;
    }
    #mi-donate-secondary button:hover { color:#e1e3e7; }
    .mi-donate-secondary-separator {
      color:#64676e;
      font-size:9px;
      line-height:14px;
      user-select:none;
    }

    #mi-donate-card .mi-donate-footer {
      display:flex;
      align-items:center;
      justify-content:center;
      gap:5px;
      margin:8px auto 0;
      color:#777b83;
      font-size:8.5px;
      line-height:10px;
      white-space:nowrap;
    }
    .mi-donate-people-icon {
      position:relative;
      width:17px;
      height:10px;
      display:inline-block;
      flex:0 0 auto;
    }
    .mi-donate-people-icon::before,
    .mi-donate-people-icon::after {
      content:"";
      position:absolute;
      border-radius:50%;
      background:#777b83;
    }
    .mi-donate-people-icon::before {
      width:6px;height:6px;left:2px;top:0;
      box-shadow:7px 1px 0 #777b83;
    }
    .mi-donate-people-icon::after {
      width:10px;height:5px;left:0;bottom:0;
      border-radius:7px 7px 3px 3px;
      box-shadow:7px 0 0 -1px #777b83;
    }
  `;
  document.documentElement.appendChild(css);

  function openDonate(amount) {
    chrome.storage.local.set({ [PROMPT_KEY]: Date.now() });
    const url = Number.isFinite(Number(amount)) && DONATION_URLS[Number(amount)]
      ? DONATION_URLS[Number(amount)]
      : OTHER_AMOUNT_URL;
    chrome.tabs.create({ url });
  }

  function closePrompt(remember = true) {
    const overlay = document.getElementById('mi-donate-overlay');
    if (overlay) overlay.remove();
    if (remember) chrome.storage.local.set({ [PROMPT_KEY]: Date.now() });
  }

  function createButton() {
    if (document.getElementById('mi-donate-btn')) return;
    const button = document.createElement('button');
    button.id = 'mi-donate-btn';
    button.type = 'button';
    button.title = 'Audio Tools';
    button.setAttribute('aria-label', 'Audio Tools');
    button.innerHTML = '<span>Audio Tools</span>';
    button.addEventListener('click', () => chrome.tabs.create({ url: 'https://song-identify.com/tools' }));
    document.body.appendChild(button);
  }

  function showPrompt() {
    if (document.getElementById('mi-donate-overlay')) return;

    let selectedAmount = 4;
    const overlay = document.createElement('div');
    overlay.id = 'mi-donate-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div id="mi-donate-card">
        <button id="mi-donate-close" type="button" aria-label="Close">×</button>
        <div class="mi-donate-visual" aria-hidden="true">
          <span class="mi-donate-wave w1 left"></span>
          <span class="mi-donate-wave w3 left"></span>
          <span class="mi-donate-wave w2 left"></span>
          <div class="mi-donate-badge"><span>♥</span></div>
          <span class="mi-donate-wave w2 right"></span>
          <span class="mi-donate-wave w3 right"></span>
          <span class="mi-donate-wave w1 right"></span>
        </div>
        <h3>Found it! 🎧</h3>
        <p class="mi-donate-subtitle">Music Identifier just found your song — free, no ads, no tracking. If it&apos;s useful, a small tip keeps it that way.</p>
        <div id="mi-donate-amounts" role="group" aria-label="Support amount">
          <button class="mi-donate-amount" type="button" data-amount="2">$2</button>
          <button class="mi-donate-amount is-selected" type="button" data-amount="4">$4<span class="mi-donate-check">✓</span></button>
          <button class="mi-donate-amount" type="button" data-amount="9">$9</button>
        </div>
        <button id="mi-donate-go" type="button">♥ &nbsp;Support with $4</button>
        <div id="mi-donate-secondary">
          <button id="mi-donate-other" type="button">Other amount</button>
          <span class="mi-donate-secondary-separator" aria-hidden="true">•</span>
          <button id="mi-donate-later" type="button">Maybe later</button>
        </div>
        <div class="mi-donate-footer"><span class="mi-donate-people-icon" aria-hidden="true"></span><span>428 people chipped in</span></div>
      </div>`

    function updateSelected(amount) {
      selectedAmount = amount;
      overlay.querySelectorAll('.mi-donate-amount').forEach((button) => {
        const isSelected = Number(button.dataset.amount) === amount;
        button.classList.toggle('is-selected', isSelected);
        const check = button.querySelector('.mi-donate-check');
        if (check) check.remove();
        if (isSelected) {
          const checkMark = document.createElement('span');
          checkMark.className = 'mi-donate-check';
          checkMark.textContent = '✓';
          button.appendChild(checkMark);
        }
      });
      overlay.querySelector('#mi-donate-go').textContent = `♥  Support with $${amount}`;
    }

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) closePrompt(true);
    });
    overlay.querySelector('#mi-donate-close').addEventListener('click', () => closePrompt(true));
    overlay.querySelector('#mi-donate-later').addEventListener('click', () => closePrompt(true));
    overlay.querySelector('#mi-donate-other').addEventListener('click', () => openDonate());
    overlay.querySelectorAll('.mi-donate-amount').forEach((button) => {
      button.addEventListener('click', () => updateSelected(Number(button.dataset.amount)));
    });
    overlay.querySelector('#mi-donate-go').addEventListener('click', () => openDonate(selectedAmount));

    document.body.appendChild(overlay);
    chrome.storage.local.set({ [PROMPT_KEY]: Date.now() });
  }

  async function onMatch() {
    const data = await chrome.storage.local.get([MATCH_KEY, PROMPT_KEY, PROMPT_STAGES_KEY]);
    const count = (data[MATCH_KEY] || 0) + 1;
    const shownStages = Array.isArray(data[PROMPT_STAGES_KEY]) ? data[PROMPT_STAGES_KEY] : [];
    await chrome.storage.local.set({ [MATCH_KEY]: count });

    // Show exactly on the 3rd, 15th and 30th successful track identification.
    // Each stage is shown at most once, even if the popup is opened/closed repeatedly.
    if (PROMPT_STAGES.includes(count) && !shownStages.includes(count)) {
      await chrome.storage.local.set({
        [PROMPT_STAGES_KEY]: [...shownStages, count]
      });
      setTimeout(showPrompt, 450);
    }
  }

  function init() {
    createButton();
    chrome.runtime.onMessage.addListener((message) => {
      if (message && message.type === 'trackmatch') onMatch();
    });
  }

  if (document.body) init();
  else window.addEventListener('DOMContentLoaded', init, { once: true });
})();
